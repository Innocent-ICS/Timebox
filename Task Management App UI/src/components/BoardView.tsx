import { useState } from 'react';
import { Plus } from 'lucide-react';
import { BoardCard } from './BoardCard';
import { TaskDialog } from './TaskDialog';
import type { Task, Project, Status } from '../App';

interface BoardViewProps {
  tasks: Task[];
  projects: Project[];
  onAddTask: (task: Task) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

const columns: { status: Status; label: string; color: string }[] = [
  { status: 'to-do', label: 'To Do', color: '#6b7280' },
  { status: 'in-progress', label: 'In Progress', color: '#2563eb' },
  { status: 'review', label: 'In Review', color: '#f59e0b' },
  { status: 'done', label: 'Done', color: '#059669' },
];

export function BoardView({ tasks, projects, onAddTask, onUpdateTask, onDeleteTask }: BoardViewProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [selectedStatus, setSelectedStatus] = useState<Status>('to-do');

  const handleAddTask = (status: Status) => {
    setSelectedStatus(status);
    setEditingTask(undefined);
    setDialogOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const handleSaveTask = (task: Task) => {
    if (editingTask) {
      onUpdateTask(task);
    } else {
      onAddTask({ ...task, status: selectedStatus });
    }
    setDialogOpen(false);
    setEditingTask(undefined);
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, status: Status) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find((t) => t.id === taskId);
    if (task && task.status !== status) {
      onUpdateTask({ ...task, status });
    }
  };

  return (
    <div className="h-full overflow-x-auto p-6">
      <div className="flex gap-4 h-full min-w-max">
        {columns.map(({ status, label, color }) => {
          const columnTasks = tasks.filter((task) => task.status === status);

          return (
            <div
              key={status}
              className="flex-shrink-0 w-80 bg-gray-50 rounded-xl flex flex-col"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, status)}
            >
              {/* Column Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <h2 className="text-gray-900">{label}</h2>
                    <span className="text-gray-500">{columnTasks.length}</span>
                  </div>
                  <button
                    onClick={() => handleAddTask(status)}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                  >
                    <Plus className="size-4 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Cards */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {columnTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                  >
                    <BoardCard
                      task={task}
                      projects={projects}
                      onEdit={handleEditTask}
                      onDelete={onDeleteTask}
                    />
                  </div>
                ))}
                {columnTasks.length === 0 && (
                  <div className="text-center py-8 text-gray-400 text-sm">
                    Drop tasks here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <TaskDialog
        open={dialogOpen}
        task={editingTask}
        projects={projects}
        onClose={() => {
          setDialogOpen(false);
          setEditingTask(undefined);
        }}
        onSave={handleSaveTask}
      />
    </div>
  );
}
