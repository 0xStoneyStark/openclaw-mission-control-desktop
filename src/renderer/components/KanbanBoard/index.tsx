import React, { useState, useEffect, useMemo } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Task, TaskStatus, Agent, ApiResponse } from '../../../shared/types';
import { useTasks } from '../../hooks/useTasks';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';
import TaskModal from '../TaskModal';

const columns: Array<{ status: TaskStatus; title: string; accentColor: string }> = [
  { status: 'inbox', title: 'Inbox', accentColor: 'bg-text-secondary' },
  { status: 'assigned', title: 'Assigned', accentColor: 'bg-accent-cyan' },
  { status: 'in_progress', title: 'In Progress', accentColor: 'bg-accent-yellow' },
  { status: 'review', title: 'Review', accentColor: 'bg-accent-purple' },
  { status: 'done', title: 'Done', accentColor: 'bg-accent-green' },
];

const KanbanBoard: React.FC = () => {
  const { tasks, loading, error, moveTask, refreshTasks } = useTasks();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Fetch agents for assignment
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const response: ApiResponse<Agent[]> = await window.electronAPI.listAgents();
        if (response.success && response.data) {
          setAgents(response.data);
        }
      } catch (err) {
        console.error('Error fetching agents:', err);
      }
    };

    fetchAgents();
  }, []);

  // Create agents map for quick lookup
  const agentsMap = useMemo(() => {
    const map = new Map<string, string>();
    agents.forEach(agent => map.set(agent.id, agent.name));
    return map;
  }, [agents]);

  // Group tasks by status
  const tasksByStatus = useMemo(() => {
    const grouped = new Map<TaskStatus, Task[]>();
    columns.forEach(col => grouped.set(col.status, []));

    tasks.forEach(task => {
      const statusTasks = grouped.get(task.status);
      if (statusTasks) {
        statusTasks.push(task);
      }
    });

    // Sort by position
    grouped.forEach(taskList => {
      taskList.sort((a, b) => a.position - b.position);
    });

    return grouped;
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    // Optional: Add visual feedback during drag
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Check if dropped on a column
    const targetColumn = columns.find(col => col.status === over.id);
    if (targetColumn) {
      const targetStatus = targetColumn.status;
      const targetTasks = tasksByStatus.get(targetStatus) || [];
      const newPosition = targetTasks.length;

      if (task.status !== targetStatus) {
        await moveTask(taskId, targetStatus, newPosition);
      }
    }
  };

  const handleTaskClick = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleNewTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleModalSuccess = () => {
    refreshTasks();
    handleModalClose();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-text-secondary">Loading tasks...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-accent-red">Error: {error}</div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col h-full">
        {/* Header with New Task button */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-bg-tertiary">
          <h1 className="text-2xl font-bold text-text-primary">Task Board</h1>
          <button
            onClick={handleNewTask}
            className="bg-accent-cyan hover:bg-accent-cyan/80 text-bg-primary font-semibold px-4 py-2 rounded-lg transition-all duration-fast flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            New Task
          </button>
        </div>

        {/* Kanban Columns */}
        <div className="flex-1 overflow-hidden">
          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-4 h-full overflow-x-auto pb-4">
              {columns.map(column => (
                <KanbanColumn
                  key={column.status}
                  status={column.status}
                  title={column.title}
                  tasks={tasksByStatus.get(column.status) || []}
                  accentColor={column.accentColor}
                  onTaskClick={handleTaskClick}
                  agentsMap={agentsMap}
                />
              ))}
            </div>

            <DragOverlay>
              {activeTask ? (
                <div className="opacity-80">
                  <TaskCard
                    task={activeTask}
                    onClick={() => {}}
                    agentName={
                      activeTask.assignedAgentId
                        ? agentsMap.get(activeTask.assignedAgentId)
                        : undefined
                    }
                  />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        task={editingTask}
        agents={agents}
      />
    </>
  );
};

export default KanbanBoard;
