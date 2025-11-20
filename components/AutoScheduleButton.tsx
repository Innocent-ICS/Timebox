'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react';

interface AutoScheduleButtonProps {
    onScheduleComplete?: () => void;
}

export function AutoScheduleButton({ onScheduleComplete }: AutoScheduleButtonProps) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleAutoSchedule = async () => {
        setLoading(true);
        setMessage('');

        try {
            const response = await fetch('/api/schedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ workHours: { start: 9, end: 17 } }),
            });

            const data = await response.json();

            if (data.success) {
                setMessage(
                    `✓ Scheduled ${data.stats.totalTasks} tasks (${Math.round(data.stats.totalHours)} hours total)`
                );
                onScheduleComplete?.();

                // Auto-clear message after 5 seconds
                setTimeout(() => setMessage(''), 5000);
            } else {
                setMessage('✗ Failed to generate schedule');
            }
        } catch (error) {
            setMessage('✗ Error scheduling tasks');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center gap-3">
            <Button
                onClick={handleAutoSchedule}
                disabled={loading}
                variant="outline"
                className="flex items-center gap-2"
            >
                {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <CalendarIcon className="h-4 w-4" />
                )}
                {loading ? 'Scheduling...' : 'Auto-Schedule'}
            </Button>
            {message && (
                <span className={`text-sm ${message.startsWith('✓') ? 'text-green-600' : 'text-red-600'}`}>
                    {message}
                </span>
            )}
        </div>
    );
}
