import Image from "next/image";
import { Pill } from "./Pill";
import { Reveal } from "./Reveal";

/** "Plasma Business" equivalent: an ink card framing a city still, with one line and one pill. */
export function PhotoBanner() {
  return (
    <section className="px-3 pb-32 sm:px-[5vw]">
      <Reveal className="theme-dark mx-auto max-w-none overflow-hidden rounded-[2.5rem]">
        <div className="px-8 pt-14 text-center sm:px-14">
          <p className="text-sm text-muted">For liquidity providers</p>
          <h2 className="display-lg mt-4 text-text">
            You put capital in early.
            <br />
            <span className="text-muted">Know what you&apos;re standing on.</span>
          </h2>
          <div className="mt-8">
            <Pill href="/pools" tone="cream">
              Check your pool
            </Pill>
          </div>
        </div>
        <div className="mx-auto mt-14 max-w-3xl px-6">
          <Image
            src="/hero/banner.jpg"
            alt=""
            width={1280}
            height={720}
            sizes="(max-width: 768px) 100vw, 768px"
            className="aspect-[16/8] w-full rounded-t-[1.75rem] object-cover"
          />
        </div>
      </Reveal>
    </section>
  );
}
