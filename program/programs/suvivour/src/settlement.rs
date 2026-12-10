use crate::{Market, MarketError, MarketStatus, Position, Side};
use anchor_lang::prelude::*;

pub fn checked_add(left: u64, right: u64) -> Result<u64> {
    left.checked_add(right)
        .ok_or(error!(MarketError::Arithmetic))
}

pub fn payout(market: &Market, position: &Position, fee_bps: u16) -> Result<(u64, u64)> {
    if market.status == MarketStatus::Voided {
        return Ok((
            checked_add(position.survives_amount, position.dies_amount)?,
            0,
        ));
    }
    require!(
        market.status == MarketStatus::Resolved,
        MarketError::MarketUnsettled
    );
    let (winner, winning_total, losing_total) = match market.outcome {
        Some(Side::Survives) => (
            position.survives_amount,
            market.total_survives,
            market.total_dies,
        ),
        Some(Side::Dies) => (
            position.dies_amount,
            market.total_dies,
            market.total_survives,
        ),
        None => return err!(MarketError::MarketUnsettled),
    };
    if winning_total == 0 {
        return Ok((
            checked_add(position.survives_amount, position.dies_amount)?,
            0,
        ));
    }
    if winner == 0 {
        return Ok((0, 0));
    }
    let profit = u128::from(winner)
        .checked_mul(u128::from(losing_total))
        .and_then(|n| n.checked_div(u128::from(winning_total)))
        .ok_or(MarketError::Arithmetic)?;
    let fee = profit
        .checked_mul(u128::from(fee_bps))
        .and_then(|n| n.checked_div(10_000))
        .ok_or(MarketError::Arithmetic)?;
    let net = u128::from(winner)
        .checked_add(profit)
        .and_then(|n| n.checked_sub(fee))
        .ok_or(MarketError::Arithmetic)?;
    Ok((
        u64::try_from(net).map_err(|_| error!(MarketError::Arithmetic))?,
        u64::try_from(fee).map_err(|_| error!(MarketError::Arithmetic))?,
    ))
}
