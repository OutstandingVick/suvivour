#!/usr/bin/env bash
set -euo pipefail

# Classic SPL Token mint, six decimals, with no freeze authority.
# The configured Solana CLI wallet pays devnet rent and holds mint authority.
export NO_DNA=1
spl-token --url devnet --program-id TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA \
  create-token --decimals 6 --output json
