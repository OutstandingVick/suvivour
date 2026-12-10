alter table public.scores
  add column survival_probability numeric check (survival_probability between 0.02 and 0.98),
  add column factors jsonb,
  add column memo text,
  add column memo_source text check (memo_source in ('llm', 'template')),
  add column snapshot_ids uuid[],
  add column weights_version text;

create index scores_pool_created_at_idx on public.scores (pool_address, created_at desc);
create unique index scores_evidence_version_idx
  on public.scores (pool_address, snapshot_ids, weights_version);
