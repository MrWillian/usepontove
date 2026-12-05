# Supabase do Ponto Vê

Tabela `pecas`, bucket `pecas` e regras de acesso da galeria, como código.
O login por e-mail e senha fica ligado, e o cadastro de novos usuários fica
desligado (`enable_signup = false` em `config.jsonc`).

## Aplicar no projeto

Só rode isto com o aval da dona do projeto: o comando altera o banco real.

1. `npx supabase login`
2. `npx supabase link --project-ref <ref do projeto>`
3. `npx supabase db push`
4. No painel, em Authentication > Providers > Email, desligue "Allow new users
   to sign up" (o projeto remoto não lê o `config.jsonc` sozinho).
5. Em Authentication > Users, crie o usuário da artesã (e-mail e senha) com
   "Add user".
6. Copie a URL e a chave publicável (Project Settings > API) para
   `.env.local`, seguindo o `.env.example`.

## Checklist manual (projeto real)

Os testes automáticos usam fakes. Estas conferências só o serviço real prova.

### GAL-13: sem sessão, nada muda

Com a chave publicável e sem entrar:

- [ ] `insert` em `pecas` devolve erro de RLS e nenhuma linha aparece no painel
- [ ] `update` e `delete` em `pecas` não alteram nenhuma linha
- [ ] `upload` no bucket `pecas` devolve erro de RLS e nenhum arquivo aparece
- [ ] `select` em `pecas` funciona (a galeria é pública)
- [ ] Tentar criar um usuário novo (`signUp`) é recusado

### Limites do bucket `pecas`

Entrando como a artesã:

- [ ] Foto JPEG, PNG e WebP de até 5 MB sobe sem erro
- [ ] Arquivo de 5 MB + 1 byte é recusado
- [ ] Arquivo que não é JPEG, PNG nem WebP (por exemplo GIF ou PDF) é recusado
- [ ] A URL pública da foto abre sem sessão
- [ ] Trocar a foto de uma peça e remover uma peça apagam o arquivo antigo do bucket
