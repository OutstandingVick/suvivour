use anchor_lang::prelude::*;

declare_id!("HBSt6GpboXBhf5cWy98oqYrYQ4Bxbi35aYQ4tQQj6RwD");

#[program]
pub mod suvivour {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Greetings from: {:?}", ctx.program_id);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize {}
