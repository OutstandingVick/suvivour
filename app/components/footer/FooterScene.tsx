import Image from "next/image";

/** Skyline still that rises out of the page colour at the very bottom of the footer. */
export function FooterScene() {
  return (
    <div aria-hidden className="relative mt-10 h-[200px] sm:mt-20 overflow-hidden sm:h-[340px]">
      <Image
        src="/footer/skyline.jpg"
        alt=""
        fill
        sizes="100vw"
        className="absolute inset-0 h-full w-full object-cover object-bottom [mask-image:linear-gradient(to_bottom,transparent,black_45%)]"
      />
      {/* Wash the photo toward the page lavender so it reads as a soft painting, not a dark band. */}
      <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--lavender)_45%,transparent)] mix-blend-screen" />
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--page)] via-transparent to-transparent" />
    </div>
  );
}
