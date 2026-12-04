drop policy "public reads settings" on public.settings;

create policy "public reads main store settings"
on public.settings
for select
to anon, authenticated
using (id = 1);