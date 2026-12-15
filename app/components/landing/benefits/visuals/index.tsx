import type { Benefit } from "../items";
import { ClockVisual } from "./ClockVisual";
import { HashVisual } from "./HashVisual";
import { HedgeVisual } from "./HedgeVisual";
import { SidesVisual } from "./SidesVisual";

/** Picks the illustration that belongs to a benefit card. */
export function BenefitVisual({ id }: { id: Benefit["id"] }) {
  switch (id) {
    case "clock":
      return <ClockVisual />;
    case "sides":
      return <SidesVisual />;
    case "hedge":
      return <HedgeVisual />;
    case "hash":
      return <HashVisual />;
  }
}
