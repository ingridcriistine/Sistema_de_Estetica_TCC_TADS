
const {
  app,
  BrowserWindow,
  dialog,
  Menu,
  safeStorage
} = require('electron');

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { spawn, execFile } = require('child_process');
const http = require('http');
const net = require('net');
const { promisify } = require('util');
const backup = require('./backup');

const execFileAsync = promisify(execFile);

let backendProcess = null;
let mainWindow = null;
let progressWindow = null;
let postgresStarted = false;
let isQuitting = false;
let credentials = null;
let backupConfig = null;
let backupRunner = null;
let backupInFlight = null;
let shutdownPromise = null;
let isRestoring = false;

// O mostrarErro do Angular vive no renderer; no processo principal ele não
// existe, então as chamadas abaixo precisam desta implementação local.
function mostrarErro(contexto, detalhe) {
  const mensagem = detalhe ? `${contexto}\n\n${detalhe}` : String(contexto);
  console.error('[Sistema de Estética]', mensagem);

  if (app.isReady() && !isQuitting) {
    dialog.showErrorBox('Sistema de Estética', mensagem.slice(0, 1000));
  }
}

function getIconPath() {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'icon.ico')
    : path.join(__dirname, 'icon.ico');
}

const PORT = 8080;
const POSTGRES_PORT = 5433;
const DB_USERNAME = 'sistema_estetica_app';
const DB_NAME = 'sistema_estetica';

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
} else {
  const localAppData =
    process.env.LOCALAPPDATA || app.getPath('userData');

  app.setPath(
    'userData',
    path.join(localAppData, 'SistemaEstetica')
  );
}

function getCredentialsPath() {
  return path.join(
    app.getPath('userData'),
    'database-credentials.json'
  );
}

function getPostgresBin() {
  // POSTGRES_BIN aponta para a pasta que contém initdb.exe, pg_ctl.exe, etc.
  // Ex.: C:\Program Files\PostgreSQL\18\bin
  if (process.env.POSTGRES_BIN) {
    return path.resolve(process.env.POSTGRES_BIN);
  }

  return app.isPackaged
    ? path.join(process.resourcesPath, 'java', 'postgresql', 'bin')
    : path.join(__dirname, '../runtime/postgresql/bin');
}

function getPostgresPaths() {
  const bin = getPostgresBin();

  const dataDir = path.join(
    app.getPath('userData'),
    'postgresql',
    'data'
  );

  return {
    bin,
    initdb: path.join(bin, 'initdb.exe'),
    postgres: path.join(bin, 'postgres.exe'),
    pgCtl: path.join(bin, 'pg_ctl.exe'),
    psql: path.join(bin, 'psql.exe'),
    pgDump: path.join(bin, 'pg_dump.exe'),
    pgRestore: path.join(bin, 'pg_restore.exe'),
    dataDir,
    logPath: path.join(
      app.getPath('userData'),
      'postgresql',
      'postgres.log'
    )
  };
}

function saveCredentials(credentials) {
  if (!safeStorage.isEncryptionAvailable()) {
    throw new Error(
      'O armazenamento seguro do Windows não está disponível.'
    );
  }

  const saved = {
    adminPassword: safeStorage
      .encryptString(credentials.adminPassword)
      .toString('base64'),

    appPassword: safeStorage
      .encryptString(credentials.appPassword)
      .toString('base64')
  };

  const credentialsPath = getCredentialsPath();

  fs.mkdirSync(path.dirname(credentialsPath), {
    recursive: true
  });

  fs.writeFileSync(
    credentialsPath,
    JSON.stringify(saved),
    'utf8'
  );
}

function loadCredentials() {
  const credentialsPath = getCredentialsPath();

  if (!fs.existsSync(credentialsPath)) {
    return null;
  }

  if (!safeStorage.isEncryptionAvailable()) {
    throw new Error(
      'Não foi possível acessar as credenciais do banco.'
    );
  }

  const saved = JSON.parse(
    fs.readFileSync(credentialsPath, 'utf8')
  );

  return {
    adminPassword: safeStorage.decryptString(
      Buffer.from(saved.adminPassword, 'base64')
    ),
    appPassword: safeStorage.decryptString(
      Buffer.from(saved.appPassword, 'base64')
    )
  };
}

