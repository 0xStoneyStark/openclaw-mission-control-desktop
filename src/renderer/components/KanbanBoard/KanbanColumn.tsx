import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, TaskStatus } from '../../../shared/types';
import TaskCard from './TaskCard';

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  accentColor: string;
  onTaskClick: (task: Task) => void;
  agentsMap: Map<string, string>;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
  status,
  title,
  tasks,
  accentColor,
  onTaskClick,
  agentsMap,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <div className="flex-1 min-w-[280px] flex flex-col">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-bg-tertiary">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${accentColor}`} />
          <h2 className="text-text-primary font-semibold text-sm uppercase tracking-wider">
            {title}
          </h2>
        </div>
        <span className="text-text-secondary text-sm font-medium bg-bg-tertiary px-2.5 py-1 rounded-full">
          {tasks.length}
        </span>
      </div>

      {/* Droppable Area */}
      <div
        ref={setNodeRef}
        className={`flex-1 overflow-y-auto px-1 transition-all duration-fast ${
          isOver ? 'bg-bg-tertiary/30 rounded-lg' : ''
        }`}
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-text-muted text-sm">
              No tasks
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onClick={onTaskClick}
                agentName={task.assignedAgentId ? agentsMap.get(task.assignedAgentId) : undefined}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
};

export default KanbanColumn;
