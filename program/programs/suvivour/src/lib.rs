use anchor_lang::prelude::*;
use anchor_spl::token::{self, TransferChecked};

mod contexts;
mod errors;
mod events;
mod settlement;
mod state;

pub use contexts::*;
pub use errors::*;
pub use events::*;
use settlement::{checked_add, payout};
pub use state::*;

declare_id!("HBSt6GpboXBhf5cWy98oqYrYQ4Bxbi35aYQ4tQQj6RwD");

const MAINNET_USDC_MINT: Pubkey = pubkey!("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v");

#[program]
pub mod suvivour {
    use super::*;

    pub fn initialize_config(
        ctx: Context<InitializeConfig>,
        resolver: Pubkey,
        agent: Pubkey,
        usdc_mint: Pubkey,
        agent_max_stake_per_market: u64,
        fee_bps: u16,
    ) -> Result<()> {
        let mint = &ctx.accounts.mint;
        require!(
            mint.key() == usdc_mint
                && usdc_mint != MAINNET_USDC_MINT
                && mint.decimals == 6
                && mint.freeze_authority.is_none(),
            MarketError::InvalidMint
        );
        require!(fee_bps <= 10_000, MarketError::InvalidFee);
        ctx.accounts.config.set_inner(Config {
            admin: ctx.accounts.admin.key(),
            resolver,
            agent,
            usdc_mint,
            agent_max_stake_per_market,
            fee_bps,
            paused: false,
        });
        Ok(())
    }

    pub fn create_market(
        ctx: Context<CreateMarket>,
        pool_address: Pubkey,
        market_nonce: u64,
        threshold_usd_cents: u64,
        expiry_ts: i64,
    ) -> Result<()> {
        let config = &ctx.accounts.config;
        let creator = ctx.accounts.creator.key();
        require!(
            creator == config.admin || creator == config.agent,
            MarketError::Unauthorized
        );
        require!(!config.paused, MarketError::Paused);
        let duration = expiry_ts
            .checked_sub(Clock::get()?.unix_timestamp)
            .ok_or(MarketError::Arithmetic)?;
        require!(
            (300..=2_592_000).contains(&duration),
            MarketError::InvalidExpiry
        );
        ctx.accounts.market.set_inner(Market {
            pool_address,
            market_nonce,
            threshold_usd_cents,
            expiry_ts,
            total_survives: 0,
            total_dies: 0,
            status: MarketStatus::Open,
            outcome: None,
            observed_liquidity_usd_cents: 0,
            snapshot_hash: [0; 32],
            resolved_at: 0,
            bump: ctx.bumps.market,
        });
        emit!(MarketCreated {
            market: ctx.accounts.market.key(),
            pool_address,
            market_nonce,
            threshold_usd_cents,
            expiry_ts,
        });
        Ok(())
    }

