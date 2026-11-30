'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');
const { promisify } = require('util');

const defaults = require('./backup-defaults');

const execFileAsync = promisify(execFile);

function mostrarErro(contexto, detalhe) {
  const mensagem = detalhe ? `${contexto} ${detalhe}` : String(contexto);
  console.error('[backup]', mensagem);
}

const CONFIG_FILE = 'backup-config.json';
const INSTALL_ID_FILE = 'install-id.json';
const DEFAULT_RETENTION = 5;
const DEFAULT_INTERVAL_MINUTES = 60;

// Esta versão do instalador NÃO envia dados para a nuvem. Enquanto for true,
// nenhum backup-config.json nem variável de ambiente consegue reativar o envio.
// O dump local de segurança usado antes de restaurar (createDump) continua ativo.
const CLOUD_BACKUP_DISABLED = true;

function asBoolean(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'string') return value.toLowerCase() === 'true';
  return Boolean(value);
}

function loadConfig(userData) {
  const fromEnv = {
    url: process.env.SUPABASE_URL || '',
    bucket: process.env.SUPABASE_BUCKET || '',
    key:
      process.env.SUPABASE_ANON_KEY ||
      process.env.SUPABASE_SERVICE_KEY ||
      '',
    backupOnStartup: process.env.SUPABASE_BACKUP_ON_STARTUP
  };

  const configPath = path.join(userData, CONFIG_FILE);
  let fromFile = {};

  if (fs.existsSync(configPath)) {
    try {
      fromFile = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    } catch (error) {
      throw new Error(`Configuração de backup inválida: ${error.message}`);
    }
  }

  const backupOnStartupValue =
    fromFile.backupOnStartup !== undefined
      ? fromFile.backupOnStartup
      : fromEnv.backupOnStartup;

  const config = {
    url: fromFile.url || fromEnv.url || defaults.url,
    bucket: fromFile.bucket || fromEnv.bucket || defaults.bucket,
    key: fromFile.key || fromEnv.key || defaults.key,
    retention:
      Number(fromFile.retention || defaults.retention) || DEFAULT_RETENTION,
    intervalMinutes:
      Number(fromFile.intervalMinutes || defaults.intervalMinutes) ||
      DEFAULT_INTERVAL_MINUTES,
    backupOnStartup: asBoolean(
      backupOnStartupValue,
      defaults.backupOnStartup !== false
    )
  };

  const configured = Boolean(config.url && config.bucket && config.key);

  if (CLOUD_BACKUP_DISABLED) {
    return {
      url: '',
      bucket: '',
      key: '',
      retention: config.retention,
      intervalMinutes: config.intervalMinutes,
      backupOnStartup: false,
      configured: false
    };
  }

  return { ...config, configured };
}

function timestamp(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');

  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`
  );
}

function getInstallId(userData) {
  const filePath = path.join(userData, INSTALL_ID_FILE);

  try {
    if (fs.existsSync(filePath)) {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (data.id) return data.id;
    }
  } catch (error) {
    mostrarErro(`[backup] ID de instalação inválido: ${error.message}`);
  }

  const id = crypto.randomUUID();
  fs.mkdirSync(userData, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify({ id }), 'utf8');
  return id;
}

async function createDump({ pg, port, dbName, adminPassword, userData }) {
  const backupsDir = path.join(userData, 'backups');
  fs.mkdirSync(backupsDir, { recursive: true });

  const filePath = path.join(backupsDir, `${dbName}-${timestamp()}.dump`);

  await execFileAsync(
    pg.pgDump,
    [
      '-h', '127.0.0.1',
      '-p', String(port),
      '-U', 'postgres',
      '-Fc',
      '-f', filePath,
      dbName
    ],
    {
      env: { ...process.env, PGPASSWORD: adminPassword },
      windowsHide: true,
      maxBuffer: 10 * 1024 * 1024
    }
  );

  return filePath;
}

async function uploadToSupabase({ config, filePath, dbName, installId }) {
  const fileName = path.basename(filePath);
  const objectPath = `${dbName}/${installId}/${fileName}`;
  const baseUrl = config.url.replace(/\/+$/, '');
  const url =
    `${baseUrl}/storage/v1/object/` +
    `${encodeURIComponent(config.bucket)}/${objectPath}`;

  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${config.key}`,
      apikey: config.key,
      'Content-Type': 'application/octet-stream',
      'x-upsert': 'true'
    },
    body: fs.readFileSync(filePath)
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `Supabase Storage respondeu ${response.status}: ${detail.slice(0, 300)}`
    );
  }

  return objectPath;
}

function pruneLocalBackups(backupsDir, retention) {
  const files = fs
    .readdirSync(backupsDir)
    .filter((name) => name.endsWith('.dump'))
    .map((name) => ({
      name,
      time: fs.statSync(path.join(backupsDir, name)).mtimeMs
    }))
    .sort((a, b) => b.time - a.time);

  for (const item of files.slice(retention)) {
    fs.unlinkSync(path.join(backupsDir, item.name));
  }
}

async function runBackup(options) {
  const { config } = options;

  if (CLOUD_BACKUP_DISABLED || !config.configured) {
    console.log('[backup] Backup em nuvem desativado nesta versão; ignorado.');
    return { ok: false, skipped: true };
  }

  let filePath = null;

  try {
    filePath = await createDump(options);
    const remotePath = await uploadToSupabase({
      config,
      filePath,
      dbName: options.dbName,
      installId: getInstallId(options.userData)
    });

    pruneLocalBackups(path.dirname(filePath), config.retention);

    console.log(`[backup] Enviado com sucesso: ${remotePath}`);
    return { ok: true, filePath, remotePath };
  } catch (error) {
    mostrarErro(`[backup] Falha: ${error.message}`);
    return { ok: false, error: error.message, filePath };
  }
}

let timer = null;

function startScheduler(intervalMinutes, run) {
  stopScheduler();

  const minutes =
    Math.max(1, Number(intervalMinutes) || DEFAULT_INTERVAL_MINUTES);

  timer = setInterval(() => {
    void run();
  }, minutes * 60 * 1000);

  timer.unref();
}

function stopScheduler() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

module.exports = {
  loadConfig,
  runBackup,
  createDump,
  startScheduler,
  stopScheduler
};
