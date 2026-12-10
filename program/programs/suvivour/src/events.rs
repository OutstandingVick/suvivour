use crate::Side;
use anchor_lang::prelude::*;

#[event]
pub struct MarketCreated {
    pub market: Pubkey,
    pub pool_address: Pubkey,
    pub market_nonce: u64,
    pub threshold_usd_cents: u64,
    pub expiry_ts: i64,
}

#[event]
pub struct BetPlaced {
    pub market: Pubkey,
    pub user: Pubkey,
    pub side: Side,
    pub amount: u64,
}

#[event]
pub struct MarketResolved {
    pub market: Pubkey,
    pub outcome: Side,
    pub observed_liquidity_usd_cents: u64,
    pub snapshot_hash: [u8; 32],
    pub resolved_at: i64,
}

#[event]
pub struct Claimed {
    pub market: Pubkey,
    pub user: Pubkey,
    pub payout: u64,
    pub fee: u64,
}

#[event]
pub struct MarketVoided {
    pub market: Pubkey,
    pub authority: Pubkey,
    pub voided_at: i64,
}
