import "dotenv/config";
import { parseArgs } from "node:util";
import { isEntryPoint } from "./worker-loop";
import {
  extractFeatures,
  firstHolderPath,
  formatError,
  getSupabaseClient,
  getTrackedPools,
  scoreConfig,
  scorePool,
  writeMemo,
  type FeatureSnapshot,
  type PoolRecord,
} from "@suvivour/core";

const path = "/onchain/networks/solana";

async function scoreOne(pool: PoolRecord, preview: boolean, force: boolean) {
  const db = getSupabaseClient();
  const detailEndpoint = `${path}/pools/${pool.address}`;
  const poolObservation = (endpoint: string, ascending: boolean) =>
    db
      .from("snapshots")
      .select("id,endpoint,fetched_at,raw")
      .eq("pool_address", pool.address)
      .eq("endpoint", endpoint)
      .order("fetched_at", { ascending })
      .order("id", { ascending })
      .limit(1)
      .abortSignal(AbortSignal.timeout(1800))
      .maybeSingle();
  const tokenObservation = (endpoint: string, nonEmpty = false) => {
    if (!pool.base_token_address) return Promise.resolve({ data: null, error: null });
    const query = db
      .from("token_snapshots")
      .select("id,endpoint,fetched_at,raw")
      .eq("token_address", pool.base_token_address)
      .eq("endpoint", `${path}/tokens/${pool.base_token_address}/${endpoint}`);
    if (nonEmpty) query.not(firstHolderPath, "is", null);
    return query
      .order("fetched_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(1)
      .abortSignal(AbortSignal.timeout(1800))
      .maybeSingle();
  };
  const latestScore =
    preview || force
      ? Promise.resolve({ data: null, error: null })
      : db
          .from("scores")
          .select("snapshot_ids,weights_version")
          .eq("pool_address", pool.address)
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .limit(1)
          .abortSignal(AbortSignal.timeout(1800))
          .maybeSingle();
  const [prior, ...observations] = await Promise.all([
    latestScore,
    poolObservation(detailEndpoint, true),
    poolObservation(detailEndpoint, false),
    poolObservation(`${detailEndpoint}/trades`, false),
    tokenObservation("info"),
    tokenObservation("top_holders"),
    tokenObservation("top_holders", true),
  ] as const);
  if (prior.error) throw prior.error;
  const evidence = new Map<string, FeatureSnapshot>();
  for (const observation of observations) {
    if (observation.error) throw observation.error;
    if (observation.data) evidence.set(observation.data.id, observation.data);
  }
  if (evidence.size === 0) return null;
  const snapshotIds = [...evidence.keys()].sort();
  if (
    prior.data?.weights_version === scoreConfig.version &&
    JSON.stringify(prior.data.snapshot_ids) === JSON.stringify(snapshotIds)
  )
    return null;

  const { survivalProbability, factors } = scorePool(extractFeatures([...evidence.values()]));
  const { memo, memoSource } = await writeMemo(factors);
  const result = {
    pool_address: pool.address,
    survival_probability: survivalProbability,
    factors,
    memo,
    memo_source: memoSource,
    snapshot_ids: snapshotIds,
    weights_version: scoreConfig.version,
  };
  if (!preview) {
    const { error } = await db
      .from("scores")
      .upsert(result, {
        onConflict: "pool_address,snapshot_ids,weights_version",
        ignoreDuplicates: true,
      })
      .abortSignal(AbortSignal.timeout(1800));
    if (error) throw error;
  }
  return result;
}

async function main(): Promise<void> {
  const {
    values: { pool: address, preview },
  } = parseArgs({
    options: { pool: { type: "string" }, preview: { type: "boolean", default: false } },
  });
  if (address !== undefined) {
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address))
      throw new Error("--pool must be a Solana address");
    const { data: pool, error } = await getSupabaseClient()
      .from("pools")
      .select("*")
      .eq("address", address)
      .abortSignal(AbortSignal.timeout(1800))
      .maybeSingle();
    if (error) throw error;
    if (!pool) throw new Error("Pool not found in Supabase");
    const result = await scoreOne(pool, preview, true);
    if (!result) throw new Error("Pool has no stored snapshots");
    console.log(JSON.stringify({ ...result, ...(preview ? { preview: true } : {}) }, null, 2));
    return;
  }
  if (preview) throw new Error("--preview requires --pool");
  await scoreTrackedPools();
}

export async function scoreTrackedPools() {
  const pools = await getTrackedPools(8);
  let scored = 0;
  let errors = 0;
  for (const pool of pools) {
    try {
      if (await scoreOne(pool, false, false)) scored++;
    } catch (error) {
      errors++;
      console.error(`score ${pool.address}: ${formatError(error)}`);
    }
  }
  console.log(`tracked=${pools.length} scored=${scored} errors=${errors}`);
  if (errors) process.exitCode = 1;
}

if (isEntryPoint(import.meta.url))
  void main().catch((err) => {
    console.error(formatError(err));
    process.exit(1);
  });