function generatePassword() {
  return crypto.randomBytes(32).toString('hex');
}

function checkPort(port) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({
      host: '127.0.0.1',
      port
    });

    let finished = false;

    function finish(error) {
      if (finished) return;

      finished = true;
      socket.destroy();

      if (error) {
        reject(error);
      } else {
        resolve();
      }
    }

    socket.setTimeout(2000);

    socket.once('connect', () => {
      finish(
        new Error(`A porta ${port} já está sendo utilizada.`)
      );
    });

    socket.once('error', (error) => {
      if (error.code === 'ECONNREFUSED') {
        finish();
      } else {
        finish(error);
      }
    });

    socket.once('timeout', () => {
      finish(
        new Error(`Não foi possível verificar a porta ${port}.`)
      );
    });
  });
}

function waitForPostgres(timeout = 30000) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    function tryConnection() {
      const socket = net.createConnection({
        host: '127.0.0.1',
        port: POSTGRES_PORT
      });

      socket.setTimeout(1000);

      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });

      function retry() {
        socket.destroy();

        if (Date.now() - startTime >= timeout) {
          reject(
            new Error(
              'O PostgreSQL não iniciou na porta 5433.'
            )
          );
          return;
        }

        setTimeout(tryConnection, 1000);
      }

      socket.once('error', retry);
      socket.once('timeout', retry);
    }

    tryConnection();
  });
}

async function initializePostgres(credentials) {
  const pg = getPostgresPaths();

  fs.mkdirSync(path.dirname(pg.dataDir), {
    recursive: true
  });

  const passwordFile = path.join(
    path.dirname(pg.dataDir),
    'postgres-password.tmp'
  );

  fs.writeFileSync(
    passwordFile,
    credentials.adminPassword,
    'utf8'
  );

  try {
    await execFileAsync(
      pg.initdb,
      [
        '-D',
        pg.dataDir,
        '-U',
        'postgres',
        '-E',
        'UTF8',
        '--auth-local=trust',
        '--auth-host=scram-sha-256',
        '--pwfile',
        passwordFile
      ],
      {
        windowsHide: true,
        maxBuffer: 10 * 1024 * 1024
      }
    );
  } finally {
    if (fs.existsSync(passwordFile)) {
      fs.unlinkSync(passwordFile);
    }
  }
}


async function startPostgres() {
  const pg = getPostgresPaths();

  for (const file of [
    pg.initdb,
    pg.postgres,
    pg.pgCtl,
    pg.psql,
    pg.pgDump
  ]) {
    if (!fs.existsSync(file)) {
      throw new Error(
        `Arquivo do PostgreSQL não encontrado: ${file}. ` +
        'Instale o PostgreSQL 18 ou configure POSTGRES_BIN ' +
        'com o caminho da pasta bin.'
      );
    }
  }

  await checkPort(POSTGRES_PORT);

  await new Promise((resolve, reject) => {
    const processo = spawn(
      pg.pgCtl,
      [
        '-D',
        pg.dataDir,
        '-l',
        pg.logPath,
        '-o',
        `-p ${POSTGRES_PORT} -h 127.0.0.1`,
        '-w',
        'start'
      ],
      {
        windowsHide: true,
        stdio: 'ignore'
      }
    );

    processo.once('error', reject);

    processo.once('exit', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            `Não foi possível iniciar o PostgreSQL. Código: ${code}`
          )
        );
      }
    });
  });

  postgresStarted = true;

  await waitForPostgres();

  console.log('PostgreSQL iniciado com sucesso.');
}




