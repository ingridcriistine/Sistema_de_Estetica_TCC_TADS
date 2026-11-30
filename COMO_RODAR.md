# Como rodar a branch `chore/MudandoDesktop`

## O que não vem do Git

Estas pastas estão no `.gitignore` e **nunca** aparecem depois de `git clone` / `git pull`:

- `FrontEnd/node_modules/`
- `FrontEnd/dist/`
- `FrontEnd/runtime/` (era o Java + PostgreSQL portáteis)
- `Backend/sistema_estetica/target/` (onde nasce o `.jar`)
- `FrontEnd/release*/` (instaladores gerados)

**No desenvolvimento** (Modo 2), o Electron foi ajustado para funcionar **sem a pasta `runtime`**, usando o Java e o PostgreSQL instalados no Windows — basta informar onde eles estão com as variáveis `JAVA_HOME`/`JAVA_BIN` e `POSTGRES_BIN` (ou receber a pasta `runtime` de alguém, aí não informa nada).

**No instalador da cliente** (Modo 3), a pasta `runtime` é **obrigatória**: o app empacotado lê os binários de dentro dela.

## Pré-requisitos

- Windows 10/11
- **Node.js 20.19+** (recomendado 22 LTS)
- **JDK 21** (necessário para gerar o jar do backend)
- **PostgreSQL 18** (necessário apenas para o modo desktop; no modo navegador serve qualquer versão recente)

Para saber onde o Java está:

```powershell
where.exe java
```

Para achar a pasta `bin` do PostgreSQL:

```powershell
Get-ChildItem 'C:\Program Files' -Directory |
  Where-Object { $_.Name -match 'PostgreSQL|Java|JDK|Adoptium' }
```

---

## Modo 1 — navegador (teste rápido, sem Electron)

### 1. Banco local

Crie o banco `sistema_estetica` no PostgreSQL na porta **5432**, usuário `postgres`, senha `root` — é o que está em `Backend/sistema_estetica/src/main/resources/application.properties`.

Se o PostgreSQL estiver na porta 5433, comente a linha da `#milena` e descomente a da `#ingrid` nesse arquivo.

#### Usando o PostgreSQL 18 instalado no Windows

O serviço `postgresql-x64-18` já vem configurado na porta **5433** com usuário `postgres` e senha `root` (o mesmo do `application.properties`). Antes de subir o backend, **feche o app Electron**: ele usa a porta 5433 com um PostgreSQL próprio e a 8080 com o jar antigo.

Inicie o PostgreSQL 18 (funciona sem administrador):

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe' `
  -D 'C:\Program Files\PostgreSQL\18\data' `
  -l "$env:TEMP\pg18.log" `
  -o '-p 5433 -h 127.0.0.1' -w start
```

Ou, em um PowerShell **como administrador**:

```powershell
Start-Service postgresql-x64-18
```

O banco `sistema_estetica` já existe; se precisar criar:

```powershell
$env:PGPASSWORD = 'root'
& 'C:\Program Files\PostgreSQL\18\bin\psql.exe' -h 127.0.0.1 -p 5433 -U postgres -d postgres `
  -c 'CREATE DATABASE sistema_estetica OWNER postgres;'
Remove-Item Env:PGPASSWORD
```

Para desligar depois:

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe' `
  -D 'C:\Program Files\PostgreSQL\18\data' -m fast -w stop
```

> **Atenção:** o Electron também usa 5433 (com um PostgreSQL próprio, em
> `%LOCALAPPDATA%\SistemaEstetica\postgresql\data`) e 8080. Para alternar para
> o Modo 2, pare o backend local (`Ctrl+C`) e desligue o PostgreSQL 18 acima.
> Os dados dos dois bancos são separados — um não apaga o outro.

### 2. Backend

```powershell
cd Backend\sistema_estetica
.\mvnw.cmd spring-boot:run
```

### 3. Frontend (outro terminal)

```powershell
cd FrontEnd
npm install
npm start
```

Acesse **http://localhost:4200**.

---

## Modo 2 — desktop / Electron (testa tudo)

Na raiz do repositório:

### 1. Gerar o jar do backend

```powershell
cd Backend\sistema_estetica
.\mvnw.cmd -DskipTests package
cd ..\..
```

Confere:

```powershell
Test-Path Backend\sistema_estetica\target\sistema_estetica-0.0.1-SNAPSHOT.jar
```

### 2. Gerar o build do Angular

```powershell
cd FrontEnd
npm install
npm run build
```

Confere:

```powershell
Test-Path dist\FrontEnd\browser\index.html
```

### 3. Informar Java e PostgreSQL (só se não tiver a pasta `runtime`)

No mesmo PowerShell:

```powershell
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.5.11-hotspot"
$env:POSTGRES_BIN = "C:\Program Files\PostgreSQL\18\bin"
```

Ajuste os caminhos para o que apareceu no `where.exe java` / `Get-ChildItem` acima. `POSTGRES_BIN` é a pasta que contém `initdb.exe`, `pg_ctl.exe`, `psql.exe`, `pg_dump.exe`.

> Se alguém mandar a pasta `runtime`, é só extrair em `FrontEnd\runtime` e **não** definir essas variáveis.

### 4. Abrir o app

```powershell
npm run electron
```

O Electron faz o resto:

1. inicializa/inicia o PostgreSQL na porta **5433** com os dados em `%LOCALAPPDATA%\SistemaEstetica\postgresql`;
2. cria o usuário/banco `sistema_estetica` e sobe o jar na porta **8080** com o perfil `prod`;
3. abre a janela com o Angular já buildado.

Portas **8080** e **5433** precisam estar livres — se o backend do Modo 1 estiver rodando, pare ele antes.

O backup em nuvem está desativado nesta versão (`CLOUD_BACKUP_DISABLED = true` em `FrontEnd/electron/backup.js`): o app abre e funciona normal e não envia dados, mesmo que exista um `backup-config.json` na máquina. Para reativar, veja o `FrontEnd/BACKUP.md`.

---

## Modo 3 — gerar o instalador para a cliente

O `.exe` **não vai no Git** (`FrontEnd/release*/` é ignorado). Ele é gerado pelo `electron-builder` e sai em `FrontEnd\release-novo\`.

### 1. Atualize os insumos

```powershell
cd Backend\sistema_estetica
.\mvnw.cmd -DskipTests package
cd ..\..\FrontEnd
npm install
```

> O `npm run dist:win` já roda o `npm run build`; não precisa rodar o build do Angular separadamente.

### 2. Monte a pasta `FrontEnd\runtime` (obrigatória no instalador)

Ao contrário do Modo 2, no app empacotado o Electron **não usa** as variáveis de ambiente: ele lê `resourcesPath/java/...`. O `extraResources` do `package.json` copia `runtime` → `java` e o `.jar` → `backend`.

Estrutura esperada:

```
runtime/
  bin/java.exe
  lib/  conf/  legal/  release
  postgresql/
    bin/initdb.exe, postgres.exe, pg_ctl.exe, psql.exe, pg_dump.exe (+ DLLs)
    share/
    lib/
