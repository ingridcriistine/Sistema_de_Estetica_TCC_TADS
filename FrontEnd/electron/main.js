
const { app, BrowserWindow, dialog, safeStorage } = require('electron');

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
let postgresStarted = false;
let isQuitting = false;
let backupRunner = null;
let shutdownPromise = null;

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
        PASSWORD '${credentials.appPassword}';
      ELSE
        ALTER ROLE ${DB_USERNAME} WITH LOGIN
        PASSWORD '${credentials.appPassword}';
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
    console.error(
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
    console.error(`Backend: ${data}`);
  });

  backendProcess.on('error', (error) => {
    console.error('Erro ao iniciar backend:', error);
  });

  return backendProcess;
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

function createWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.focus();
    return;
  }

  const iconPath = app.isPackaged
    ? path.join(process.resourcesPath, 'icon.ico')
    : path.join(__dirname, 'icon.ico');

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    icon: iconPath,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const frontendPath = app.isPackaged
    ? path.join(
      app.getAppPath(),
      'dist',
      'FrontEnd',
      'browser',
      'index.html'
    )
    : path.join(
      __dirname,
      '../dist/FrontEnd/browser/index.html'
    );

  mainWindow.loadFile(frontendPath);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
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
      const credentials = await ensurePostgres();

      console.log('Iniciando Spring Boot...');
      const processo = startBackend(credentials);

      await waitForBackend(processo);

      console.log('Sistema disponível!');
      createWindow();

      let backupConfig;
      try {
        backupConfig = backup.loadConfig(app.getPath('userData'));
      } catch (error) {
        console.error(`[backup] Configuração inválida: ${error.message}`);
        backupConfig = { configured: false };
      }

      backupRunner = () =>
        backup.runBackup({
          config: backupConfig,
          pg: getPostgresPaths(),
          port: POSTGRES_PORT,
          dbName: DB_NAME,
          adminPassword: credentials.adminPassword,
          userData: app.getPath('userData')
        });

      if (backupConfig.configured) {
        backup.startScheduler(backupConfig.intervalMinutes, backupRunner);

        if (backupConfig.backupOnStartup) {
          void backupRunner();
        }
      }
    } catch (error) {
      console.error(error);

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

    shutdown().finally(() => {
      app.quit();
    });
  });

  app.on('window-all-closed', () => {
    app.quit();
  });
}
