import Image from "next/image";
import type { Benefit } from "./items";
import { toneClass } from "./tones";

/** Tall photo card: serif title over the image top, benefit line at the foot. */
export function BenefitCard({ item }: { item: Benefit }) {
  return (
    <article
      className={`group relative flex aspect-[3/4] w-[85vw] shrink-0 snap-start flex-col overflow-hidden rounded-2xl p-6 text-white sm:w-[27rem] ${toneClass[item.tone]}`}
    >
      <Image
        src={item.image}
        alt={item.alt}
        fill
        sizes="(min-width: 640px) 27rem, 85vw"
        className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
      />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.45),transparent_35%,transparent_60%,rgb(0_0_0/0.6))]" />
      <h3 className="relative font-display text-2xl leading-tight sm:text-3xl tracking-[-0.01em]">{item.title}</h3>
      <p className="relative mt-auto text-sm leading-snug text-white/90 sm:text-base">{item.body}</p>
    </article>
  );
}
