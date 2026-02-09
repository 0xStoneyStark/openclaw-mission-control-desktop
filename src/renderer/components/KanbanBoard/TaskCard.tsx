import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task, TaskPriority } from '../../../shared/types';

interface TaskCardProps {
  task: Task;
  onClick: (task: Task) => void;
  agentName?: string;
}

const priorityConfig: Record<TaskPriority, { color: string; label: string }> = {
  low: { color: 'bg-text-muted text-text-primary', label: 'Low' },
  medium: { color: 'bg-accent-cyan text-bg-primary', label: 'Medium' },
  high: { color: 'bg-accent-yellow text-bg-primary', label: 'High' },
  urgent: { color: 'bg-accent-red text-white', label: 'Urgent' },
};

const TaskCard: React.FC<TaskCardProps> = ({ task, onClick, agentName }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const priorityStyle = priorityConfig[task.priority];

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onClick(task)}
      className="bg-bg-secondary border border-bg-tertiary rounded-lg p-4 cursor-pointer hover:border-accent-cyan transition-all duration-fast mb-3"
    >
      {/* Title */}
      <h3 className="text-text-primary font-medium text-sm mb-2 line-clamp-2">
        {task.title}
      </h3>

      {/* Priority Badge */}
      <div className="flex items-center gap-2 mb-3">
        <span className={`${priorityStyle.color} text-xs font-semibold px-2 py-1 rounded`}>
          {priorityStyle.label}
        </span>
      </div>

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {task.tags.map((tag, index) => (
            <span
              key={index}
              className="bg-bg-tertiary text-text-secondary text-xs px-2 py-0.5 rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Assigned Agent */}
      {agentName && (
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          <span>{agentName}</span>
        </div>
      )}
    </div>
  );
};

export default TaskCard;
