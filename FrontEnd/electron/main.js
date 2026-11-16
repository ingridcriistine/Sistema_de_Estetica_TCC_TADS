
const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');
const net = require('net');

let backendProcess;

const PORT = 8080;

function checkPort() {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({
      host: '127.0.0.1',
      port: PORT
    });

    socket.setTimeout(2000);

    socket.once('connect', () => {
      socket.destroy();
      reject(new Error(`A porta ${PORT} já está sendo utilizada.`));
    });

    socket.once('error', (error) => {
      socket.destroy();

      if (error.code === 'ECONNREFUSED') {
        resolve();
      } else {
        reject(error);
      }
    });

    socket.once('timeout', () => {
      socket.destroy();
      reject(new Error('Não foi possível verificar a disponibilidade da porta 8080.'));
    });
  });
}

function startBackend() {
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

  const javaPath = app.isPackaged
    ? path.join(process.resourcesPath, 'java', 'bin', 'java.exe')
    : path.join(__dirname, '../runtime/bin/java.exe');

  backendProcess = spawn(javaPath, ['-jar', jarPath], {
    cwd: path.dirname(jarPath),
    windowsHide: true
  });

  backendProcess.stdout.on('data', (data) => {
    console.log(`Backend: ${data}`);
  });

  backendProcess.stderr.on('data', (data) => {
    console.error(`Backend: ${data}`);
  });

  backendProcess.on('error', (error) => {
    console.error('Erro ao iniciar o backend:', error);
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
      finish(new Error(
        `O Spring Boot foi encerrado antes de iniciar. Código: ${code}`
      ));
    }

    processo.once('exit', onExit);

    timer = setTimeout(() => {
      finish(new Error(
        'O Spring Boot demorou demais para iniciar (60 segundos).'
      ));
    }, timeout);

    function checkBackend() {
      if (finished) return;

      const request = http.get(`http://localhost:${PORT}`, (response) => {
        response.resume();
        finish();
      });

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
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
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

  win.loadFile(frontendPath);
}

app.whenReady().then(async () => {
  try {
    console.log('Verificando a porta 8080...');

    await checkPort();

    console.log('Porta disponível! Iniciando Spring Boot...');

    const processo = startBackend();

    console.log('Aguardando o Spring Boot iniciar...');

    await waitForBackend(processo);

    console.log('Spring Boot está disponível!');

    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });

  } catch (error) {
    console.error(error);

    dialog.showErrorBox(
      'Não foi possível iniciar o Sistema de Estética',
      'O sistema encontrou um problema durante a inicialização.\n\n' +
      'Verifique se os arquivos estão instalados corretamente. ' +
      'Se o problema persistir, entre em contato com o suporte.'
    );

    if (backendProcess && backendProcess.exitCode === null) {
      backendProcess.kill();
    }

    app.quit();
  }
});

app.on('before-quit', () => {
  if (backendProcess && backendProcess.exitCode === null) {
    backendProcess.kill();
    backendProcess = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