async function configureDatabase(credentials) {
  const pg = getPostgresPaths();

  // ensurePostgres() devolve `password` (senha da app); o objeto salvo em disco
  // usa `appPassword`. Aceitar os dois evita trocar a senha por "undefined"
  // quando o restore chama esta função com as credenciais globais.
  const appPassword = credentials.appPassword || credentials.password;

  const environment = {
    ...process.env,
    PGPASSWORD: credentials.adminPassword
  };

  const sqlRole = `
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_roles
        WHERE rolname = '${DB_USERNAME}'
      ) THEN
        CREATE ROLE ${DB_USERNAME} LOGIN
        PASSWORD '${appPassword}';
      ELSE
        ALTER ROLE ${DB_USERNAME} WITH LOGIN
        PASSWORD '${appPassword}';
      END IF;
    END
    $$;
  `;

  await execFileAsync(
    pg.psql,
    [
      '-h', '127.0.0.1',
      '-p', String(POSTGRES_PORT),
      '-U', 'postgres',
      '-d', 'postgres',
      '-v', 'ON_ERROR_STOP=1',
      '-c', sqlRole
    ],
    {
      env: environment,
      windowsHide: true,
      maxBuffer: 10 * 1024 * 1024
    }
  );

  const { stdout } = await execFileAsync(
    pg.psql,
    [
      '-h', '127.0.0.1',
      '-p', String(POSTGRES_PORT),
      '-U', 'postgres',
      '-d', 'postgres',
      '-tAc',
      `SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}'`
    ],
    {
      env: environment,
      windowsHide: true,
      maxBuffer: 10 * 1024 * 1024
    }
  );

  if (stdout.trim() !== '1') {
    await execFileAsync(
      pg.psql,
      [
        '-h', '127.0.0.1',
        '-p', String(POSTGRES_PORT),
        '-U', 'postgres',
        '-d', 'postgres',
        '-v', 'ON_ERROR_STOP=1',
        '-c', `CREATE DATABASE ${DB_NAME} OWNER ${DB_USERNAME};`
      ],
      {
        env: environment,
        windowsHide: true,
        maxBuffer: 10 * 1024 * 1024
      }
    );
  }

  await execFileAsync(
    pg.psql,
    [
      '-h', '127.0.0.1',
      '-p', String(POSTGRES_PORT),
      '-U', 'postgres',
      '-d', 'postgres',
      '-v', 'ON_ERROR_STOP=1',
      '-c', `ALTER DATABASE ${DB_NAME} OWNER TO ${DB_USERNAME};`
    ],
    {
      env: environment,
      windowsHide: true,
      maxBuffer: 10 * 1024 * 1024
    }
  );
}

async function ensurePostgres() {
  const pg = getPostgresPaths();

  let credentials = loadCredentials();

  const databaseExists = fs.existsSync(
    path.join(pg.dataDir, 'PG_VERSION')
  );

  if (!credentials && databaseExists) {
    throw new Error(
      'Os dados do PostgreSQL existem, mas as credenciais não foram encontradas. ' +
      'Não é seguro reinicializar esse banco automaticamente.'
    );
  }

  if (!credentials) {
    credentials = {
      adminPassword: generatePassword(),
      appPassword: generatePassword()
    };

    saveCredentials(credentials);

    console.log('Inicializando banco de dados...');

    await initializePostgres(credentials);

    console.log('Banco inicializado.');
  }

  if (!databaseExists) {
    console.log('Inicializando banco de dados...');

    await initializePostgres(credentials);

    console.log('Banco inicializado.');
  }

  console.log('Iniciando PostgreSQL...');

  await startPostgres();

  console.log('Verificando usuário e banco de dados...');

  await configureDatabase(credentials);

  console.log('Banco de dados configurado.');

  return {
    username: DB_USERNAME,
    password: credentials.appPassword,
    appPassword: credentials.appPassword,
    adminPassword: credentials.adminPassword
  };
}

async function stopPostgres() {
  if (!postgresStarted) return;

  const pg = getPostgresPaths();

  try {
    await execFileAsync(
      pg.pgCtl,
      [
        '-D',
        pg.dataDir,
        '-m',
        'fast',
        '-w',
        'stop'
      ],
      {
        windowsHide: true,
        maxBuffer: 10 * 1024 * 1024
      }
    );

    console.log('PostgreSQL encerrado.');
  } catch (error) {
    mostrarErro(
      'Erro ao encerrar PostgreSQL:',
      error.message
    );
  } finally {
    postgresStarted = false;
  }
}

function getJavaPath() {
  // JAVA_BIN aponta direto para o java.exe; JAVA_HOME aponta para a raiz do JDK.
  if (process.env.JAVA_BIN) {
    return path.resolve(process.env.JAVA_BIN);
  }

  if (process.env.JAVA_HOME) {
    return path.join(process.env.JAVA_HOME, 'bin', 'java.exe');
  }

  return app.isPackaged
    ? path.join(process.resourcesPath, 'java', 'bin', 'java.exe')
    : path.join(__dirname, '../runtime/bin/java.exe');
}

