import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { initDatabase, closeDatabase } from './database';
import { setupAgentHandlers } from './ipc/agents';
import { setupTaskHandlers } from './ipc/tasks';
import { setupLogHandlers } from './ipc/logs';
import { openclawAPI } from './integrations/openclaw-api';
import { IPC_CHANNELS, ApiResponse } from '../shared/types';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 1000,
    minWidth: 1200,
    minHeight: 700,
    backgroundColor: '#0a0a0a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: 'default',
    frame: true,
  });

  // Load the app
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Initialize app
app.whenReady().then(async () => {
  // Initialize database
  const userDataPath = app.getPath('userData');
  await initDatabase(userDataPath);

  // Setup IPC handlers
  setupAgentHandlers();
  setupTaskHandlers();
  setupLogHandlers(mainWindow);

  // System status handler
  ipcMain.handle(IPC_CHANNELS.SYSTEM_STATUS, async (): Promise<ApiResponse> => {
    try {
      const isHealthy = await openclawAPI.checkHealth();
      return {
        success: true,
        data: {
          connected: isHealthy,
          databasePath: path.join(userDataPath, 'database', 'mission-control.db'),
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Cleanup
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    closeDatabase();
    app.quit();
  }
});

app.on('before-quit', () => {
  closeDatabase();
});
