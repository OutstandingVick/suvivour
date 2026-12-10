alter table public.token_snapshots
  drop constraint token_snapshots_token_address_endpoint_key,
  add constraint token_snapshots_observation_key unique (token_address, endpoint, fetched_at);
