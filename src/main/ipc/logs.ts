import { ipcMain, BrowserWindow } from 'electron';
import { getDatabase } from '../database';
import { IPC_CHANNELS, ActivityLogEntry, ApiResponse } from '../../shared/types';

function rowToActivity(row: any): ActivityLogEntry {
  return {
    id: row.id,
    type: row.type,
    agentId: row.agent_id,
    taskId: row.task_id,
    message: row.message,
    metadata: row.metadata ? JSON.parse(row.metadata) : null,
    timestamp: row.timestamp,
  };
}

export function setupLogHandlers(mainWindow: BrowserWindow | null) {
  // Get activity feed
  ipcMain.handle(
    IPC_CHANNELS.FEED_GET,
    async (_, limit: number = 100): Promise<ApiResponse<ActivityLogEntry[]>> => {
      try {
        const db = getDatabase();
        const results = db.exec(
          `SELECT * FROM activity_log ORDER BY timestamp DESC LIMIT ${limit}`
        );

        // sql.js returns array of results, each with columns and values
        if (!results || results.length === 0) {
          return {
            success: true,
            data: [],
          };
        }

        const { columns, values } = results[0];

        // Convert rows (arrays) to objects using column names
        const logs = values.map((row: any) => {
          const obj: any = {};
          columns.forEach((col: string, idx: number) => {
            obj[col] = row[idx];
          });
          return obj;
        });

        return {
          success: true,
          data: logs.map(rowToActivity),
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
  );

  // Subscribe to feed updates (placeholder for real-time updates)
  ipcMain.handle(IPC_CHANNELS.FEED_SUBSCRIBE, async (): Promise<ApiResponse> => {
    try {
      // This would set up a watcher or polling mechanism
      // For now, we'll rely on the renderer polling periodically
      return {
        success: true,
        data: { message: 'Subscribed to feed updates' },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  });
}

/**
 * Emit a new feed event to the renderer process
 */
export function emitFeedEvent(mainWindow: BrowserWindow | null, event: ActivityLogEntry) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(IPC_CHANNELS.FEED_NEW_EVENT, event);
  }
}
