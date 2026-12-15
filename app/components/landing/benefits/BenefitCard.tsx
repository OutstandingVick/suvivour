import type { Benefit } from "./items";
import { toneClass } from "./tones";
import { BenefitVisual } from "./visuals";

/** Tall rounded card: title top-left, illustration filling the rest. */
export function BenefitCard({ item }: { item: Benefit }) {
  return (
    <article
      className={`group relative flex aspect-[3/4] w-[78vw] shrink-0 snap-start flex-col overflow-hidden rounded-2xl p-6 sm:w-72 ${toneClass[item.tone]}`}
    >
      <h3 className="font-display text-2xl leading-tight tracking-[-0.01em]">{item.title}</h3>
      <div className="mx-auto my-auto w-4/5 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none">
        <BenefitVisual id={item.id} />
      </div>
      <p className="text-sm leading-snug opacity-80">{item.body}</p>
    </article>
  );
}
