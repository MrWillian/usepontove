-- Storage só apaga arquivos que o usuário também pode listar (select).

create policy "pecas_fotos_select_authenticated" on storage.objects
  for select to authenticated
  using (bucket_id = 'pecas');
