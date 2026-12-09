-- Market Explained: isolated private editorial queue and approved public projection.
-- Apply as a named migration only after the release checks; scheduler starts paused.
create table public.market_explained_editions (
 week_of date primary key,
 event_key text not null unique,
 topic text not null check(topic in ('cpi','empsit','ppi')),
 document jsonb not null check(jsonb_typeof(document)='object' and octet_length(document::text)<24000),
 status text not null default 'draft' check(status in ('draft','published','rejected','withdrawn')),
 revision integer not null default 1 check(revision>=1),
 reviewed_by text check(reviewed_by is null or char_length(reviewed_by) between 2 and 80),
 published_at timestamptz,
 created_at timestamptz not null default now()
);
create table public.market_explained_publications (
 slug text primary key check(slug ~ '^[a-z0-9-]{1,80}$'),
 week_of date not null unique references public.market_explained_editions(week_of),
 document jsonb not null check(jsonb_typeof(document)='object' and octet_length(document::text)<24000),
 reviewed_by text not null check(char_length(reviewed_by) between 2 and 80),
 published_at timestamptz not null
);
create table public.market_explained_attempts (
 attempt_day date primary key,
 week_of date not null,
 status text not null check(status in ('started','skipped','draft','failed')),
 detail text not null default '' check(char_length(detail)<=400),
 started_at timestamptz not null default now(),
 finished_at timestamptz
);
create table public.market_explained_settings (
 id boolean primary key default true check(id),
 enabled boolean not null default false,
 updated_at timestamptz not null default now()
);
insert into public.market_explained_settings(id,enabled) values(true,false);

alter table public.market_explained_editions enable row level security;
alter table public.market_explained_publications enable row level security;
alter table public.market_explained_attempts enable row level security;
alter table public.market_explained_settings enable row level security;
revoke all on public.market_explained_editions,public.market_explained_publications,public.market_explained_attempts,public.market_explained_settings from public,anon,authenticated;
grant select,insert,update on public.market_explained_editions,public.market_explained_attempts,public.market_explained_settings to service_role;
grant select,insert,delete on public.market_explained_publications to service_role;
grant select on public.market_explained_publications to anon,authenticated;
create policy "Published editions only" on public.market_explained_publications for select to anon,authenticated using(true);

-- Exact, immutable draft approval. Atomic: a public row can only appear alongside its reviewed private record.
create function public.market_explained_approve(p_week date,p_revision integer,p_reviewer text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare e public.market_explained_editions%rowtype;
begin
 if p_week is distinct from date_trunc('week',timezone('Asia/Colombo',now()))::date or
    p_reviewer is null or char_length(btrim(p_reviewer)) not between 2 and 80 then return false; end if;
 select * into e from public.market_explained_editions where week_of=p_week for update;
 if not found or e.status<>'draft' or e.revision<>p_revision then return false; end if;
 insert into public.market_explained_publications(slug,week_of,document,reviewed_by,published_at)
 values(e.document->>'slug',e.week_of,e.document,btrim(p_reviewer),now());
 update public.market_explained_editions set status='published',reviewed_by=btrim(p_reviewer),published_at=now(),revision=revision+1 where week_of=p_week;
 return true;
end $$;
revoke all on function public.market_explained_approve(date,integer,text) from public,anon,authenticated;
grant execute on function public.market_explained_approve(date,integer,text) to service_role;
create function public.market_explained_withdraw(p_week date,p_revision integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare e public.market_explained_editions%rowtype;
begin
 select * into e from public.market_explained_editions where week_of=p_week for update;
 if not found or e.status<>'published' or e.revision<>p_revision then return false; end if;
 delete from public.market_explained_publications where week_of=p_week;
 update public.market_explained_editions set status='withdrawn',revision=revision+1 where week_of=p_week;
 return true;
end $$;
revoke all on function public.market_explained_withdraw(date,integer) from public,anon,authenticated;
grant execute on function public.market_explained_withdraw(date,integer) to service_role;
