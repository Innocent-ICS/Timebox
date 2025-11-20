'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { RefreshCw } from 'lucide-react';

export function CanvasSyncButton({ collapsed }: { collapsed?: boolean }) {
    const [loading, setLoading] = useState(false);

    const handleSync = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/canvas/sync', { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                alert(`Synced ${data.synced} tasks from Canvas!`);
                // Optionally trigger a refresh of the task list if I had a global context or SWR.
                // For now, user might need to refresh or navigate.
                window.location.reload(); // Simple way to refresh data
            } else {
                alert('Failed to sync: ' + (data.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Sync error:', error);
            alert('Error syncing with Canvas');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            variant="outline"
            className={`${collapsed ? 'w-9 h-9 p-0' : 'w-full'} flex items-center justify-center gap-2 ${!collapsed && 'mt-2'}`}
            onClick={handleSync}
            disabled={loading}
        >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {!collapsed && (loading ? 'Syncing...' : 'Sync Canvas')}
        </Button>
    );
}