function getBackendPaths() {
  const jarPath = app.isPackaged
    ? path.join(
      process.resourcesPath,
      'backend',
      'sistema_estetica-0.0.1-SNAPSHOT.jar'
    )
    : path.join(
      __dirname,
      '../../Backend/sistema_estetica/target/sistema_estetica-0.0.1-SNAPSHOT.jar'
    );

  return { jarPath, javaPath: getJavaPath() };
}

function startBackend(credentials) {
  const { jarPath, javaPath } = getBackendPaths();

  if (!fs.existsSync(jarPath)) {
    throw new Error('Arquivo JAR do backend não encontrado.');
  }

  if (!fs.existsSync(javaPath)) {
    throw new Error(
      `Java não encontrado em ${javaPath}. ` +
      'Instale o JDK 21 ou configure JAVA_BIN/JAVA_HOME.'
    );
  }

  backendProcess = spawn(
    javaPath,
    ['-jar', jarPath, '--spring.profiles.active=prod'],
    {
      cwd: path.dirname(jarPath),
      windowsHide: true,
      env: {
        ...process.env,
        DB_USERNAME: credentials.username,
        DB_PASSWORD: credentials.password
      }
    }
  );

  backendProcess.stdout.on('data', (data) => {
    console.log(`Backend: ${data}`);
  });

  backendProcess.stderr.on('data', (data) => {
    mostrarErro(`Backend: ${data}`);
  });

  backendProcess.on('error', (error) => {
    mostrarErro('Erro ao iniciar backend:', error);
  });

  return backendProcess;
}

function stopBackend() {
  if (!backendProcess || backendProcess.exitCode !== null) {
    backendProcess = null;
    return Promise.resolve();
  }

  const processo = backendProcess;

  return new Promise((resolve) => {
    let finalizado = false;
    const timer = setTimeout(finish, 5000);

    function finish() {
      if (finalizado) return;
      finalizado = true;
      clearTimeout(timer);
      processo.removeListener('exit', finish);
      resolve();
    }

    processo.once('exit', finish);
    processo.kill();
  }).then(() => {
    backendProcess = null;
  });
}

async function restartBackend() {
  const processo = startBackend(credentials);
  await waitForBackend(processo);
}

function waitForBackend(processo, timeout = 60000) {
  return new Promise((resolve, reject) => {
    let finished = false;
    let timer;

    function finish(error) {
      if (finished) return;

      finished = true;
      clearTimeout(timer);
      processo.removeListener('exit', onExit);

      if (error) {
        reject(error);
      } else {
        resolve();
      }
    }

    function onExit(code) {
      finish(
        new Error(
          `O Spring Boot foi encerrado antes de iniciar. Código: ${code}`
        )
      );
    }

    processo.once('exit', onExit);

    timer = setTimeout(() => {
      finish(
        new Error('O Spring Boot demorou demais para iniciar.')
      );
    }, timeout);

    function checkBackend() {
      if (finished) return;

      const request = http.get(
        `http://127.0.0.1:${PORT}`,
        (response) => {
          response.resume();
          finish();
        }
      );

      request.on('error', () => {
        if (!finished) {
          setTimeout(checkBackend, 1000);
        }
      });

      request.setTimeout(1000, () => {
        request.destroy();
      });
    }

    checkBackend();
  });
}

function getFrontendPath() {
  return app.isPackaged
    ? path.join(
      app.getAppPath(),
      'dist',
      'FrontEnd',
      'browser',
      'index.html'
    )
    : path.join(__dirname, '../dist/FrontEnd/browser/index.html');
}

function createWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.focus();
    return;
  }

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    fullscreen: true,
    icon: getIconPath(),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(getFrontendPath());

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// ---------- janela de progresso ----------

function escapeHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (caractere) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[caractere]);
}

let progressMessage = '';

function setProgress(mensagem) {
  progressMessage = mensagem;

  if (!progressWindow || progressWindow.isDestroyed()) return;

  progressWindow.webContents
    .executeJavaScript(
      `var el = document.getElementById('msg'); ` +
        `if (el) el.textContent = ${JSON.stringify(mensagem)};`
    )
    .catch(() => {});
}

