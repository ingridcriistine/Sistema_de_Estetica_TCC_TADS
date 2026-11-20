# Backup automático em nuvem (Supabase Storage)

O Electron gera um dump lógico (`pg_dump -Fc`) do banco local e envia para o
Supabase Storage. O backup roda:

- periódicamente, conforme `intervalMinutes`;
- ao fechar o aplicativo (antes de desligar o PostgreSQL).

Por padrão **não** é feito backup na abertura (`backupOnStartup: false`). Se
quiser esse comportamento, mude a opção para `true`.

Se não estiver configurado, o app funciona normalmente e apenas ignora o backup.

## 1. Configuração no Supabase

1. Crie um projeto gratuito em <https://supabase.com>.
2. Abra o projeto e vá em **SQL Editor** → **New query**, cole e rode:

```sql
insert into storage.buckets (id, name, public)
values ('backups', 'backups', false)
on conflict (id) do nothing;

drop policy if exists "permitir upload de backup" on storage.objects;
create policy "permitir upload de backup"
on storage.objects for insert
with check (
  bucket_id = 'backups'
  and (storage.foldername(name))[1] = 'sistema_estetica'
);

drop policy if exists "permitir ver info do backup" on storage.objects;
create policy "permitir ver info do backup"
on storage.objects for select
using (
  bucket_id = 'backups'
  and (storage.foldername(name))[1] = 'sistema_estetica'
);
```

> A policy de `SELECT` é necessária: o Supabase Storage consulta se o arquivo
> já existe antes de gravar. Ela fica restrita à pasta `sistema_estetica`.
> A chave do app não consegue alterar nem apagar objetos.

3. Abra o **Connect** do projeto (ou **Settings → API Keys**) e copie:
   - **Project URL** (ex.: `https://abcd.supabase.co`, sem `/rest/v1/`);
   - **publishable key** (`sb_publishable_...`) ou a anon key legada.

Use a **publishable key**, nunca a `service_role`: a chave fica dentro do
instalador e pode ser extraída. As policies acima limitam o que ela consegue
fazer.

## 2. Configuração no app (para a cliente)

### Entrega atual

Dentro de `FrontEnd/release-novo/` estão:

- **`Instalar BioCris.cmd`** — é esse arquivo que a cliente deve executar;
- `setup.exe` — chamado automaticamente pelo `.cmd` (renomeado sem acentos para
  evitar erro de caminho no Prompt de Comando).

O `.cmd` grava o `backup-config.json` com a URL e a chave do Supabase e depois
abre o instalador. A cliente não precisa criar nem editar arquivo nenhum.

### Para builds futuros

Quando o Windows não estiver travando a geração do instalador, a forma
recomendada é **embutir** a configuração no próprio app. Abra
`FrontEnd/electron/backup-defaults.js`, preencha `url` e `key` com os valores
do passo 1 e gere o instalador:

```bash
cd FrontEnd
npm run dist:win
```

Pronto: a cliente só instala e o backup já funciona. Ela não precisa criar
arquivo nem saber onde o Supabase fica.

Cada máquina ganha um ID próprio (salvo em
`%LOCALAPPDATA%\SistemaEstetica\install-id.json`) e os dumps ficam em
`sistema_estetica/<id-da-maquina>/YYYY-MM-DD_HH-mm-ss.dump`. Assim duas clientes
não sobrescrevem o backup uma da outra.

### Sobrescrever em uma máquina específica (opcional)

O arquivo abaixo tem prioridade sobre o que está embutido. Só precisa existir
se você quiser usar outro projeto ou outro intervalo em um computador:

```
%LOCALAPPDATA%\SistemaEstetica\backup-config.json
```

No Windows, `%LOCALAPPDATA%` costuma ser
`C:\Users\SEU_USUARIO\AppData\Local`. Exemplo:
`C:\Users\milec\AppData\Local\SistemaEstetica\backup-config.json`.

Exemplo:

```json
{
  "url": "https://SEU-PROJECT.supabase.co",
  "bucket": "backups",
  "key": "SUA_ANON_KEY",
  "intervalMinutes": 60,
  "retention": 5
}
```

| Campo | Significado |
| --- | --- |
| `url` | URL do projeto Supabase (sem barra final) |
| `bucket` | Nome do bucket criado no passo 1 |
| `key` | anon key do projeto |
| `intervalMinutes` | Intervalo do backup automático (padrão `60`) |
| `retention` | Quantos dumps locais manter em `%LOCALAPPDATA%\SistemaEstetica\backups` (padrão `5`) |
| `backupOnStartup` | Se `true`, envia um dump também ao abrir o app (padrão `false`) |

Ordem de prioridade: **arquivo JSON → variáveis de ambiente → valores embutidos**.

A retenção é **apenas local**: no Supabase os arquivos ficam acumulados até você
apagá-los manualmente em **Storage** → **backups** → **sistema_estetica**.

Depois de alterar o JSON, **feche e abra o app** para ele reler a configuração.

Também é possível usar variáveis de ambiente no desenvolvimento:
`SUPABASE_URL`, `SUPABASE_BUCKET`, `SUPABASE_ANON_KEY` e
`SUPABASE_BACKUP_ON_STARTUP`.

Se `url` e `key` estiverem vazios em todos os lugares, o app funciona normal e
apenas ignora o backup.

Para conferir se funcionou, use o app por mais de um intervalo
(`intervalMinutes`) ou feche o aplicativo, que dispara o backup final. Depois
veja se apareceu um arquivo no Storage do Supabase. Também é possível olhar os
dumps locais em `%LOCALAPPDATA%\SistemaEstetica\backups`.

## 3. Restaurar

Baixe o `.dump` do bucket (Storage → `backups` → `sistema_estetica` →
`<id-da-maquina>`) e, com o app **fechado**, rode no Prompt de Comando:

```bat
"<pasta de instalação>\resources\java\postgresql\bin\pg_restore.exe" -h 127.0.0.1 -p 5433 -U postgres -d sistema_estetica NomeDoArquivo.dump
```

A pasta de instalação é a que você escolheu no instalador. Se preferir, use
qualquer `pg_restore.exe` do PostgreSQL 18. A senha pedida é a senha do usuário
`postgres` criada pelo próprio app (a mesma usada internamente para o dump).

Se o banco estiver vazio, use `-C` para recriá-lo.
