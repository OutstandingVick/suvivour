#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 2 || ! "$1" =~ ^[1-9A-HJ-NP-Za-km-z]{32,44}$ || ! "$2" =~ ^[1-9][0-9]{0,5}$ ]]; then
  echo "Usage: bash scripts/faucet.sh <recipient-wallet> <whole-sUSDC-amount>" >&2
  exit 1
fi

export NO_DNA=1
script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
mint="$(node -p 'require(process.argv[1]).susdcMint' "$script_dir/../devnet.json")"
if [[ ! "$mint" =~ ^[1-9A-HJ-NP-Za-km-z]{32,44}$ || "$mint" == EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v ]]; then
  echo "Invalid devnet sUSDC mint" >&2
  exit 1
fi

token_cli=(spl-token --url devnet --program-id TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA)
ata="$("${token_cli[@]}" address --token "$mint" --owner "$1" --verbose --output json |
  node -p 'JSON.parse(require("node:fs").readFileSync(0, "utf8")).associatedTokenAddress')"
if [[ ! "$ata" =~ ^[1-9A-HJ-NP-Za-km-z]{32,44}$ ]]; then
  echo "Could not derive the recipient token account" >&2
  exit 1
fi
if ! solana account "$ata" --url devnet --output json >/dev/null 2>&1; then
  "${token_cli[@]}" create-account "$mint" --owner "$1"
fi
"${token_cli[@]}" mint "$mint" "$2" "$ata"
