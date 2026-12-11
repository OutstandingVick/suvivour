import { DEVNET_GENESIS_HASH } from "./env";

/** CORS and version headers required by Solana Actions clients (Blinks). */
export const ACTIONS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PUT,OPTIONS",
  "access-control-allow-headers": "Content-Type, Authorization, Content-Encoding, Accept-Encoding",
  "access-control-expose-headers": "X-Action-Version, X-Blockchain-Ids",
  "x-action-version": "2.4",
  "x-blockchain-ids": `solana:${DEVNET_GENESIS_HASH}`,
  "content-type": "application/json",
};
