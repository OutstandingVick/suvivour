use anchor_lang::prelude::*;

#[error_code]
pub enum MarketError {
    #[msg("Signer is not authorized for this instruction")]
    Unauthorized,
    #[msg("The program upgrade authority must initialize the config")]
    InvalidBootstrapAuthority,
    #[msg("The settlement mint must be a six-decimal test mint without freeze authority")]
    InvalidMint,
    #[msg("Fee must be at most 10,000 basis points")]
    InvalidFee,
    #[msg("Market creation and betting are paused")]
    Paused,
    #[msg("Expiry must be between five minutes and thirty days from now")]
    InvalidExpiry,
    #[msg("The market has already been resolved or voided")]
    MarketClosed,
    #[msg("Betting has closed at expiry")]
    BettingExpired,
    #[msg("Bet amount must be positive")]
    ZeroStake,
    #[msg("Agent stake would exceed the market cap")]
    AgentStakeCapExceeded,
    #[msg("The market has not reached expiry")]
    MarketNotExpired,
    #[msg("The outcome contradicts the observed liquidity and threshold")]
    OutcomeMismatch,
    #[msg("A resolution must include a nonzero snapshot hash")]
    InvalidSnapshotHash,
    #[msg("The market must remain unresolved for 48 hours after expiry")]
    VoidTooEarly,
    #[msg("Claims require a resolved or voided market")]
    MarketUnsettled,
    #[msg("The position has already been claimed")]
    AlreadyClaimed,
    #[msg("Arithmetic error")]
    Arithmetic,
}
