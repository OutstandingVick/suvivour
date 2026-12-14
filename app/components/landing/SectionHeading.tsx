import { g } from "@/components/icons";
/** Centred or left headline with an optional quiet accent line, like "Your money, / across every border". */
export function SectionHeading({
  title,
  accent,
  body,
  align = "center",
}: {
  title: string;
  accent?: string;
  body?: string;
  align?: "center" | "left";
}) {
  const centre = align === "center";
  return (
    <div className={centre ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <h2 className="display-lg text-text">
        {title}
        {accent && (
          <>
            <br />
            <span className="text-muted">{accent}</span>
          </>
        )}
      </h2>
      {body && (
        <p className={`lede mt-5 text-muted ${centre ? "mx-auto max-w-lg" : ""}`}>{g(body)}</p>
      )}
    </div>
  );
}
