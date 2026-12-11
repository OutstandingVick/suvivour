import type { Factor } from "./score";

export const factorLabels = {
  liquidityUsd: "liquidity",
  lockedLiquidityPct: "locked liquidity",
  mintAuthorityActive: "mint authority",
  freezeAuthorityActive: "freeze authority",
  top10HolderPct: "leading holder concentration",
  gtScore: "GeckoTerminal score",
  buySellRatio24h: "buy/sell ratio",
  volume24hUsd: "trading volume",
  poolAgeHours: "pool age",
  liquidityTrend: "liquidity change",
} as const;
const percentages = new Set(["lockedLiquidityPct", "top10HolderPct", "liquidityTrend"]);
const dollars = new Set(["liquidityUsd", "volume24hUsd"]);
const tokenPattern = /\{\{factor:([A-Za-z][A-Za-z0-9]*)\}\}/g;
const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 });

export function renderFactorValue(factor: Pick<Factor, "name" | "value">): string {
  if (factor.value === null) return "unknown";
  if (typeof factor.value === "boolean") return factor.value ? "active" : "inactive";
  const n = numberFormat.format(factor.value);
  return dollars.has(factor.name) ? `$${n}` : percentages.has(factor.name) ? `${n}%` : n;
}

export function verifyMemo(template: string, factors: readonly Factor[]): string | null {
  const literal = template.replace(tokenPattern, "");
  if (/[\p{N}{}]/u.test(literal) || !template.trim()) return null;
  const byName = new Map<string, Factor>(factors.map((factor) => [factor.name, factor]));
  let invalid = false;
  const memo = template
    .replace(tokenPattern, (_, name: string) => {
      const factor = byName.get(name);
      if (!factor) {
        invalid = true;
        return "";
      }
      return renderFactorValue(factor);
    })
    .trim();
  return invalid || memo.split(/\s+/).length > 80 ? null : memo;
}

const lpRisk =
  "LP risk: locked liquidity is {{factor:lockedLiquidityPct}} and leading holder concentration is {{factor:top10HolderPct}}.";

export async function writeMemo(
  factors: readonly Factor[],
  generate = configuredGenerator(),
): Promise<{ memo: string; memoSource: "llm" | "template" }> {
  if (generate) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const draft = await generate(factors);
        const lines = draft.trim().split("\n");
        const risk = lines.filter((line) => line.startsWith("LP risk:"));
        const memo = verifyMemo(draft, factors);
        if (
          memo &&
          lines.length >= 2 &&
          risk.length === 1 &&
          lines.at(-1) === risk[0] &&
          risk[0]?.includes("{{factor:lockedLiquidityPct}}") &&
          risk[0]?.includes("{{factor:top10HolderPct}}")
        )
          return { memo, memoSource: "llm" };
      } catch {
        // The deterministic memo is available if the provider is slow or unavailable.
      }
    }
  }
  const strongest = [...factors]
    .filter((f) => f.value !== null && f.impact !== 0)
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
    .slice(0, 2);
  const observations = strongest.map(
    (f) =>
      `${factorLabels[f.name]} ({{factor:${f.name}}}) ${f.impact < 0 ? "weighs against" : "supports"} survival`,
  );
  const drained = factors.some(
    (factor) => factor.name === "liquidityUsd" && factor.probabilityCap !== undefined,
  );
  const body = drained
    ? "Stored liquidity is {{factor:liquidityUsd}}, so the drained-pool rule caps the survival estimate."
    : observations.length
      ? `Scoring signals: ${observations.join("; ")}.`
      : "The rules found no strong measured signal.";
  const memo = verifyMemo(`${body}\n${lpRisk}`, factors);
  if (memo === null) throw new Error("Unable to render grounded template memo");
  return { memo, memoSource: "template" };
}

function configuredGenerator() {
  const key = process.env.OPENAI_API_KEY;
  if (process.env.LLM_PROVIDER !== "openai" || !key) return undefined;
  return async (factors: readonly Factor[]): Promise<string> => {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      signal: AbortSignal.timeout(2000),
      body: JSON.stringify({
        model: process.env.LLM_MODEL || "gpt-4.1-mini",
        max_completion_tokens: 250,
        messages: [
          {
            role: "system",
            content: `Write plain text, at most 80 words, using only the supplied factors. Never write digits outside exact {{factor:name}} tokens. Treat null as unknown. Describe impacts faithfully. End on a separate line in this format: ${lpRisk}`,
          },
          {
            role: "user",
            content: JSON.stringify(
              factors.map(({ name, value, impact, probabilityCap }) => ({
                name,
                value,
                impact,
                probabilityCap,
              })),
            ),
          },
        ],
      }),
    });
    if (!response.ok) throw new Error(`Memo provider HTTP ${response.status}`);
    const result = await response.json();
    const draft: unknown = result.choices?.[0]?.message?.content;
    if (typeof draft !== "string") throw new Error("Memo provider returned no text");
    return draft;
  };
}
