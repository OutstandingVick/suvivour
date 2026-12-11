// Public, browser-safe configuration. Never put secrets here.
export const SOLANA_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.devnet.solana.com";
export const CLUSTER = "devnet" as const;
export const DEVNET_GENESIS_HASH = "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";
export const SUSDC_MINT = "FUQHPLWqCnRvTM7grYDeFachxBDszUTqx2sMRRBgtofZ";

export const explorerTx = (sig: string) => `https://explorer.solana.com/tx/${sig}?cluster=devnet`;
export const explorerAddress = (address: string) =>
  `https://explorer.solana.com/address/${address}?cluster=devnet`;
export const geckoterminalPool = (address: string) =>
  `https://www.geckoterminal.com/solana/pools/${address}`;
