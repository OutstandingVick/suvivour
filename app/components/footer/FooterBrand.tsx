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
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
          </svg>
        </a>
        <a
          href="https://explorer.solana.com/?cluster=devnet"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Solana devnet explorer"
          className="hover:text-text"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M6 7h14l-2 2H4zM4 11h14l2 2H6zM6 15h14l-2 2H4z" />
          </svg>
        </a>
      </div>
    </div>
  );
}
