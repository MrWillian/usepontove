-- Galeria de peças: tabela, bucket de fotos e regras de acesso.

create table public.pecas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 1 and 80),
  descricao text not null check (char_length(descricao) between 1 and 600),
  foto_path text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.pecas enable row level security;

create policy "pecas_select_public" on public.pecas
  for select to anon, authenticated
  using (true);

create policy "pecas_insert_authenticated" on public.pecas
  for insert to authenticated
  with check (true);

create policy "pecas_update_authenticated" on public.pecas
  for update to authenticated
  using (true)
  with check (true);

create policy "pecas_delete_authenticated" on public.pecas
  for delete to authenticated
  using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pecas',
  'pecas',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
);

create policy "pecas_fotos_insert_authenticated" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'pecas');

create policy "pecas_fotos_update_authenticated" on storage.objects
  for update to authenticated
  using (bucket_id = 'pecas')
  with check (bucket_id = 'pecas');

create policy "pecas_fotos_delete_authenticated" on storage.objects
  for delete to authenticated
  using (bucket_id = 'pecas');
