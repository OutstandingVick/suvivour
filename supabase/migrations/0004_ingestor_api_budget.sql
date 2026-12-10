create table public.ingestor_api_budget (
  utc_day date primary key,
  calls integer not null check (calls between 0 and 25000)
);

alter table public.ingestor_api_budget enable row level security;
revoke all on table public.ingestor_api_budget from public, anon, authenticated;
grant select, insert, update on table public.ingestor_api_budget to service_role;

create function public.ingestor_api_budget_status(reserve_call boolean)
returns table (utc_day date, calls integer, allowed boolean)
language plpgsql
set search_path = ''
as $$
declare
  day_utc date := (clock_timestamp() at time zone 'UTC')::date;
  call_count integer;
begin
  if reserve_call then
    insert into public.ingestor_api_budget as budget (utc_day, calls)
    values (day_utc, 1)
    on conflict on constraint ingestor_api_budget_pkey
    do update set calls = budget.calls + 1 where budget.calls < 25000
    returning budget.calls into call_count;

    if found then
      return query select day_utc, call_count, true;
      return;
    end if;
  end if;

  select budget.calls into call_count
  from public.ingestor_api_budget as budget where budget.utc_day = day_utc;
  return query select day_utc, coalesce(call_count, 0),
    not reserve_call and coalesce(call_count, 0) < 25000;
end;
$$;

revoke execute on function public.ingestor_api_budget_status(boolean) from public, anon, authenticated;
grant execute on function public.ingestor_api_budget_status(boolean) to service_role;
