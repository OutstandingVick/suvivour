/** Collapsible raw CoinGecko response. Native <details> keeps it accessible without JS. */
export function RawJson({ text }: { text: string }) {
  let pretty = text;
  try {
    pretty = JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    // Show the stored bytes as-is.
  }
  return (
    <details className="group rounded-xl border border-border bg-surface">
      <summary className="cursor-pointer list-none px-5 py-4 text-sm text-info hover:underline">
        <span aria-hidden className="mr-1 inline-block transition group-open:rotate-90">
          ▸
        </span>
        View raw CoinGecko JSON
      </summary>
      <pre className="max-h-[480px] overflow-auto border-t border-border px-5 py-4 text-xs leading-relaxed text-text/90">
        {pretty}
      </pre>
    </details>
  );
}
