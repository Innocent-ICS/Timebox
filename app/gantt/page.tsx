'use client';
import { Gantt, Task, ViewMode } from 'gantt-task-react';
import "gantt-task-react/dist/index.css";
import { useState, useEffect } from 'react';

import { useRouter } from 'next/navigation';

export default function GanttPage() {
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);

    useEffect(() => {
        fetch('/api/tasks')
            .then(res => res.json())
            .then(data => {
                const ganttTasks = data.map((t: any) => ({
                    start: t.dueDate ? new Date(t.dueDate) : new Date(),
                    end: t.dueDate ? new Date(t.dueDate) : new Date(),
                    name: t.title,
                    id: t.id,
                    type: 'task',
                    progress: t.status === 'DONE' ? 100 : 0,
                    isDisabled: false,
                    styles: { progressColor: '#ffbb54', progressSelectedColor: '#ff9e0d' },
                }));
                setTasks(ganttTasks);
            });
    }, []);

    const handleTaskChange = async (task: Task) => {
        const updatedTasks = tasks.map(t => t.id === task.id ? task : t);
        setTasks(updatedTasks);

        await fetch(`/api/tasks/${task.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                dueDate: task.start,
                // Update status if progress is 100?
                status: task.progress === 100 ? 'DONE' : 'IN_PROGRESS'
            }),
        });
    };

    const handleProgressChange = async (task: Task) => {
        const updatedTasks = tasks.map(t => t.id === task.id ? task : t);
        setTasks(updatedTasks);

        await fetch(`/api/tasks/${task.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                status: task.progress === 100 ? 'DONE' : 'IN_PROGRESS'
            }),
        });
    }

    const handleSelect = (task: Task, isSelected: boolean) => {
        if (isSelected) {
            router.push(`/tasks/${task.id}`);
        }
    };

    return (
        <div className="h-screen">
            <h1 className="text-3xl font-bold mb-6">Gantt Chart</h1>
            {tasks.length > 0 ? (
                <Gantt
                    tasks={tasks}
                    viewMode={ViewMode.Day}
                    onDateChange={handleTaskChange}
                    onProgressChange={handleProgressChange}
                    onSelect={handleSelect}
                    listCellWidth="155px"
                    columnWidth={60}
                />
            ) : (
                <p>No tasks found</p>
            )}
        </div>
    );
}
