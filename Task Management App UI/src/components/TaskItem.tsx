import { Calendar, MoreVertical, Trash2, Edit, User } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Badge } from './ui/badge';
import type { Task, Project, Status } from '../App';

interface TaskItemProps {
  task: Task;
  projects: Project[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onUpdateStatus: (status: Status) => void;
}

const priorityColors = {
  urgent: 'bg-red-100 text-red-700 border-red-200',
  high: 'bg-orange-100 text-orange-700 border-orange-200',
  normal: 'bg-blue-100 text-blue-700 border-blue-200',
  low: 'bg-gray-100 text-gray-700 border-gray-200',
};

export function TaskItem({ task, projects, onEdit, onDelete, onUpdateStatus }: TaskItemProps) {
  const project = projects.find((p) => p.id === task.projectId);
  
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <div className="px-5 py-4 hover:bg-gray-50 transition-colors group">
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        <div className="pt-1">
          <input
            type="checkbox"
            checked={task.status === 'done'}
            onChange={(e) => onUpdateStatus(e.target.checked ? 'done' : 'to-do')}
            className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500 focus:ring-offset-0 cursor-pointer"
          />
        </div>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div className="flex-1">
              <h3
                className={`text-gray-900 mb-1 ${
                  task.status === 'done' ? 'line-through text-gray-400' : ''
                }`}
              >
                {task.title}
              </h3>
              {task.description && (
                <p className="text-gray-600 text-sm line-clamp-2">{task.description}</p>
              )}
            </div>

            {/* Actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="p-1 hover:bg-gray-200 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreVertical className="size-4 text-gray-600" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(task)}>
                  <Edit className="size-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(task.id)}
                  className="text-red-600 focus:text-red-600"
                >
                  <Trash2 className="size-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Metadata */}
          <div className="flex items-center gap-4 flex-wrap">
            {/* Priority */}
            <Badge variant="outline" className={priorityColors[task.priority]}>
              {task.priority}
            </Badge>

            {/* Project */}
            {project && (
              <div className="flex items-center gap-1.5 text-sm text-gray-600">
                <span>{project.icon}</span>
                <span>{project.name}</span>
              </div>
            )}

            {/* Due Date */}
            {task.dueDate && (
              <div
                className={`flex items-center gap-1.5 text-sm ${
                  isOverdue ? 'text-red-600' : 'text-gray-600'
                }`}
              >
                <Calendar className="size-4" />
                <span>{new Date(task.dueDate).toLocaleDateString()}</span>
              </div>
            )}

            {/* Assignee */}
            {task.assignee && (
              <div className="flex items-center gap-1.5 text-sm text-gray-600">
                <User className="size-4" />
                <span>{task.assignee}</span>
              </div>
            )}

            {/* Tags */}
            {task.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="bg-purple-50 text-purple-700">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
