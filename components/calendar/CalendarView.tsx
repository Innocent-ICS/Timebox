'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useDrop } from 'react-dnd';
import { Button } from '@/components/ui/button';
import { CalendarEvent } from '@/types/calendar';
import { DraggableEvent } from './DraggableEvent';


interface CalendarViewProps {
    events: CalendarEvent[];
    currentMonth: Date;
    setCurrentMonth: (date: Date) => void;
    onDateClick: (date: Date) => void;
    onUpdateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
    onEventClick: (event: CalendarEvent) => void;
}

export function CalendarView({
    events,
    currentMonth,
    setCurrentMonth,
    onDateClick,
    onUpdateEvent,
    onEventClick
}: CalendarViewProps) {
    const [view, setView] = useState<'month' | 'week' | 'day'>('month');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Helper to get start of week
    const getStartOfWeek = (date: Date) => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day;
        return new Date(d.setDate(diff));
    };

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        const days = [];

        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push(null);
        }

        for (let i = 1; i <= daysInMonth; i++) {
            days.push(new Date(year, month, i));
        }

        return days;
    };

    const days = getDaysInMonth(currentMonth);
    const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const previous = () => {
        if (view === 'month') {
            setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
        } else if (view === 'week') {
            const newDate = new Date(currentMonth);
            newDate.setDate(newDate.getDate() - 7);
            setCurrentMonth(newDate);
        } else {
            const newDate = new Date(currentMonth);
            newDate.setDate(newDate.getDate() - 1);
            setCurrentMonth(newDate);
        }
    };

    const next = () => {
        if (view === 'month') {
            setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
        } else if (view === 'week') {
            const newDate = new Date(currentMonth);
            newDate.setDate(newDate.getDate() + 7);
            setCurrentMonth(newDate);
        } else {
            const newDate = new Date(currentMonth);
            newDate.setDate(newDate.getDate() + 1);
            setCurrentMonth(newDate);
        }
    };

    const goToToday = () => {
        setCurrentMonth(new Date());
    };

    const getEventsForDay = (date: Date) => {
        return events.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate.getDate() === date.getDate() &&
                eventDate.getMonth() === date.getMonth() &&
                eventDate.getFullYear() === date.getFullYear();
        });
    };

    const isToday = (date: Date) => {
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    };

    // Month View Component
    const MonthView = () => {
        const CalendarDay = ({ day, index }: { day: Date | null; index: number }) => {
            const [{ isOver }, drop] = useDrop(() => ({
                accept: 'EVENT',
                drop: (item: { id: string; event: CalendarEvent }) => {
                    if (day) {
                        onUpdateEvent(item.id, { date: day });
                    }
                },
                collect: (monitor) => ({
                    isOver: monitor.isOver(),
                }),
            }));

            const dayEvents = day ? getEventsForDay(day) : [];
            const MAX_VISIBLE_EVENTS = 3;
            const visibleEvents = dayEvents.slice(0, MAX_VISIBLE_EVENTS);
            const overflowCount = dayEvents.length - MAX_VISIBLE_EVENTS;

            return (
                <div
                    ref={drop as any}
                    onClick={() => day && onDateClick(day)}
                    className={`border-r border-b border-gray-100 p-2 min-h-[120px] ${day ? 'cursor-pointer hover:bg-gray-50 transition-colors' : ''
                        } ${index % 7 === 6 ? 'border-r-0' : ''} ${isOver ? 'bg-purple-50 ring-2 ring-purple-300 ring-inset' : ''
                        }`}
                >
                    {day && (
                        <div className="h-full flex flex-col">
                            <div className="flex items-center justify-between mb-1">
                                <span
                                    className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${isToday(day)
                                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                                        : 'text-gray-700'
                                        }`}
                                >
                                    {day.getDate()}
                                </span>
                            </div>

                            <div className="flex-1 space-y-1 overflow-hidden">
                                {visibleEvents.map(event => (
                                    <div key={event.id} onClick={(e) => {
                                        e.stopPropagation();
                                        onEventClick(event);
                                    }}>
                                        <DraggableEvent event={event} />
                                    </div>
                                ))}
                                {overflowCount > 0 && (
                                    <div className="text-xs text-gray-500 font-medium pl-1 hover:text-purple-600"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDateClick(day); // Or open a modal
                                        }}>
                                        +{overflowCount} more
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            );
        };

        return (
            <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50/50">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="p-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            {day}
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-7 flex-1 auto-rows-fr">
                    {days.map((day, index) => (
                        <CalendarDay key={index} day={day} index={index} />
                    ))}
                </div>
            </div>
        );
    };

    // Week View Component
    const WeekView = () => {
        const startOfWeek = getStartOfWeek(currentMonth);
        const weekDays = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(startOfWeek);
            d.setDate(d.getDate() + i);
            return d;
        });

        return (
            <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50/50">
                    {weekDays.map((day, i) => (
                        <div key={i} className={`p-3 text-center border-r border-gray-100 last:border-r-0 ${isToday(day) ? 'bg-purple-50/50' : ''}`}>
                            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {day.toLocaleDateString('en-US', { weekday: 'short' })}
                            </div>
                            <div className={`mt-1 text-sm font-semibold ${isToday(day) ? 'text-purple-600' : 'text-gray-900'}`}>
                                {day.getDate()}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="flex-1 overflow-y-auto">
                    <div className="grid grid-cols-7 min-h-[500px]">
                        {weekDays.map((day, i) => (
                            <div key={i} className="border-r border-gray-100 last:border-r-0 p-2 space-y-2 min-h-[100px]">
                                {getEventsForDay(day).map(event => (
                                    <div key={event.id} onClick={() => onEventClick(event)}>
                                        <DraggableEvent event={event} />
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    // Day View Component
    const DayView = () => {
        const dayEvents = getEventsForDay(currentMonth);

        return (
            <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                <div className="p-4 border-b border-gray-200 bg-gray-50/50 text-center">
                    <h2 className="text-lg font-semibold text-gray-900">
                        {currentMonth.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </h2>
                </div>
                <div className="flex-1 p-4 overflow-y-auto">
                    <div className="space-y-2">
                        {dayEvents.length > 0 ? (
                            dayEvents.map(event => (
                                <div key={event.id} onClick={() => onEventClick(event)} className="p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: event.color }} />
                                    <div>
                                        <div className="font-medium text-gray-900">{event.title}</div>
                                        {event.time && <div className="text-sm text-gray-500">{event.time}</div>}
                                        {event.description && <div className="text-sm text-gray-400 mt-1">{event.description}</div>}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center text-gray-500 py-10">No events for this day</div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full p-6 gap-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <h1 className="text-3xl font-bold text-gray-900">
                        {view === 'day'
                            ? currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) // Keep month/year context
                            : monthName}
                    </h1>
                    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                        <Button
                            variant={view === 'month' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setView('month')}
                            className="text-xs"
                        >
                            Month
                        </Button>
                        <Button
                            variant={view === 'week' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setView('week')}
                            className="text-xs"
                        >
                            Week
                        </Button>
                        <Button
                            variant={view === 'day' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setView('day')}
                            className="text-xs"
                        >
                            Day
                        </Button>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={previous}
                            className="h-8 w-8 border-gray-200 hover:bg-gray-100"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={next}
                            className="h-8 w-8 border-gray-200 hover:bg-gray-100"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                    <Button
                        variant="outline"
                        onClick={goToToday}
                        className="h-8 border-gray-200 hover:bg-gray-100 text-sm"
                    >
                        Today
                    </Button>
                </div>
            </div>

            {/* View Content */}
            {view === 'month' && <MonthView />}
            {view === 'week' && <WeekView />}
            {view === 'day' && <DayView />}
        </div>
    );
}
