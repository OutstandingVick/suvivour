/** App pages share the centred page width; the landing page runs full bleed. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <div className="page-width px-4 py-10 sm:py-14">{children}</div>;
}
