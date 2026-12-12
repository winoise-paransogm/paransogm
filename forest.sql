-- Optional Supabase project. Apply once in a dedicated project.
create table public.forest_saves (
 owner uuid primary key references auth.users(id) on delete cascade,
 data jsonb not null check(jsonb_typeof(data)='object' and octet_length(data::text)<5000000),
 version uuid not null default gen_random_uuid()
);
alter table public.forest_saves enable row level security;
revoke all on public.forest_saves from public, anon, authenticated;
grant select on public.forest_saves to authenticated;
create policy read_own on public.forest_saves for select to authenticated using ((select auth.uid()) = owner);
create function public.save_forest(payload jsonb, expected uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 if auth.uid() is null then raise exception 'unauthenticated'; end if;
 if expected is null then
  insert into public.forest_saves(owner,data) values(auth.uid(),payload)
  on conflict do nothing returning version into result;
 else
  update public.forest_saves set data=payload,version=gen_random_uuid()
  where owner=auth.uid() and version=expected returning version into result;
 end if;
 return result;
end;
$$;
revoke all on function public.save_forest(jsonb,uuid) from public,anon;
grant execute on function public.save_forest(jsonb,uuid) to authenticated;
