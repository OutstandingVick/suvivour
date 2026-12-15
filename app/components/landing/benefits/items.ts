/** Copy for the four benefit cards in the landing carousel. */
export type BenefitTone = "brown" | "lime" | "lavender" | "ink";

export type Benefit = {
  id: "clock" | "sides" | "hedge" | "hash";
  title: string;
  body: string;
  tone: BenefitTone;
};

export const benefits: Benefit[] = [
  {
    id: "clock",
    title: "Scored every 15 min",
    body: "New pools get odds within one scoring run of being listed.",
    tone: "brown",
  },
  {
    id: "sides",
    title: "Two sides, one pot",
    body: "Back SURVIVES or DIES. Winners split the pot by stake.",
    tone: "lime",
  },
  {
    id: "hedge",
    title: "Hedge your LP",
    body: "Size a DIES bet against a position you already hold.",
    tone: "lavender",
  },
  {
    id: "hash",
    title: "Provable results",
    body: "Each outcome ships with the snapshot hash on-chain.",
    tone: "ink",
  },
];
