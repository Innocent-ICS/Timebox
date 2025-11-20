import { useState } from 'react';
import { Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { TaskItem } from './TaskItem';
import { TaskDialog } from './TaskDialog';
import type { Task, Project, Status } from '../App';

interface ListViewProps {
  tasks: Task[];
  projects: Project[];
  onAddTask: (task: Task) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

const statusGroups: { status: Status; label: string; color: string }[] = [
  { status: 'to-do', label: 'To Do', color: '#6b7280' },
  { status: 'in-progress', label: 'In Progress', color: '#2563eb' },
  { status: 'review', label: 'In Review', color: '#f59e0b' },
  { status: 'done', label: 'Done', color: '#059669' },
];

export function ListView({ tasks, projects, onAddTask, onUpdateTask, onDeleteTask }: ListViewProps) {
  const [collapsedGroups, setCollapsedGroups] = useState<Set<Status>>(new Set());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);

  const toggleGroup = (status: Status) => {
    const newCollapsed = new Set(collapsedGroups);
    if (newCollapsed.has(status)) {
      newCollapsed.delete(status);
    } else {
      newCollapsed.add(status);
    }
    setCollapsedGroups(newCollapsed);
  };

  const handleAddTask = () => {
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
      onAddTask(task);
    }
    setDialogOpen(false);
    setEditingTask(undefined);
  };

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-gray-600">
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            </p>
          </div>
          <button
            onClick={handleAddTask}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Plus className="size-4" />
            New Task
          </button>
        </div>

        {/* Task Groups */}
        <div className="space-y-6">
          {statusGroups.map(({ status, label, color }) => {
            const groupTasks = tasks.filter((task) => task.status === status);
            const isCollapsed = collapsedGroups.has(status);

            return (
              <div key={status} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {/* Group Header */}
                <button
                  onClick={() => toggleGroup(status)}
                  className="w-full flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {isCollapsed ? (
                      <ChevronRight className="size-4 text-gray-400" />
                    ) : (
                      <ChevronDown className="size-4 text-gray-400" />
                    )}
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-gray-900">{label}</span>
                      <span className="text-gray-500">
                        {groupTasks.length}
                      </span>
                    </div>
                  </div>
                </button>

                {/* Task List */}
                {!isCollapsed && (
                  <div className="divide-y divide-gray-100">
                    {groupTasks.length === 0 ? (
                      <div className="px-5 py-8 text-center text-gray-400">
                        No tasks in this status
                      </div>
                    ) : (
                      groupTasks.map((task) => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          projects={projects}
                          onEdit={handleEditTask}
                          onDelete={onDeleteTask}
                          onUpdateStatus={(newStatus) =>
                            onUpdateTask({ ...task, status: newStatus })
                          }
                        />
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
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
