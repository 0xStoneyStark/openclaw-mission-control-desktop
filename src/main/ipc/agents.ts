import { ipcMain } from 'electron';
import { getDatabase, saveDatabase } from '../database';
import { openclawCLI } from '../integrations/openclaw-cli';
import { openclawAPI } from '../integrations/openclaw-api';
import { IPC_CHANNELS, Agent, ApiResponse } from '../../shared/types';

export function setupAgentHandlers() {
  // List all agents
  ipcMain.handle(IPC_CHANNELS.AGENTS_LIST, async (): Promise<ApiResponse<Agent[]>> => {
    try {
      const db = getDatabase();
      const result = db.exec('SELECT * FROM agents ORDER BY created_at DESC');

      const agents: Agent[] = [];
      if (result.length > 0 && result[0].values.length > 0) {
        const columns = result[0].columns;
        result[0].values.forEach((row: any) => {
          const agent: any = {};
          columns.forEach((col: string, idx: number) => {
            agent[col] = row[idx];
          });
          agents.push({
            id: agent.id,
            name: agent.name,
            status: agent.status,
            lastActivity: agent.last_activity,
            createdAt: agent.created_at,
          });
        });
      }

      return {
        success: true,
        data: agents,
      };
    } catch (error: any) {
      console.error('Failed to list agents:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });

  // Start OpenClaw gateway
  ipcMain.handle(IPC_CHANNELS.AGENTS_START, async (): Promise<ApiResponse> => {
    try {
      const isInstalled = await openclawCLI.checkInstalled();
      if (!isInstalled) {
        throw new Error('OpenClaw CLI not found. Please install OpenClaw first.');
      }

      if (openclawCLI.isGatewayRunning()) {
        return {
          success: true,
          data: { message: 'Gateway already running' },
        };
      }

      await openclawCLI.startGateway();

      return {
        success: true,
        data: { message: 'OpenClaw gateway started' },
      };
    } catch (error: any) {
      console.error('Failed to start gateway:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });

  // Pause agent
  ipcMain.handle(IPC_CHANNELS.AGENTS_PAUSE, async (_, agentId: string): Promise<ApiResponse> => {
    try {
      const db = getDatabase();
      db.run('UPDATE agents SET status = ? WHERE id = ?', ['paused', agentId]);
      saveDatabase();

      return {
        success: true,
        data: { message: `Agent ${agentId} paused` },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  });

  // Resume agent
  ipcMain.handle(IPC_CHANNELS.AGENTS_RESUME, async (_, agentId: string): Promise<ApiResponse> => {
    try {
      const db = getDatabase();
      db.run('UPDATE agents SET status = ? WHERE id = ?', ['idle', agentId]);
      saveDatabase();

      return {
        success: true,
        data: { message: `Agent ${agentId} resumed` },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  });

  // Get agent logs
  ipcMain.handle(IPC_CHANNELS.AGENTS_LOGS, async (_, agentId: string): Promise<ApiResponse> => {
    try {
      const logs = await openclawAPI.getAgentLogs(agentId);
      return {
        success: true,
        data: logs,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  });
}
