-- Extend the existing private weekly queue. The approval RPC and public projection still apply.
alter table public.market_explained_editions
  drop constraint market_explained_editions_topic_check,
  add constraint market_explained_editions_topic_check
    check (topic in ('cpi', 'empsit', 'ppi', 'bitcoin'));
