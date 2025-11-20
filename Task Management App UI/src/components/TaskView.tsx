import { ListView } from './ListView';
import { BoardView } from './BoardView';
import { CalendarView } from './CalendarView';
import type { ViewType, Task, Project } from '../App';

interface TaskViewProps {
  view: ViewType;
  tasks: Task[];
  projects: Project[];
  onAddTask: (task: Task) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

export function TaskView({ view, tasks, projects, onAddTask, onUpdateTask, onDeleteTask }: TaskViewProps) {
  const commonProps = {
    tasks,
    projects,
    onAddTask,
    onUpdateTask,
    onDeleteTask,
  };

  return (
    <div className="h-full">
      {view === 'list' && <ListView {...commonProps} />}
      {view === 'board' && <BoardView {...commonProps} />}
      {view === 'calendar' && <CalendarView {...commonProps} />}
    </div>
  );
}
