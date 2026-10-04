const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');

let backendProcess;

function startBackend() {
  const jarPath = path.join(
    __dirname,
    '../../Backend/sistema_estetica/target/sistema_estetica-0.0.1-SNAPSHOT.jar'
  );

  backendProcess = spawn('java', ['-jar', jarPath], {
    cwd: path.dirname(jarPath),
    shell: true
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
}

function waitForBackend() {
  return new Promise((resolve) => {
    const checkBackend = () => {
      const request = http.get('http://localhost:8080', (response) => {
        response.resume();
        resolve();
      });

      request.on('error', () => {
        setTimeout(checkBackend, 1000);
      });

      request.setTimeout(1000, () => {
        request.destroy();
      });
    };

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

  win.loadFile(
    path.join(__dirname, '../dist/FrontEnd/browser/index.html')
  );
}

app.whenReady().then(async () => {
  startBackend();

  console.log('Aguardando o Spring Boot iniciar...');

  await waitForBackend();

  console.log('Spring Boot está disponível!');

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (backendProcess) {
    backendProcess.kill();
  }

  if (process.platform !== 'darwin') {
    app.quit();
  }
});