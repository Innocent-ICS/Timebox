import { useState } from 'react';
import { X, Plus, Trash2, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { CalendarEvent } from '../App';

interface EventSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date | null;
  events: CalendarEvent[];
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
}

const EVENT_COLORS = [
  { name: 'Purple', value: '#7B68EE' },
  { name: 'Pink', value: '#E94D76' },
  { name: 'Teal', value: '#00D4AA' },
  { name: 'Orange', value: '#FF6B35' },
  { name: 'Blue', value: '#4A90E2' },
  { name: 'Green', value: '#50C878' },
];

export function EventSidebar({ isOpen, onClose, selectedDate, events, onAddEvent, onDeleteEvent }: EventSidebarProps) {
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    time: '',
    color: EVENT_COLORS[0].value
  });

  const dayEvents = selectedDate
    ? events.filter(event => {
        const eventDate = new Date(event.date);
        eventDate.setHours(0, 0, 0, 0);
        const compareDate = new Date(selectedDate);
        compareDate.setHours(0, 0, 0, 0);
        return eventDate.getTime() === compareDate.getTime();
      })
    : [];

  const handleAddEvent = () => {
    if (!selectedDate || !newEvent.title.trim()) return;

    onAddEvent({
      title: newEvent.title,
      date: selectedDate,
      color: newEvent.color,
      description: newEvent.description,
      time: newEvent.time
    });

    setNewEvent({
      title: '',
      description: '',
      time: '',
      color: EVENT_COLORS[0].value
    });
    setIsAddingEvent(false);
  };

  if (!isOpen) return null;

  const formattedDate = selectedDate?.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/20 z-40"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className="fixed right-0 top-0 h-full w-[400px] bg-white shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-purple-600">
              <Calendar className="h-5 w-5" />
              <span>Event Details</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 hover:bg-gray-100"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-gray-600">{formattedDate}</p>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Existing Events */}
          <div className="space-y-3 mb-6">
            {dayEvents.length === 0 && !isAddingEvent && (
              <p className="text-gray-400 text-center py-8">
                No events scheduled
              </p>
            )}
            
            {dayEvents.map(event => (
              <div
                key={event.id}
                className="group p-4 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: event.color }}
                      />
                      <span className="text-gray-900">{event.title}</span>
                    </div>
                    {event.time && (
                      <p className="text-gray-500 ml-5">{event.time}</p>
                    )}
                    {event.description && (
                      <p className="text-gray-600 mt-2 ml-5">{event.description}</p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDeleteEvent(event.id)}
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Add Event Form */}
          {isAddingEvent ? (
            <div className="space-y-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <Input
                placeholder="Event title"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                className="bg-white"
              />
              
              <Input
                type="time"
                value={newEvent.time}
                onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                className="bg-white"
              />

              <Textarea
                placeholder="Description (optional)"
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                className="bg-white resize-none"
                rows={3}
              />

              <div>
                <label className="text-gray-700 mb-2 block">Color</label>
                <div className="flex gap-2">
                  {EVENT_COLORS.map(color => (
                    <button
                      key={color.value}
                      onClick={() => setNewEvent({ ...newEvent, color: color.value })}
                      className={`w-8 h-8 rounded-full transition-transform ${
                        newEvent.color === color.value ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
                      }`}
                      style={{ backgroundColor: color.value }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleAddEvent}
                  disabled={!newEvent.title.trim()}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  Add Event
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsAddingEvent(false);
                    setNewEvent({
                      title: '',
                      description: '',
                      time: '',
                      color: EVENT_COLORS[0].value
                    });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              onClick={() => setIsAddingEvent(true)}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Event
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