function showProgress(titulo, mensagem) {
  progressMessage = mensagem;

  if (progressWindow && !progressWindow.isDestroyed()) {
    setProgress(mensagem);
    return;
  }

  const html = `<!doctype html>
<html lang="pt-br">
<head>
<meta charset="utf-8">
<title>${escapeHtml(titulo)}</title>
<style>
  body { font-family: 'Segoe UI', sans-serif; margin: 0; padding: 26px 28px;
         color: #263238; background: #fafafa; }
  h2 { margin: 0 0 12px; font-size: 17px; }
  #msg { font-size: 13px; color: #546e7a; }
</style>
</head>
<body>
  <h2>${escapeHtml(titulo)}</h2>
  <div id="msg">${escapeHtml(mensagem)}</div>
</body>
</html>`;

  progressWindow = new BrowserWindow({
    width: 440,
    height: 170,
    resizable: false,
    minimizable: false,
    maximizable: false,
    icon: getIconPath(),
    parent: mainWindow && !mainWindow.isDestroyed() ? mainWindow : undefined,
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  });

  progressWindow.setMenu(null);
  progressWindow.on('closed', () => {
    progressWindow = null;
  });
  progressWindow.webContents.once('did-finish-load', () => {
    setProgress(progressMessage);
  });
  progressWindow.loadURL(
    'data:text/html;charset=utf-8,' + encodeURIComponent(html)
  );
}

function closeProgress() {
  if (progressWindow && !progressWindow.isDestroyed()) {
    progressWindow.close();
  }
  progressWindow = null;
}

// ---------- restaurar backup ----------

async function restoreBackup() {
  if (isRestoring || isQuitting || !credentials) return;

  isRestoring = true;
  setMenuState();

  try {
    const selecao = await dialog.showOpenDialog(mainWindow, {
      title: 'Selecionar backup para restaurar',
      filters: [{ name: 'Backup do banco (.dump)', extensions: ['dump'] }],
      properties: ['openFile']
    });

    if (selecao.canceled || !selecao.filePaths.length) return;
    const dumpPath = selecao.filePaths[0];

    const confirmacao = await dialog.showMessageBox(mainWindow, {
      type: 'warning',
      buttons: ['Cancelar', 'Restaurar'],
      defaultId: 0,
      cancelId: 0,
      title: 'Restaurar backup',
      message: 'Restaurar este backup vai APAGAR todos os dados atuais do sistema.',
      detail:
        'Antes de restaurar, será gerado automaticamente um backup de segurança ' +
        'dos dados atuais. Deseja continuar?'
    });

    if (confirmacao.response !== 1) return;

    const pg = getPostgresPaths();

    if (!fs.existsSync(pg.pgRestore)) {
      throw new Error(
        `pg_restore.exe não encontrado em ${pg.pgRestore}. Verifique a pasta runtime\\postgresql\\bin.`
      );
    }

    showProgress('Restaurando backup', 'Preparando o banco de dados...');

    backup.stopScheduler();

    if (backupInFlight) {
      setProgress('Aguardando o backup em andamento terminar...');
      await backupInFlight;
    }

    await stopBackend();

    setProgress('Gerando backup de segurança dos dados atuais...');
    await backup.createDump({
      pg,
      port: POSTGRES_PORT,
      dbName: DB_NAME,
      adminPassword: credentials.adminPassword,
      userData: app.getPath('userData')
    });

    setProgress('Restaurando o backup selecionado...');
    await execFileAsync(
      pg.pgRestore,
      [
        '-h', '127.0.0.1',
        '-p', String(POSTGRES_PORT),
        '-U', 'postgres',
        '-d', 'postgres',
        '-C',
        '--clean',
        '--if-exists',
        '--exit-on-error',
        dumpPath
      ],
      {
        env: { ...process.env, PGPASSWORD: credentials.adminPassword },
        windowsHide: true,
        maxBuffer: 10 * 1024 * 1024
      }
    );

    setProgress('Ajustando o banco e reiniciando o sistema...');
    await configureDatabase(credentials);
    await restartBackend();

    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.loadFile(getFrontendPath());
    }

    closeProgress();

    await dialog.showMessageBox(mainWindow, {
      type: 'info',
      title: 'Backup restaurado',
      message: 'O backup foi restaurado com sucesso.',
      buttons: ['OK']
    });
  } catch (error) {
    closeProgress();

    dialog.showErrorBox(
      'Não foi possível restaurar o backup',
      error.message || String(error)
    );

    if (!backendProcess) {
      try {
        await restartBackend();
      } catch (restartError) {
        mostrarErro(
          'O backend não voltou a rodar após a falha no restore:',
          restartError.message
        );
      }
    }
  } finally {
    if (backupConfig && backupConfig.configured && backupRunner) {
      backup.startScheduler(backupConfig.intervalMinutes, backupRunner);
    }

    isRestoring = false;
    setMenuState();
  }
}

