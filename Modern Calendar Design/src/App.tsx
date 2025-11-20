import { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { CalendarView } from './components/CalendarView';
import { EventSidebar } from './components/EventSidebar';

export interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  color: string;
  description?: string;
  time?: string;
}

export default function App() {
  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: '1',
      title: 'Team Standup',
      date: new Date(2025, 10, 19),
      color: '#7B68EE',
      time: '9:00 AM',
      description: 'Daily sync with the team'
    },
    {
      id: '2',
      title: 'Project Review',
      date: new Date(2025, 10, 21),
      color: '#E94D76',
      time: '2:00 PM',
      description: 'Q4 project review meeting'
    },
    {
      id: '3',
      title: 'Design Workshop',
      date: new Date(2025, 10, 25),
      color: '#00D4AA',
      time: '10:00 AM',
      description: 'Brainstorming session for new features'
    }
  ]);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date(2025, 10, 1));
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const addEvent = (event: Omit<CalendarEvent, 'id'>) => {
    const newEvent = {
      ...event,
      id: Date.now().toString()
    };
    setEvents([...events, newEvent]);
  };

  const updateEvent = (id: string, updates: Partial<CalendarEvent>) => {
    setEvents(events.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setIsSidebarOpen(true);
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="flex h-screen">
          <div className="flex-1 flex flex-col">
            <CalendarView
              events={events}
              currentMonth={currentMonth}
              setCurrentMonth={setCurrentMonth}
              onDateClick={handleDateClick}
              onUpdateEvent={updateEvent}
            />
          </div>
          
          <EventSidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            selectedDate={selectedDate}
            events={events}
            onAddEvent={addEvent}
            onDeleteEvent={deleteEvent}
          />
        </div>
      </div>
    </DndProvider>
  );
}