import { ipcMain } from 'electron';
import { getDatabase, saveDatabase } from '../database';
import { IPC_CHANNELS, Task, TaskStatus, ApiResponse } from '../../shared/types';
import { v4 as uuidv4 } from 'uuid';

function rowToTask(row: any): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    assignedAgentId: row.assigned_agent_id,
    tags: row.tags ? JSON.parse(row.tags) : [],
    position: row.position,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function logActivity(
  type: string,
  message: string,
  taskId?: string,
  agentId?: string,
  metadata?: any
) {
  const db = getDatabase();
  db.run(
    'INSERT INTO activity_log (type, agent_id, task_id, message, metadata) VALUES (?, ?, ?, ?, ?)',
    [type, agentId || null, taskId || null, message, metadata ? JSON.stringify(metadata) : null]
  );
  saveDatabase();
}

export function setupTaskHandlers() {
  // List tasks
  ipcMain.handle(
    IPC_CHANNELS.TASKS_LIST,
    async (_, status?: TaskStatus): Promise<ApiResponse<Task[]>> => {
      try {
        const db = getDatabase();
        let query = 'SELECT * FROM tasks';

        if (status) {
          query += ` WHERE status = '${status}'`;
        }

        query += ' ORDER BY position ASC, created_at DESC';

        const results = db.exec(query);

        const tasks: any[] = [];
        if (results.length > 0 && results[0].values.length > 0) {
          const columns = results[0].columns;
          for (const row of results[0].values) {
            const taskObj: any = {};
            columns.forEach((col: string, idx: number) => {
              taskObj[col] = row[idx];
            });
            tasks.push(taskObj);
          }
        }

        return {
          success: true,
          data: tasks.map(rowToTask),
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
  );

  // Create task
  ipcMain.handle(
    IPC_CHANNELS.TASKS_CREATE,
    async (_, taskData: Partial<Task>): Promise<ApiResponse<Task>> => {
      try {
        const db = getDatabase();
        const id = uuidv4();
        const now = new Date().toISOString();

        // Get max position for the status
        const statusValue = taskData.status || 'inbox';
        const maxPosResults = db.exec(`SELECT MAX(position) as max FROM tasks WHERE status = '${statusValue}'`);
        let position = 1;
        if (maxPosResults.length > 0 && maxPosResults[0].values.length > 0) {
          const maxVal = maxPosResults[0].values[0][0];
          position = (maxVal ? Number(maxVal) : 0) + 1;
        }

        db.run(
          `INSERT INTO tasks (id, title, description, status, priority, assigned_agent_id, tags, position, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            taskData.title,
            taskData.description || null,
            statusValue,
            taskData.priority || 'medium',
            taskData.assignedAgentId || null,
            taskData.tags ? JSON.stringify(taskData.tags) : '[]',
            position,
            now,
            now
          ]
        );

        saveDatabase();

        logActivity('task_transition', `Task created: ${taskData.title}`, id);

        const taskResults = db.exec(`SELECT * FROM tasks WHERE id = '${id}'`);
        const task: any = {};
        if (taskResults.length > 0 && taskResults[0].values.length > 0) {
          const columns = taskResults[0].columns;
          taskResults[0].columns.forEach((col: string, idx: number) => {
            task[col] = taskResults[0].values[0][idx];
          });
        }

        return {
          success: true,
          data: rowToTask(task),
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
  );

  // Update task
  ipcMain.handle(
    IPC_CHANNELS.TASKS_UPDATE,
    async (_, taskId: string, updates: Partial<Task>): Promise<ApiResponse<Task>> => {
      try {
        const db = getDatabase();
        const now = new Date().toISOString();

        const setClauses: string[] = [];
        const params: any[] = [];

        if (updates.title !== undefined) {
          setClauses.push('title = ?');
          params.push(updates.title);
        }
        if (updates.description !== undefined) {
          setClauses.push('description = ?');
          params.push(updates.description);
        }
        if (updates.priority !== undefined) {
          setClauses.push('priority = ?');
          params.push(updates.priority);
        }
        if (updates.assignedAgentId !== undefined) {
          setClauses.push('assigned_agent_id = ?');
          params.push(updates.assignedAgentId);
        }
        if (updates.tags !== undefined) {
          setClauses.push('tags = ?');
          params.push(JSON.stringify(updates.tags));
        }

        setClauses.push('updated_at = ?');
        params.push(now);
        params.push(taskId);

        db.run(`UPDATE tasks SET ${setClauses.join(', ')} WHERE id = ?`, params);
        saveDatabase();

        logActivity('task_transition', `Task updated: ${taskId}`, taskId);

        const taskResults = db.exec(`SELECT * FROM tasks WHERE id = '${taskId}'`);
        const task: any = {};
        if (taskResults.length > 0 && taskResults[0].values.length > 0) {
          const columns = taskResults[0].columns;
          taskResults[0].columns.forEach((col: string, idx: number) => {
            task[col] = taskResults[0].values[0][idx];
          });
        }

        return {
          success: true,
          data: rowToTask(task),
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
  );

  // Move task (change status/column)
  ipcMain.handle(
    IPC_CHANNELS.TASKS_MOVE,
    async (
      _,
      taskId: string,
      newStatus: TaskStatus,
      newPosition: number
    ): Promise<ApiResponse<Task>> => {
      try {
        const db = getDatabase();
        const now = new Date().toISOString();

        const oldTaskResults = db.exec(`SELECT * FROM tasks WHERE id = '${taskId}'`);
        const oldTask: any = {};
        if (oldTaskResults.length > 0 && oldTaskResults[0].values.length > 0) {
          const columns = oldTaskResults[0].columns;
          oldTaskResults[0].columns.forEach((col: string, idx: number) => {
            oldTask[col] = oldTaskResults[0].values[0][idx];
          });
        }

        db.run('UPDATE tasks SET status = ?, position = ?, updated_at = ? WHERE id = ?', [
          newStatus,
          newPosition,
          now,
          taskId
        ]);
        saveDatabase();

        logActivity(
          'task_transition',
          `Task moved: ${oldTask.status} → ${newStatus}`,
          taskId,
          oldTask.assigned_agent_id,
          { oldStatus: oldTask.status, newStatus }
        );

        const taskResults = db.exec(`SELECT * FROM tasks WHERE id = '${taskId}'`);
        const task: any = {};
        if (taskResults.length > 0 && taskResults[0].values.length > 0) {
          const columns = taskResults[0].columns;
          taskResults[0].columns.forEach((col: string, idx: number) => {
            task[col] = taskResults[0].values[0][idx];
          });
        }

        return {
          success: true,
          data: rowToTask(task),
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
  );

  // Delete task
  ipcMain.handle(IPC_CHANNELS.TASKS_DELETE, async (_, taskId: string): Promise<ApiResponse> => {
    try {
      const db = getDatabase();
      db.run('DELETE FROM tasks WHERE id = ?', [taskId]);
      saveDatabase();

      logActivity('task_transition', `Task deleted: ${taskId}`, taskId);

      return {
        success: true,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  });
}
