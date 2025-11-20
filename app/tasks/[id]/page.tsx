'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Trash2, Plus, Save, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { CanvasContentViewer } from '@/components/CanvasContentViewer';
import { FilePreview } from '@/components/FilePreview';

interface TaskAttachment {
    id: string;
    fileName: string;
    fileUrl: string;
    fileType: string;
    fileSize?: number;
}

interface Task {
    id: string;
    title: string;
    description: string | null;
    descriptionHtml?: string | null;
    htmlUrl?: string | null;
    dueDate: string | null;
    status: string;
    priority: string;
    source?: string;
    canvasId?: string | null;
    parentId: string | null;
    subtasks: Task[];
    attachments?: TaskAttachment[];
}

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [task, setTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

    useEffect(() => {
        fetchTask();
    }, [id]);

    const fetchTask = async () => {
        try {
            const res = await fetch(`/api/tasks/${id}`);
            if (res.ok) {
                const data = await res.json();
                setTask(data);
            } else {
                // Handle error
            }
        } catch (error) {
            console.error('Error fetching task:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (!task) return;
        setSaving(true);
        try {
            const res = await fetch(`/api/tasks/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: task.title,
                    description: task.description,
                    dueDate: task.dueDate,
                    status: task.status,
                    priority: task.priority,
                }),
            });
            if (res.ok) {
                router.refresh(); // Force re-validation
                alert('Task updated!');
            }
        } catch (error) {
            console.error('Error updating task:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        // Skip browser confirm to avoid event handling issues
        console.log('[Frontend] Attempting to delete task:', id);
        try {
            const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
            console.log('[Frontend] Delete response status:', res.status, res.ok);

            const data = await res.json();
            console.log('[Frontend] Delete response data:', data);

            if (res.ok) {
                console.log('[Frontend] Delete successful, redirecting...');
                // Use Next.js router with replace for clean navigation
                router.replace('/tasks');
                // Also refresh to clear cache
                setTimeout(() => router.refresh(), 100);
            } else {
                console.error('[Frontend] Delete failed:', data);
                alert(`Failed to delete task: ${data.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('[Frontend] Error deleting task:', error);
            alert('Error deleting task');
        }
    };

    const handleAddSubtask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newSubtaskTitle.trim()) return;
        try {
            const res = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: newSubtaskTitle,
                    parentId: id,
                    status: 'TODO',
                }),
            });
            if (res.ok) {
                setNewSubtaskTitle('');
                fetchTask(); // Refresh to show new subtask
            }
        } catch (error) {
            console.error('Error adding subtask:', error);
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;
    if (!task) return <div className="p-8">Task not found</div>;

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header with gradient background */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-6 text-white shadow-lg">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <Link href="/tasks">
                            <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Tasks
                            </Button>
                        </Link>

                        {/* Canvas Badge */}
                        {task.source === 'CANVAS' && (
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg">
                                <span className="text-lg">📚</span>
                                <span className="text-xs font-medium">Canvas Assignment</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {/* View on Canvas Button */}
                        {task.htmlUrl && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-white hover:bg-white/20"
                                asChild
                            >
                                <a href={task.htmlUrl} target="_blank" rel="noopener noreferrer">
                                    View on Canvas
                                    <ExternalLink className="h-4 w-4 ml-2" />
                                </a>
                            </Button>
                        )}

                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleDelete}
                            className="text-white hover:bg-red-500/20 hover:text-white"
                        >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Task
                        </Button>
                    </div>
                </div>
                <h1 className="text-3xl font-bold">{task.title}</h1>
            </div>

            <Button onClick={handleUpdate} disabled={saving}>
                <Save className="mr-2 h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </Button>

            {/* Task Details Card */}
            <Card className="rounded-xl border-border">
                <CardHeader className="pb-6">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${task.status === 'DONE' ? 'bg-green-50 text-green-700' :
                            task.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-700' :
                                'bg-gray-50 text-gray-700'
                            }`}>
                            {task.status.replace('_', ' ')}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${task.priority === 'HIGH' ? 'bg-red-50 text-red-700' :
                            task.priority === 'MEDIUM' ? 'bg-orange-50 text-orange-700' :
                                'bg-gray-50 text-gray-700'
                            }`}>
                            {task.priority}
                        </span>
                        {task.dueDate && (
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700">
                                Due: {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Status</label>
                            <select
                                className="w-full mt-1 border rounded p-2 bg-background"
                                value={task.status}
                                onChange={(e) => setTask({ ...task, status: e.target.value })}
                            >
                                <option value="TODO">To Do</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="DONE">Done</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Priority</label>
                            <select
                                className="w-full mt-1 border rounded p-2 bg-background"
                                value={task.priority}
                                onChange={(e) => setTask({ ...task, priority: e.target.value })}
                            >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Due Date</label>
                            <Input
                                type="datetime-local"
                                value={task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : ''}
                                onChange={(e) => setTask({ ...task, dueDate: e.target.value ? new Date(e.target.value).toISOString() : null })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-500">Description</label>
                        <Textarea
                            className="mt-1 min-h-[200px]"
                            value={task.description || ''}
                            onChange={(e) => setTask({ ...task, description: e.target.value })}
                            placeholder="Add a description..."
                        />
                    </div>
                </CardContent>
            </Card >

            {/* Rich HTML Description */}
            {
                task.descriptionHtml && (
                    <Card className="rounded-xl border-border">
                        <CardHeader>
                            <CardTitle>Assignment Details</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CanvasContentViewer
                                htmlContent={task.descriptionHtml}
                                plainText={task.description}
                            />
                        </CardContent>
                    </Card>
                )
            }

            {/* File Attachments */}
            {
                task.attachments && task.attachments.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Attachments ({task.attachments.length})</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {task.attachments.map((attachment) => (
                                <FilePreview
                                    key={attachment.id}
                                    fileName={attachment.fileName}
                                    fileUrl={attachment.fileUrl}
                                    fileType={attachment.fileType}
                                    fileSize={attachment.fileSize}
                                />
                            ))}
                        </CardContent>
                    </Card>
                )
            }

            <div className="space-y-4">
                <h3 className="text-xl font-semibold">Subtasks</h3>
                <form onSubmit={handleAddSubtask} className="flex gap-2">
                    <Input
                        placeholder="Add a subtask..."
                        value={newSubtaskTitle}
                        onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    />
                    <Button type="submit" size="icon">
                        <Plus className="h-4 w-4" />
                    </Button>
                </form>
                <div className="space-y-2">
                    {task.subtasks.map(subtask => (
                        <Link key={subtask.id} href={`/tasks/${subtask.id}`}>
                            <Card className="hover:bg-gray-50 transition-colors cursor-pointer">
                                <CardContent className="p-4 flex items-center justify-between">
                                    <span className={subtask.status === 'DONE' ? 'line-through text-gray-500' : ''}>
                                        {subtask.title}
                                    </span>
                                    <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                                        {subtask.status}
                                    </span>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </div>
        </div >
    );
}
