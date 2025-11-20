'use client';

import { useState, useEffect } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { CalendarView } from '@/components/calendar/CalendarView';
import { CalendarEvent } from '@/types/calendar';
import { useRouter } from 'next/navigation';

export default function CalendarPage() {
    const router = useRouter();
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const fetchTasks = () => {
        fetch('/api/tasks')
            .then(res => res.json())
            .then(tasks => {
                const calendarEvents = tasks
                    .filter((task: any) => task.source === 'CANVAS')
                    .map((task: any) => ({
                        id: task.id,
                        title: task.title,
                        date: task.dueDate ? new Date(task.dueDate) : new Date(),
                        color: getPriorityColor(task.priority),
                        description: task.description,
                        time: task.dueDate ? new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined,
                        source: task.source
                    }));
                setEvents(calendarEvents);
            });
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'HIGH': return '#ef4444'; // red-500
            case 'MEDIUM': return '#f59e0b'; // amber-500
            case 'LOW': return '#10b981'; // emerald-500
            default: return '#6366f1'; // indigo-500
        }
    };

    const handleDateClick = (date: Date) => {
        // Optional: Open modal to create task on this date
        console.log('Date clicked:', date);
    };

    const handleUpdateEvent = async (id: string, updates: Partial<CalendarEvent>) => {
        // Optimistic update
        setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));

        // API update
        if (updates.date) {
            await fetch(`/api/tasks/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ dueDate: updates.date }),
            });
        }
    };

    const handleEventClick = (event: CalendarEvent) => {
        router.push(`/tasks/${event.id}`);
    };

    return (
        <DndProvider backend={HTML5Backend}>
            <div className="h-screen bg-gray-50/50">
                <CalendarView
                    events={events}
                    currentMonth={currentMonth}
                    setCurrentMonth={setCurrentMonth}
                    onDateClick={handleDateClick}
                    onUpdateEvent={handleUpdateEvent}
                    onEventClick={handleEventClick}
                />
            </div>
        </DndProvider>
    );
}
