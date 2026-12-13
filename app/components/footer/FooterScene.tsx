/** Skyline still that rises out of the page colour at the very bottom of the footer. */
export function FooterScene() {
  return (
    <div aria-hidden className="relative mt-20 h-[260px] overflow-hidden sm:h-[340px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/footer/skyline.jpg"
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-bottom [mask-image:linear-gradient(to_bottom,transparent,black_45%)]"
      />
    </div>
  );
}