// ---------- menu ----------

function setMenuState() {
  const menu = Menu.getApplicationMenu();
  if (!menu) return;

  const restoreItem = menu.getMenuItemById('restore');
  if (restoreItem) {
    restoreItem.enabled = !!credentials && !isRestoring && !isQuitting;
  }
}

function buildAppMenu() {
  const template = [
    {
      label: 'Arquivo',
      submenu: [
        {
          id: 'restore',
          label: 'Restaurar backup...',
          accelerator: 'Ctrl+Shift+R',
          click: () => {
            void restoreBackup();
          }
        },
        { type: 'separator' },
        {
          role: 'togglefullscreen',
          label: 'Alternar tela cheia',
          accelerator: 'F11'
        },
        { type: 'separator' },
        { label: 'Sair', click: () => app.quit() }
      ]
    }
  ];

  if (!app.isPackaged) {
    template.push({
      label: 'Desenvolvimento',
      submenu: [
        { role: 'reload', label: 'Recarregar' },
        { role: 'toggleDevTools', label: 'Ferramentas do desenvolvedor' }
      ]
    });
  }

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  setMenuState();
}

async function shutdown() {
  if (shutdownPromise) return shutdownPromise;

  shutdownPromise = (async () => {
    backup.stopScheduler();

    // O backup precisa do PostgreSQL rodando, por isso vem antes do stop.
    if (backupRunner) {
      await backupRunner();
    }

    if (backendProcess && backendProcess.exitCode === null) {
      backendProcess.kill();
      backendProcess = null;
    }

    await stopPostgres();
  })();

  return shutdownPromise;
}

if (gotSingleInstanceLock) {
  app.on('second-instance', () => {
    if (mainWindow) {
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    try {
      console.log('Verificando porta 8080...');
      await checkPort(PORT);

      console.log('Preparando banco de dados...');
      credentials = await ensurePostgres();

      console.log('Iniciando Spring Boot...');
      const processo = startBackend(credentials);

      await waitForBackend(processo);

      console.log('Sistema disponível!');
      createWindow();

      try {
        backupConfig = backup.loadConfig(app.getPath('userData'));
      } catch (error) {
        mostrarErro(`[backup] Configuração inválida: ${error.message}`);
        backupConfig = { configured: false };
      }

      backupRunner = () => {
        if (!backupInFlight) {
          backupInFlight = backup
            .runBackup({
              config: backupConfig,
              pg: getPostgresPaths(),
              port: POSTGRES_PORT,
              dbName: DB_NAME,
              adminPassword: credentials.adminPassword,
              userData: app.getPath('userData')
            })
            .finally(() => {
              backupInFlight = null;
            });
        }

        return backupInFlight;
      };

      if (backupConfig.configured) {
        backup.startScheduler(backupConfig.intervalMinutes, backupRunner);

        if (backupConfig.backupOnStartup) {
          void backupRunner();
        }
      }

      buildAppMenu();
    } catch (error) {
      console.error('[Sistema de Estética] falha na inicialização:', error);

      await shutdown();

      dialog.showErrorBox(
        'Não foi possível iniciar o Sistema de Estética',
        error.message ||
        'O sistema encontrou um problema durante a inicialização.'
      );

      app.quit();
    }
  });

  app.on('before-quit', (event) => {
    if (isQuitting) return;

    event.preventDefault();
    isQuitting = true;
    setMenuState();

    shutdown().finally(() => {
      app.quit();
    });
  });

  app.on('window-all-closed', () => {
    app.quit();
  });
}
