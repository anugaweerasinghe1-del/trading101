-- Apply only after the schema and Edge Function are independently verified.
-- The separate new Vault secret is never printed or shared with clients.
do $$ begin
 if not exists(select 1 from vault.secrets where name='tradehq_market_explained_scheduler_token') then
  perform vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'),'tradehq_market_explained_scheduler_token');
 end if;
end $$;
create function public.market_explained_scheduler_authorized(p_token text)
returns boolean language sql security definer set search_path='' as $$
 select p_token is not null and length(p_token)=64 and exists(
  select 1 from vault.decrypted_secrets where name='tradehq_market_explained_scheduler_token' and decrypted_secret=p_token
 );
$$;
revoke all on function public.market_explained_scheduler_authorized(text) from public,anon,authenticated;
grant execute on function public.market_explained_scheduler_authorized(text) to service_role;
-- Sunday / Tuesday / Friday 23:30 UTC = Monday / Wednesday / Saturday 05:00 Colombo.
-- The application-side settings row defaults to disabled until acceptance is complete.
select cron.schedule('tradehq-market-explained-weekly','30 23 * * 0,2,5',$cron$
 select net.http_post(
   url:='https://cbdktpjgczhthflspqjb.supabase.co/functions/v1/market-explained-editor',
   headers:=jsonb_build_object('Content-Type','application/json','x-market-scheduler',
      (select decrypted_secret from vault.decrypted_secrets where name='tradehq_market_explained_scheduler_token')),
   body:='{"action":"generate"}'::jsonb,
   timeout_milliseconds:=60000
 ) where exists(select 1 from public.market_explained_settings where id=true and enabled=true);
$cron$);
