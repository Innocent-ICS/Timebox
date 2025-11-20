import { useDrag } from 'react-dnd';
import { CalendarEvent } from '../App';

interface DraggableEventProps {
  event: CalendarEvent;
}

export function DraggableEvent({ event }: DraggableEventProps) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'EVENT',
    item: { id: event.id, event },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      className={`px-2 py-1 rounded text-white text-xs truncate cursor-move transition-opacity ${
        isDragging ? 'opacity-50' : 'opacity-100'
      }`}
      style={{ backgroundColor: event.color }}
    >
      {event.title}
    </div>
  );
}
