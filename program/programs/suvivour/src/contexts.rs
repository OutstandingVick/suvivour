use crate::{program::Suvivour, Config, Market, MarketError, Position};
use anchor_lang::prelude::*;
use anchor_spl::token::{Mint, Token, TokenAccount};

#[derive(Accounts)]
pub struct InitializeConfig<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,
    #[account(constraint = program.programdata_address()? == Some(program_data.key()) @ MarketError::InvalidBootstrapAuthority)]
    pub program: Program<'info, Suvivour>,
    #[account(constraint = program_data.upgrade_authority_address == Some(admin.key()) @ MarketError::InvalidBootstrapAuthority)]
    pub program_data: Account<'info, ProgramData>,
    #[account(init, payer = admin, space = 8 + Config::INIT_SPACE, seeds = [b"config"], bump)]
    pub config: Account<'info, Config>,
    pub mint: Account<'info, Mint>,
    #[account(init, payer = admin, seeds = [b"fees"], bump, token::mint = mint, token::authority = config)]
    pub fee_vault: Account<'info, TokenAccount>,
    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
#[instruction(pool_address: Pubkey, market_nonce: u64)]
pub struct CreateMarket<'info> {
    #[account(mut)]
    pub creator: Signer<'info>,
    #[account(seeds = [b"config"], bump, has_one = usdc_mint)]
    pub config: Account<'info, Config>,
    pub usdc_mint: Account<'info, Mint>,
    #[account(init, payer = creator, space = 8 + Market::INIT_SPACE,
        seeds = [b"market", pool_address.as_ref(), &market_nonce.to_le_bytes()], bump)]
    pub market: Account<'info, Market>,
    #[account(init, payer = creator, seeds = [b"vault", market.key().as_ref()], bump,
        token::mint = usdc_mint, token::authority = market)]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct PlaceBet<'info> {
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(seeds = [b"config"], bump, has_one = usdc_mint)]
    pub config: Account<'info, Config>,
    #[account(mut, seeds = [b"market", market.pool_address.as_ref(), &market.market_nonce.to_le_bytes()],
        bump = market.bump)]
    pub market: Account<'info, Market>,
    // No instruction closes or drains position accounts, so they cannot be reinitialized.
    #[account(init_if_needed, payer = user, space = 8 + Position::INIT_SPACE,
        seeds = [b"position", market.key().as_ref(), user.key().as_ref()], bump)]
    pub position: Account<'info, Position>,
    pub usdc_mint: Account<'info, Mint>,
    #[account(mut, seeds = [b"vault", market.key().as_ref()], bump,
        token::mint = usdc_mint, token::authority = market)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = usdc_mint, token::authority = user)]
    pub user_token: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Resolve<'info> {
    pub resolver: Signer<'info>,
    #[account(seeds = [b"config"], bump, has_one = resolver @ MarketError::Unauthorized)]
    pub config: Account<'info, Config>,
    #[account(mut, seeds = [b"market", market.pool_address.as_ref(), &market.market_nonce.to_le_bytes()],
        bump = market.bump)]
    pub market: Account<'info, Market>,
}

#[derive(Accounts)]
pub struct Claim<'info> {
    pub user: Signer<'info>,
    #[account(seeds = [b"config"], bump, has_one = usdc_mint)]
    pub config: Account<'info, Config>,
    #[account(seeds = [b"market", market.pool_address.as_ref(), &market.market_nonce.to_le_bytes()],
        bump = market.bump)]
    pub market: Account<'info, Market>,
    #[account(mut, seeds = [b"position", market.key().as_ref(), user.key().as_ref()], bump)]
    pub position: Account<'info, Position>,
    pub usdc_mint: Account<'info, Mint>,
    #[account(mut, seeds = [b"vault", market.key().as_ref()], bump,
        token::mint = usdc_mint, token::authority = market)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, seeds = [b"fees"], bump, token::mint = usdc_mint, token::authority = config)]
    pub fee_vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = usdc_mint, token::authority = user)]
    pub user_token: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct VoidMarket<'info> {
    pub authority: Signer<'info>,
    #[account(seeds = [b"config"], bump)]
    pub config: Account<'info, Config>,
    #[account(mut, seeds = [b"market", market.pool_address.as_ref(), &market.market_nonce.to_le_bytes()],
        bump = market.bump)]
    pub market: Account<'info, Market>,
}

#[derive(Accounts)]
pub struct SetPaused<'info> {
    pub admin: Signer<'info>,
    #[account(mut, seeds = [b"config"], bump, has_one = admin @ MarketError::Unauthorized)]
    pub config: Account<'info, Config>,
}

#[derive(Accounts)]
pub struct WithdrawFees<'info> {
    pub admin: Signer<'info>,
    #[account(seeds = [b"config"], bump, has_one = admin @ MarketError::Unauthorized, has_one = usdc_mint)]
    pub config: Account<'info, Config>,
    pub usdc_mint: Account<'info, Mint>,
    #[account(mut, seeds = [b"fees"], bump, token::mint = usdc_mint, token::authority = config)]
    pub fee_vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = usdc_mint, token::authority = admin)]
    pub destination: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}
