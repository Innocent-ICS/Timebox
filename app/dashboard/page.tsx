'use client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
    const tasks = await fetch('http://localhost:3000/api/tasks', {
        cache: 'no-store'
    }).then(res => res.json());

    const stats = {
        total: tasks.length,
        completed: tasks.filter((t: any) => t.status === 'DONE').length,
        inProgress: tasks.filter((t: any) => t.status === 'IN_PROGRESS').length,
        blocked: 0
    };

    const statCards = [
        {
            label: 'Total Tasks',
            value: stats.total,
            icon: '📝',
            color: 'from-purple-500 to-pink-500',
            bgColor: 'bg-purple-50',
            textColor: 'text-purple-700'
        },
        {
            label: 'In Progress',
            value: stats.inProgress,
            icon: '🚀',
            color: 'from-blue-500 to-cyan-500',
            bgColor: 'bg-blue-50',
            textColor: 'text-blue-700'
        },
        {
            label: 'Completed',
            value: stats.completed,
            icon: '✅',
            color: 'from-green-500 to-emerald-500',
            bgColor: 'bg-green-50',
            textColor: 'text-green-700'
        },
        {
            label: 'Blocked',
            value: stats.blocked,
            icon: '⚠️',
            color: 'from-orange-500 to-red-500',
            bgColor: 'bg-orange-50',
            textColor: 'text-orange-700'
        }
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
                <p className="text-muted-foreground mt-2">Overview of your tasks and productivity</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => (
                    <Card key={index} className="relative overflow-hidden border-border hover:shadow-lg transition-all rounded-xl">
                        {/* Gradient accent bar */}
                        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.color}`} />

                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {stat.label}
                                </CardTitle>
                                <div className={`text-2xl ${stat.bgColor} p-2 rounded-lg`}>
                                    {stat.icon}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className={`text-4xl font-bold ${stat.textColor}`}>
                                {stat.value}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card className="border-border rounded-xl">
                <CardHeader>
                    <CardTitle className="text-foreground">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Your recent task updates will appear here.</p>
                </CardContent>
            </Card>
        </div>
    );
}