    pub fn place_bet(ctx: Context<PlaceBet>, side: Side, amount: u64) -> Result<()> {
        let market = &mut ctx.accounts.market;
        let position = &mut ctx.accounts.position;
        require!(!ctx.accounts.config.paused, MarketError::Paused);
        require!(
            market.status == MarketStatus::Open,
            MarketError::MarketClosed
        );
        require!(
            Clock::get()?.unix_timestamp < market.expiry_ts,
            MarketError::BettingExpired
        );
        require!(amount > 0, MarketError::ZeroStake);
        checked_add(
            checked_add(market.total_survives, market.total_dies)?,
            amount,
        )?;
        let (total, stake) = match side {
            Side::Survives => (&mut market.total_survives, &mut position.survives_amount),
            Side::Dies => (&mut market.total_dies, &mut position.dies_amount),
        };
        *total = checked_add(*total, amount)?;
        *stake = checked_add(*stake, amount)?;
        if ctx.accounts.user.key() == ctx.accounts.config.agent {
            require!(
                checked_add(position.survives_amount, position.dies_amount)?
                    <= ctx.accounts.config.agent_max_stake_per_market,
                MarketError::AgentStakeCapExceeded
            );
        }
        token::transfer_checked(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                TransferChecked {
                    from: ctx.accounts.user_token.to_account_info(),
                    mint: ctx.accounts.usdc_mint.to_account_info(),
                    to: ctx.accounts.vault.to_account_info(),
                    authority: ctx.accounts.user.to_account_info(),
                },
            ),
            amount,
            6,
        )?;
        emit!(BetPlaced {
            market: market.key(),
            user: ctx.accounts.user.key(),
            side,
            amount
        });
        Ok(())
    }

    pub fn resolve(
        ctx: Context<Resolve>,
        outcome: Side,
        observed_liquidity_usd_cents: u64,
        snapshot_hash: [u8; 32],
    ) -> Result<()> {
        let market = &mut ctx.accounts.market;
        require!(
            market.status == MarketStatus::Open,
            MarketError::MarketClosed
        );
        let now = Clock::get()?.unix_timestamp;
        require!(now >= market.expiry_ts, MarketError::MarketNotExpired);
        let expected = if observed_liquidity_usd_cents >= market.threshold_usd_cents {
            Side::Survives
        } else {
            Side::Dies
        };
        require!(outcome == expected, MarketError::OutcomeMismatch);
        require!(snapshot_hash != [0; 32], MarketError::InvalidSnapshotHash);
        market.status = MarketStatus::Resolved;
        market.outcome = Some(outcome);
        market.observed_liquidity_usd_cents = observed_liquidity_usd_cents;
        market.snapshot_hash = snapshot_hash;
        market.resolved_at = now;
        emit!(MarketResolved {
            market: market.key(),
            outcome,
            observed_liquidity_usd_cents,
            snapshot_hash,
            resolved_at: now
        });
        Ok(())
    }

    pub fn claim(ctx: Context<Claim>) -> Result<()> {
        let market = &ctx.accounts.market;
        require!(!ctx.accounts.position.claimed, MarketError::AlreadyClaimed);
        let (net, fee) = payout(market, &ctx.accounts.position, ctx.accounts.config.fee_bps)?;
        ctx.accounts.position.claimed = true;
        let nonce = market.market_nonce.to_le_bytes();
        let bump = [market.bump];
        let seeds: &[&[u8]] = &[b"market", market.pool_address.as_ref(), &nonce, &bump];
        for (amount, to) in [
            (net, ctx.accounts.user_token.to_account_info()),
            (fee, ctx.accounts.fee_vault.to_account_info()),
        ] {
            if amount == 0 {
                continue;
            }
            token::transfer_checked(
                CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    TransferChecked {
                        from: ctx.accounts.vault.to_account_info(),
                        mint: ctx.accounts.usdc_mint.to_account_info(),
                        to,
                        authority: market.to_account_info(),
                    },
                    &[seeds],
                ),
                amount,
                6,
            )?;
        }
        emit!(Claimed {
            market: market.key(),
            user: ctx.accounts.user.key(),
            payout: net,
            fee
        });
        Ok(())
    }

    pub fn void_market(ctx: Context<VoidMarket>) -> Result<()> {
        let authority = ctx.accounts.authority.key();
        let config = &ctx.accounts.config;
        require!(
            authority == config.admin || authority == config.resolver,
            MarketError::Unauthorized
        );
        let market = &mut ctx.accounts.market;
        require!(
            market.status == MarketStatus::Open,
            MarketError::MarketClosed
        );
        let now = Clock::get()?.unix_timestamp;
        let earliest = market
            .expiry_ts
            .checked_add(172_800)
            .ok_or(MarketError::Arithmetic)?;
        require!(now >= earliest, MarketError::VoidTooEarly);
        market.status = MarketStatus::Voided;
        market.resolved_at = now;
        emit!(MarketVoided {
            market: market.key(),
            authority,
            voided_at: now
        });
        Ok(())
    }

    pub fn set_paused(ctx: Context<SetPaused>, paused: bool) -> Result<()> {
        ctx.accounts.config.paused = paused;
        Ok(())
    }

    pub fn withdraw_fees(ctx: Context<WithdrawFees>, amount: u64) -> Result<()> {
        let seeds: &[&[u8]] = &[b"config", &[ctx.bumps.config]];
        token::transfer_checked(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                TransferChecked {
                    from: ctx.accounts.fee_vault.to_account_info(),
                    mint: ctx.accounts.usdc_mint.to_account_info(),
                    to: ctx.accounts.destination.to_account_info(),
                    authority: ctx.accounts.config.to_account_info(),
                },
                &[seeds],
            ),
            amount,
            6,
        )
    }
}
