'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { TaskDialog } from "@/components/TaskDialog";
import { AutoScheduleButton } from "@/components/AutoScheduleButton";
import { DndContext, DragOverlay, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates, SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useRouter } from 'next/navigation';

interface Task {
    id: string;
    title: string;
    description: string;
    status: string;
}

const SortableTask = ({ task }: { task: Task }) => {
    const router = useRouter();
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes}>
            <Card className="bg-card hover:shadow-lg transition-all mb-3 relative rounded-xl border-border">
                <CardContent className="p-4">
                    <div className="flex items-start gap-2">
                        {/* Drag handle */}
                        <div
                            {...listeners}
                            className="cursor-grab active:cursor-grabbing p-1 hover:bg-accent rounded transition-colors"
                            title="Drag to reorder"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="text-muted-foreground"
                            >
                                <circle cx="9" cy="5" r="1" />
                                <circle cx="9" cy="12" r="1" />
                                <circle cx="9" cy="19" r="1" />
                                <circle cx="15" cy="5" r="1" />
                                <circle cx="15" cy="12" r="1" />
                                <circle cx="15" cy="19" r="1" />
                            </svg>
                        </div>
                        {/* Clickable content */}
                        <div
                            onClick={() => router.push(`/tasks/${task.id}`)}
                            className="flex-1 cursor-pointer"
                        >
                            <h3 className="font-semibold">{task.title}</h3>
                            <p className="text-xs text-gray-500 mt-1">{task.description?.substring(0, 50)}...</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

const DroppableColumn = ({ id, title, tasks }: { id: string, title: string, tasks: Task[] }) => {
    const { setNodeRef } = useSortable({ id });

    // Status colors matching reference design
    const getStatusColor = () => {
        if (id === 'TODO') return 'hsl(var(--status-todo))';
        if (id === 'IN_PROGRESS') return 'hsl(var(--status-in-progress))';
        if (id === 'DONE') return 'hsl(var(--status-done))';
        return 'hsl(var(--muted-foreground))';
    };

    return (
        <div ref={setNodeRef} className="bg-muted rounded-xl p-4 w-80 flex-shrink-0 flex flex-col">
            <div className="pb-4 border-b border-border mb-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: getStatusColor() }}
                        />
                        <h2 className="font-semibold text-foreground">{title}</h2>
                        <span className="text-muted-foreground text-sm">{tasks.length}</span>
                    </div>
                </div>
            </div>
            <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                    {tasks.map(task => (
                        <SortableTask key={task.id} task={task} />
                    ))}
                </div>
            </SortableContext>
        </div>
    );
};

export default function TasksPage() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null);

    useEffect(() => {
        fetch('/api/tasks')
            .then(res => res.json())
            .then(data => setTasks(data));
    }, []);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over) return;

        const activeTask = tasks.find(t => t.id === active.id);
        if (!activeTask) return;

        // Find which column we dropped into
        // Simplified: Check if over.id is a status column or a task in a status column
        let newStatus = activeTask.status;

        // Check if dropped on a container
        if (['TODO', 'IN_PROGRESS', 'DONE'].includes(over.id as string)) {
            newStatus = over.id as string;
        } else {
            // Dropped on another task, find that task's status
            const overTask = tasks.find(t => t.id === over.id);
            if (overTask) {
                newStatus = overTask.status;
            }
        }

        if (activeTask.status !== newStatus) {
            const updatedTasks = tasks.map(t =>
                t.id === activeTask.id ? { ...t, status: newStatus } : t
            );
            setTasks(updatedTasks);

            await fetch(`/api/tasks/${activeTask.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });
        }
    };

    const todoTasks = tasks.filter(t => t.status === 'TODO');
    const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS');
    const doneTasks = tasks.filter(t => t.status === 'DONE');

    const statusLabels: { [key: string]: string } = {
        TODO: "To Do",
        IN_PROGRESS: "In Progress",
        DONE: "Done",
    };

    const tasksByStatus: { [key: string]: Task[] } = {
        TODO: todoTasks,
        IN_PROGRESS: inProgressTasks,
        DONE: doneTasks,
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Tasks Board</h1>
                    <p className="text-muted-foreground mt-2">Manage tasks with drag-and-drop</p>
                </div>
                <div className="flex items-center gap-3">
                    <AutoScheduleButton onScheduleComplete={() => window.location.reload()} />
                    <TaskDialog />
                </div>
            </div>
            <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
                <div className="h-full overflow-x-auto pb-6">
                    <div className="flex gap-4 min-w-max h-full">
                        {(['TODO', 'IN_PROGRESS', 'DONE'] as const).map((status) => (
                            <DroppableColumn key={status} id={status} title={statusLabels[status]} tasks={tasksByStatus[status] || []} />
                        ))}
                    </div>
                </div>
            </DndContext>
        </div>
    );
}
