import { IconBrandGithub } from "@tabler/icons-react";
import { Logo } from "../Logo";

/** Logo, one-line promise and social icons, the left block of the footer. */
export function FooterBrand() {
  return (
    <div className="max-w-sm">
      <Logo />
      <p className="mt-6 text-[15px] leading-relaxed text-muted">
        Know which new pools will last. Survival odds for every new Solana pool, and markets to back
        them.
      </p>
      <div className="mt-6 flex gap-4 text-muted">
        <a
          href="https://github.com/OutstandingVick/suvivour"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Suvivour on GitHub"
          className="hover:text-text"
        >
          <IconBrandGithub aria-hidden className="size-5" stroke={1.5} />
        </a>
      </div>
    </div>
  );
}
