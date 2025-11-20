import { Home, CheckSquare, Calendar, Settings, ChevronLeft, ChevronRight, Plus, Inbox } from 'lucide-react';
import type { Project } from '../App';

interface SidebarProps {
  projects: Project[];
  selectedProject: string | null;
  onSelectProject: (projectId: string | null) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({
  projects,
  selectedProject,
  onSelectProject,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  return (
    <aside
      className={`bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Header */}
      <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <CheckSquare className="size-5 text-white" />
            </div>
            <span className="font-semibold">TaskFlow</span>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="size-4 text-gray-600" />
          ) : (
            <ChevronLeft className="size-4 text-gray-600" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto p-3">
        <nav className="space-y-1">
          <button
            onClick={() => onSelectProject(null)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
              selectedProject === null
                ? 'bg-purple-50 text-purple-700'
                : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            <Home className="size-5 flex-shrink-0" />
            {!collapsed && <span>Home</span>}
          </button>

          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 transition-colors">
            <Inbox className="size-5 flex-shrink-0" />
            {!collapsed && <span>Inbox</span>}
          </button>

          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 transition-colors">
            <Calendar className="size-5 flex-shrink-0" />
            {!collapsed && <span>Calendar</span>}
          </button>
        </nav>

        {/* Projects Section */}
        {!collapsed && (
          <div className="mt-6">
            <div className="flex items-center justify-between px-3 mb-2">
              <span className="text-xs text-gray-500 uppercase tracking-wider">Projects</span>
              <button className="p-1 hover:bg-gray-100 rounded">
                <Plus className="size-4 text-gray-500" />
              </button>
            </div>

            <div className="space-y-1">
              {projects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => onSelectProject(project.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    selectedProject === project.id
                      ? 'bg-purple-50 text-purple-700'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <span className="text-lg">{project.icon}</span>
                  <span className="truncate">{project.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 p-3">
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 transition-colors">
          <Settings className="size-5 flex-shrink-0" />
          {!collapsed && <span>Settings</span>}
        </button>
      </div>
    </aside>
  );
}
