import idl from "./suvivour.json";
import type { Suvivour } from "./suvivour";

export const SUVIVOUR_PROGRAM_ID = idl.address;
export const suvivourIdl = idl as Suvivour;
export type { Suvivour };
