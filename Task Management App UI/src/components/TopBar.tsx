import { Search, LayoutList, LayoutGrid, Calendar, Bell, User } from 'lucide-react';
import type { ViewType, Project } from '../App';

interface TopBarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  selectedProject: string | null;
  projects: Project[];
}

export function TopBar({ currentView, onViewChange, selectedProject, projects }: TopBarProps) {
  const currentProject = projects.find((p) => p.id === selectedProject);

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      {/* Left: Title and Search */}
      <div className="flex items-center gap-4 flex-1">
        <div>
          <h1 className="text-gray-900">
            {currentProject ? currentProject.name : 'All Tasks'}
          </h1>
        </div>
        
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            className="w-full pl-10 pr-4 py-1.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Right: View Toggle and Actions */}
      <div className="flex items-center gap-3">
        {/* View Toggle */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => onViewChange('list')}
            className={`p-1.5 rounded transition-colors ${
              currentView === 'list'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            title="List View"
          >
            <LayoutList className="size-4" />
          </button>
          <button
            onClick={() => onViewChange('board')}
            className={`p-1.5 rounded transition-colors ${
              currentView === 'board'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            title="Board View"
          >
            <LayoutGrid className="size-4" />
          </button>
          <button
            onClick={() => onViewChange('calendar')}
            className={`p-1.5 rounded transition-colors ${
              currentView === 'calendar'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            title="Calendar View"
          >
            <Calendar className="size-4" />
          </button>
        </div>

        {/* Notifications */}
        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
          <Bell className="size-5 text-gray-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* User Avatar */}
        <button className="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-2 py-1.5 transition-colors">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
            <User className="size-4 text-white" />
          </div>
        </button>
      </div>
    </header>
  );
}
