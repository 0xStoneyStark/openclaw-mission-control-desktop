import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Task, TaskPriority, TaskStatus, Agent } from '../../../shared/types';
import { useTasks } from '../../hooks/useTasks';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  task: Task | null;
  agents: Agent[];
}

const priorityOptions: Array<{ value: TaskPriority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const statusOptions: Array<{ value: TaskStatus; label: string }> = [
  { value: 'inbox', label: 'Inbox' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'done', label: 'Done' },
];

const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  task,
  agents,
}) => {
  const { createTask, updateTask, deleteTask } = useTasks();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as TaskPriority,
    status: 'inbox' as TaskStatus,
    assignedAgentId: '',
    tags: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditMode = !!task;

  // Populate form when editing
  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        priority: task.priority,
        status: task.status,
        assignedAgentId: task.assignedAgentId || '',
        tags: task.tags.join(', '),
      });
    } else {
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        status: 'inbox',
        assignedAgentId: '',
        tags: '',
      });
    }
    setError(null);
  }, [task, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const taskData = {
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        priority: formData.priority,
        status: formData.status,
        assignedAgentId: formData.assignedAgentId || null,
        tags: formData.tags
          .split(',')
          .map(tag => tag.trim())
          .filter(tag => tag.length > 0),
      };

      if (!taskData.title) {
        setError('Title is required');
        setIsSubmitting(false);
        return;
      }

      let success = false;

      if (isEditMode && task) {
        const result = await updateTask(task.id, taskData);
        success = !!result;
      } else {
        const result = await createTask(taskData);
        success = !!result;
      }

      if (success) {
        onSuccess();
      } else {
        setError('Failed to save task');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!task || !window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    setIsSubmitting(true);
    const success = await deleteTask(task.id);
    setIsSubmitting(false);

    if (success) {
      onSuccess();
    } else {
      setError('Failed to delete task');
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-bg-secondary border border-bg-tertiary rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto z-50 p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <Dialog.Title className="text-xl font-bold text-text-primary">
              {isEditMode ? 'Edit Task' : 'Create New Task'}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                className="text-text-secondary hover:text-text-primary transition-colors"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </Dialog.Close>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-accent-red/10 border border-accent-red rounded-lg text-accent-red text-sm">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Title <span className="text-accent-red">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-bg-tertiary border border-bg-tertiary focus:border-accent-cyan rounded-lg px-4 py-2.5 text-text-primary placeholder-text-muted focus:outline-none transition-colors"
                placeholder="Enter task title"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-bg-tertiary border border-bg-tertiary focus:border-accent-cyan rounded-lg px-4 py-2.5 text-text-primary placeholder-text-muted focus:outline-none transition-colors resize-none"
                placeholder="Enter task description"
                rows={4}
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as TaskPriority })}
                className="w-full bg-bg-tertiary border border-bg-tertiary focus:border-accent-cyan rounded-lg px-4 py-2.5 text-text-primary focus:outline-none transition-colors"
              >
                {priorityOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Status (only in edit mode) */}
            {isEditMode && (
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as TaskStatus })}
                  className="w-full bg-bg-tertiary border border-bg-tertiary focus:border-accent-cyan rounded-lg px-4 py-2.5 text-text-primary focus:outline-none transition-colors"
                >
                  {statusOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Assigned Agent */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Assign to Agent
              </label>
              <select
                value={formData.assignedAgentId}
                onChange={(e) => setFormData({ ...formData, assignedAgentId: e.target.value })}
                className="w-full bg-bg-tertiary border border-bg-tertiary focus:border-accent-cyan rounded-lg px-4 py-2.5 text-text-primary focus:outline-none transition-colors"
              >
                <option value="">Unassigned</option>
                {agents.map(agent => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Tags
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="w-full bg-bg-tertiary border border-bg-tertiary focus:border-accent-cyan rounded-lg px-4 py-2.5 text-text-primary placeholder-text-muted focus:outline-none transition-colors"
                placeholder="Enter tags separated by commas"
              />
              <p className="mt-1 text-xs text-text-muted">
                Separate multiple tags with commas
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-3 pt-4">
              {isEditMode ? (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isSubmitting}
                  className="text-accent-red hover:text-accent-red/80 font-medium text-sm transition-colors disabled:opacity-50"
                >
                  Delete Task
                </button>
              ) : (
                <div />
              )}

              <div className="flex gap-3">
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className="px-4 py-2 bg-bg-tertiary hover:bg-bg-tertiary/80 text-text-primary font-medium rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </Dialog.Close>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-accent-cyan hover:bg-accent-cyan/80 text-bg-primary font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default TaskModal;
