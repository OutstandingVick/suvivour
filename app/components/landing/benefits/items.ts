/** Copy for the four benefit cards in the landing carousel. */
export type BenefitTone = "brown" | "lime" | "lavender" | "ink";

export type Benefit = {
  id: "clock" | "sides" | "hedge" | "hash";
  title: string;
  body: string;
  tone: BenefitTone;
  image: string;
  alt: string;
};

export const benefits: Benefit[] = [
  {
    id: "clock",
    image: "/benefits/scored.jpg",
    alt: "A phone showing a chart on a wooden desk",
    title: "Scored every 15 min",
    body: "New pools get odds within one scoring run of being listed.",
    tone: "brown",
  },
  {
    id: "sides",
    image: "/benefits/pot.jpg",
    alt: "Two hands dropping coins into one shared jar",
    title: "Two sides, one pot",
    body: "Back SURVIVES or DIES. Winners split the pot by stake.",
    tone: "lime",
  },
  {
    id: "hedge",
    image: "/benefits/hedge.jpg",
    alt: "A person under an umbrella in light rain",
    title: "Hedge your LP",
    body: "Size a DIES bet against a position you already hold.",
    tone: "lavender",
  },
  {
    id: "hash",
    image: "/benefits/receipt.jpg",
    alt: "Hands tearing a printed receipt from a printer",
    title: "Provable results",
    body: "Each outcome ships with the snapshot hash on-chain.",
    tone: "ink",
  },
];
