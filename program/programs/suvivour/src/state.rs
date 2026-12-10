use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct Config {
    pub admin: Pubkey,
    pub resolver: Pubkey,
    pub agent: Pubkey,
    pub usdc_mint: Pubkey,
    pub agent_max_stake_per_market: u64,
    pub fee_bps: u16,
    pub paused: bool,
}

#[account]
#[derive(InitSpace)]
pub struct Market {
    pub pool_address: Pubkey,
    pub market_nonce: u64,
    pub threshold_usd_cents: u64,
    pub expiry_ts: i64,
    pub total_survives: u64,
    pub total_dies: u64,
    pub status: MarketStatus,
    pub outcome: Option<Side>,
    pub observed_liquidity_usd_cents: u64,
    pub snapshot_hash: [u8; 32],
    pub resolved_at: i64,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct Position {
    pub survives_amount: u64,
    pub dies_amount: u64,
    pub claimed: bool,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Debug, PartialEq, Eq, InitSpace)]
pub enum Side {
    Survives,
    Dies,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Debug, PartialEq, Eq, InitSpace)]
pub enum MarketStatus {
    Open,
    Resolved,
    Voided,
}
