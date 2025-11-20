'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, ListTodo, Calendar, BarChart3 } from 'lucide-react';

export function TopBar() {
    const pathname = usePathname();

    const views = [
        { name: 'Dashboard', href: '/', icon: LayoutDashboard },
        { name: 'Board', href: '/tasks', icon: ListTodo },
        { name: 'Assignments', href: '/assignments', icon: ListTodo },
        { name: 'Calendar', href: '/calendar', icon: Calendar },
        { name: 'Gantt', href: '/gantt', icon: BarChart3 },
    ];

    const isActive = (path: string) => {
        if (path === '/') return pathname === '/';
        return pathname.startsWith(path);
    };

    return (
        <div className="h-14 border-b border-border bg-card px-6 flex items-center justify-between">
            {/* View Switcher Tabs */}
            <nav className="flex items-center gap-1">
                {views.map((view) => {
                    const Icon = view.icon;
                    const active = isActive(view.href);

                    return (
                        <Link
                            key={view.name}
                            href={view.href}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${active
                                ? 'bg-purple-50 text-purple-700 font-medium'
                                : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                                }`}
                        >
                            <Icon className="h-4 w-4" />
                            <span className="text-sm">{view.name}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Right side - could add search, notifications, user menu here */}
            <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">
                    {new Date().toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric'
                    })}
                </span>
            </div>
        </div>
    );
}
