import { LogoMark } from "./Logo";

/** Small icon + label above a headline, like the reference's "◎ Premium" tags. */
export function Eyebrow({
  children,
  icon,
  className = "",
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={`inline-flex items-center gap-2 text-sm text-text ${className}`}>
      <span aria-hidden className="grid h-5 w-5 place-items-center">
        {icon ?? <LogoMark className="h-4 w-auto" />}
      </span>
      {children}
    </p>
  );
}
