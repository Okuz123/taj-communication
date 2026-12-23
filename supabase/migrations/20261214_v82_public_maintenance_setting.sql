begin;
drop policy if exists "public read published site settings" on public.site_settings;
create policy "public read published site settings"
on public.site_settings
for select
to anon, authenticated
using (setting_key in ('popup','broadcast','shop_public','design','payment_config','maintenance'));
commit;
notify pgrst, 'reload schema';