import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { TaskView } from './components/TaskView';

export type ViewType = 'list' | 'board' | 'calendar';

export type Priority = 'urgent' | 'high' | 'normal' | 'low';
export type Status = 'to-do' | 'in-progress' | 'review' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  dueDate?: string;
  assignee?: string;
  projectId: string;
  tags: string[];
}

export interface Project {
  id: string;
  name: string;
  color: string;
  icon: string;
}

const initialProjects: Project[] = [
  { id: '1', name: 'Marketing Campaign', color: '#7c3aed', icon: '📢' },
  { id: '2', name: 'Product Development', color: '#2563eb', icon: '🚀' },
  { id: '3', name: 'Customer Support', color: '#059669', icon: '💬' },
  { id: '4', name: 'Design System', color: '#dc2626', icon: '🎨' },
];

const initialTasks: Task[] = [
  {
    id: '1',
    title: 'Design new landing page',
    description: 'Create mockups for the new product landing page',
    status: 'in-progress',
    priority: 'high',
    dueDate: '2025-11-25',
    assignee: 'Sarah Chen',
    projectId: '1',
    tags: ['design', 'website'],
  },
  {
    id: '2',
    title: 'Update API documentation',
    description: 'Add examples and update endpoint descriptions',
    status: 'to-do',
    priority: 'normal',
    dueDate: '2025-11-28',
    assignee: 'Mike Johnson',
    projectId: '2',
    tags: ['docs', 'backend'],
  },
  {
    id: '3',
    title: 'Fix bug in checkout flow',
    description: 'Users reporting issues with payment processing',
    status: 'in-progress',
    priority: 'urgent',
    dueDate: '2025-11-20',
    assignee: 'Alex Rivera',
    projectId: '2',
    tags: ['bug', 'urgent'],
  },
  {
    id: '4',
    title: 'Respond to customer feedback',
    description: 'Review and respond to recent support tickets',
    status: 'review',
    priority: 'normal',
    dueDate: '2025-11-22',
    assignee: 'Emma Davis',
    projectId: '3',
    tags: ['support'],
  },
  {
    id: '5',
    title: 'Create color palette guidelines',
    description: 'Document primary, secondary, and accent colors',
    status: 'done',
    priority: 'low',
    projectId: '4',
    tags: ['design-system'],
  },
  {
    id: '6',
    title: 'Q4 Marketing Strategy',
    description: 'Plan campaigns and content calendar for Q4',
    status: 'to-do',
    priority: 'high',
    dueDate: '2025-11-30',
    assignee: 'Sarah Chen',
    projectId: '1',
    tags: ['planning', 'strategy'],
  },
];

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('list');
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [projects] = useState<Project[]>(initialProjects);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const filteredTasks = selectedProject
    ? tasks.filter((task) => task.projectId === selectedProject)
    : tasks;

  const addTask = (task: Task) => {
    setTasks([...tasks, task]);
  };

  const updateTask = (updatedTask: Task) => {
    setTasks(tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
  };

  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter((task) => task.id !== taskId));
  };

  return (
    <div className="flex h-screen bg-[#f9fafb] overflow-hidden">
      <Sidebar
        projects={projects}
        selectedProject={selectedProject}
        onSelectProject={setSelectedProject}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar
          currentView={currentView}
          onViewChange={setCurrentView}
          selectedProject={selectedProject}
          projects={projects}
        />
        
        <main className="flex-1 overflow-auto">
          <TaskView
            view={currentView}
            tasks={filteredTasks}
            projects={projects}
            onAddTask={addTask}
            onUpdateTask={updateTask}
            onDeleteTask={deleteTask}
          />
        </main>
      </div>
    </div>
  );
}