```

- **Java:** baixe o **JRE 21 Temurin** em `https://api.adoptium.net/v3/binary/latest/21/ga/windows/x64/jre/hotspot/normal/eclipse` e extraia o conteúdo em `runtime\`.
- **PostgreSQL:** copie `C:\Program Files\PostgreSQL\18\bin`, `\share` e `\lib` para `runtime\postgresql\`.
- Não use o JDK Oracle de `C:\Program Files\Java` para redistribuir — use o Temurin.

### 3. Backup no Supabase

O instalador gerado **não faz backup em nuvem**: `FrontEnd/electron/backup-defaults.js` está vazio e `FrontEnd/electron/backup.js` define `CLOUD_BACKUP_DISABLED = true`, que ignora qualquer `backup-config.json` ou variável de ambiente. A cliente não precisa criar arquivo nem rodar `.cmd`.

A entrega antiga usava um `Instalar BioCris.cmd` para gravar o JSON de configuração e renomear o instalador para `setup.exe`. Esse fluxo não é mais necessário. Se precisar reativar o backup, veja o `FrontEnd/BACKUP.md`.

### 4. Gerar

```powershell
cd FrontEnd
npm.cmd run dist:win
```

Saída:

```
FrontEnd\release-novo\Sistema de Estética Setup.exe
```

Se for usar o `.cmd` da entrega antiga, renomeie o executável para `setup.exe` (sem acentos). Envie o instalador por Drive/pen drive — ele não sobe no Git.

### 5. Testar antes de mandar

Instale em outro PC, abra o app e entre com o admin. Num banco novo ele é criado sozinho. As portas **8080** e **5433** precisam estar livres no PC da cliente.

---

## Restaurar backup no PC da cliente

Com o sistema aberto: **Arquivo → Restaurar backup...** (ou `Ctrl+Shift+R`),
escolha o `.dump` e confirme. O app gera um dump de segurança, desliga o
backend, restaura usando a senha salva e reinicia sozinho. Detalhes e plano B
manual em `FrontEnd/BACKUP.md`.

## Login inicial

```
admin@biocrisestetica.com
senha123
```

O usuário é criado automaticamente na primeira vez que o backend sobe com o banco vazio. Se o banco já tiver usuário cadastrado, use ele.

## Erros comuns

| Erro | Causa / solução |
|---|---|
| `Java não encontrado em ...` | Defina `JAVA_BIN` (caminho completo do `java.exe`) ou `JAVA_HOME`, ou coloque a pasta `runtime`. |
| `Arquivo do PostgreSQL não encontrado ...` | Defina `POSTGRES_BIN` apontando para a pasta `bin` do PostgreSQL. |
| `Arquivo JAR do backend não encontrado` | Rode `.\mvnw.cmd -DskipTests package` dentro de `Backend\sistema_estetica`. |
| Instalador abre e dá `Java não encontrado` | A pasta `runtime` não foi para o instalador. Refaça o passo 2 do Modo 3 e gere o `.exe` de novo. |
| Instalador abre e dá `Arquivo do PostgreSQL não encontrado` | Faltou `runtime\postgresql\bin` (com `initdb.exe`, `pg_ctl.exe`, `psql.exe`, `pg_dump.exe`). |
| `A porta 8080 já está sendo utilizada` | Feche o backend do modo navegador ou outro serviço na 8080. |
| `A porta 5433 já está sendo utilizada` | Se o app foi fechado à força, sobrou um `postgres.exe`. Mate o processo na 5433 (`netstat -ano \| findstr :5433`) ou rode `"C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" -D "%LOCALAPPDATA%\SistemaEstetica\postgresql\data" -m fast -w stop`. |
| Login dando 404/500 ou admin não entra | Jar velho no `target`. Rode `.\mvnw.cmd -DskipTests package` de novo e confirme a data/hora do `.jar`. |
| `npm.ps1 não pode ser carregado` | Use `npm.cmd` no PowerShell ou rode `npx.cmd` / abra o `cmd`. |
| Página em branco no Electron | Falta `npm run build` (o app abre `dist/FrontEnd/browser/index.html`). |
