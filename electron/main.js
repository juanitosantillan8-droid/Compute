const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { createServer } = require('http');
const express = require('express');
const { registerRoutes } = require('../server/routes');

// Base de datos en memoria (JSON)
const DATA_FILE = path.join(app.getPath('userData'), 'data.json');

// Carpeta para desarrollar o producción
const isDev = process.env.NODE_ENV === 'development';
const WEB_FOLDER = isDev ? 'http://localhost:5173' : path.join(__dirname, '../dist');

let mainWindow;

// Configurar la aplicación
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    title: 'Sistema de Inventario de Computadoras',
    icon: path.join(process.cwd(), 'public', 'icon.svg'),
  });

  // Cargar la URL o el archivo HTML
  if (isDev) {
    mainWindow.loadURL(WEB_FOLDER);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(WEB_FOLDER, 'index.html'));
  }

  // Evento para cuando se cierra la ventana
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Iniciar el servidor Express
async function startServer() {
  const expressApp = express();
  expressApp.use(express.json());
  
  // Habilitar CORS en desarrollo
  if (isDev) {
    expressApp.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      next();
    });
  }

  // Comprobar si el archivo de datos existe, si no, crearlo
  if (!fs.existsSync(DATA_FILE) && !isDev) {
    try {
      // Crear carpeta de datos si no existe
      const dataDir = path.dirname(DATA_FILE);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      
      // Crear archivo de datos con estructura vacía
      fs.writeFileSync(DATA_FILE, JSON.stringify({
        users: [],
        computers: [],
        transactions: []
      }));
    } catch (error) {
      console.error('Error al crear archivo de datos:', error);
    }
  }

  // Copiar el archivo de datos al directorio temporal en desarrollo
  if (isDev) {
    process.env.DATA_FILE_PATH = path.join(process.cwd(), 'data.json');
  } else {
    process.env.DATA_FILE_PATH = DATA_FILE;
  }

  // Registrar las rutas API
  const httpServer = await registerRoutes(expressApp);
  
  // Servir archivos estáticos en producción
  if (!isDev) {
    expressApp.use(express.static(WEB_FOLDER));
    
    // Para que las rutas SPA funcionen
    expressApp.get('*', (req, res) => {
      res.sendFile(path.join(WEB_FOLDER, 'index.html'));
    });
  }

  // Iniciar el servidor HTTP
  const PORT = 3000;
  httpServer.listen(PORT, () => {
    console.log(`Servidor API ejecutándose en el puerto ${PORT}`);
    
    // En desarrollo, la aplicación front-end se ejecuta por separado
    // En producción, configuramos la URL base para las peticiones API
    if (!isDev) {
      global.apiBaseUrl = `http://localhost:${PORT}`;
    }
  });
}

// Cuando la aplicación está lista
app.whenReady().then(async () => {
  await startServer();
  createWindow();

  // En macOS, es común recrear una ventana cuando
  // se hace clic en el icono del dock y no hay otras ventanas abiertas.
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Cerrar la aplicación cuando todas las ventanas están cerradas
app.on('window-all-closed', function () {
  // En macOS es común que las aplicaciones y su barra de menú
  // permanezcan activas hasta que el usuario sale explícitamente con Cmd + Q
  if (process.platform !== 'darwin') app.quit();
});

// Manejadores de IPC para comunicación entre procesos
ipcMain.handle('get-app-path', () => {
  return app.getPath('userData');
});