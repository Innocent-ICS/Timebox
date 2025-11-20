import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useDrop } from 'react-dnd';
import { Button } from './ui/button';
import { CalendarEvent } from '../App';
import { DraggableEvent } from './DraggableEvent';

interface CalendarViewProps {
  events: CalendarEvent[];
  currentMonth: Date;
  setCurrentMonth: (date: Date) => void;
  onDateClick: (date: Date) => void;
  onUpdateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
}

export function CalendarView({ events, currentMonth, setCurrentMonth, onDateClick, onUpdateEvent }: CalendarViewProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days in the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };

  const days = getDaysInMonth(currentMonth);
  const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  const getEventsForDay = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      eventDate.setHours(0, 0, 0, 0);
      return eventDate.getTime() === date.getTime();
    });
  };

  const isToday = (date: Date) => {
    return date.getTime() === today.getTime();
  };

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

    return (
      <div
        ref={drop}
        onClick={() => day && onDateClick(day)}
        className={`border-r border-b border-gray-100 p-3 min-h-[120px] ${
          day ? 'cursor-pointer hover:bg-gray-50 transition-colors' : ''
        } ${index % 7 === 6 ? 'border-r-0' : ''} ${
          isOver ? 'bg-purple-50 ring-2 ring-purple-300 ring-inset' : ''
        }`}
      >
        {day && (
          <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full ${
                  isToday(day)
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                    : 'text-gray-700'
                }`}
              >
                {day.getDate()}
              </span>
            </div>
            
            <div className="flex-1 space-y-1 overflow-hidden">
              {getEventsForDay(day).map(event => (
                <DraggableEvent key={event.id} event={event} />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <h1 className="text-gray-900">{monthName}</h1>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="icon"
              onClick={previousMonth}
              className="h-9 w-9 border-gray-200 hover:bg-gray-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="icon"
              onClick={nextMonth}
              className="h-9 w-9 border-gray-200 hover:bg-gray-100"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Button 
            variant="outline"
            onClick={goToToday}
            className="border-gray-200 hover:bg-gray-100"
          >
            Today
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Day Headers */}
        <div className="grid grid-cols-7 border-b border-gray-200">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-4 text-center text-gray-500">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 h-full">
          {days.map((day, index) => (
            <CalendarDay key={index} day={day} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}