'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, LayoutDashboard, ListTodo, BarChart3, Settings, ChevronLeft, ChevronRight, CheckSquare } from 'lucide-react';
import { TaskDialog } from './TaskDialog';
import { CanvasSyncButton } from './CanvasSyncButton';
import { useState } from 'react';

export function Sidebar() {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    const isActive = (path: string) => pathname === path;

    const navItems = [
        { name: 'Dashboard', href: '/', icon: LayoutDashboard },
        { name: 'Kanban Board', href: '/tasks', icon: ListTodo },
        { name: 'Calendar', href: '/calendar', icon: Calendar },
        { name: 'Gantt Chart', href: '/gantt', icon: BarChart3 },
    ];

    return (
        <aside
            className={`bg-card border-r border-border flex flex-col transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'
                }`}
        >
            {/* Header with Logo */}
            <div className="h-14 border-b border-border flex items-center justify-between px-4">
                {!collapsed && (
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[hsl(var(--brand-gradient-from))] to-[hsl(var(--brand-gradient-to))] flex items-center justify-center shadow-sm">
                            <CheckSquare className="size-5 text-white" />
                        </div>
                        <span className="font-semibold text-foreground">Timebox</span>
                    </div>
                )}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="p-1.5 hover:bg-accent rounded-lg transition-colors"
                    aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    {collapsed ? (
                        <ChevronRight className="size-4 text-muted-foreground" />
                    ) : (
                        <ChevronLeft className="size-4 text-muted-foreground" />
                    )}
                </button>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto p-3">
                <nav className="space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${active
                                        ? 'bg-purple-50 text-purple-700'
                                        : 'hover:bg-accent text-foreground'
                                    }`}
                                title={collapsed ? item.name : ''}
                            >
                                <Icon className="size-5 flex-shrink-0" />
                                {!collapsed && <span>{item.name}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* Actions Section */}
                {!collapsed && (
                    <div className="mt-6 space-y-2">
                        <div className="px-3 mb-2">
                            <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                                Actions
                            </span>
                        </div>
                        <TaskDialog />
                        <CanvasSyncButton />
                    </div>
                )}

                {/* Collapsed Actions */}
                {collapsed && (
                    <div className="mt-6 space-y-2 flex flex-col items-center">
                        <TaskDialog collapsed />
                        <CanvasSyncButton collapsed />
                    </div>
                )}
            </div>

            {/* Footer - Settings */}
            <div className="border-t border-border p-3">
                <Link
                    href="/settings"
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive('/settings')
                            ? 'bg-purple-50 text-purple-700'
                            : 'hover:bg-accent text-foreground'
                        }`}
                    title={collapsed ? 'Settings' : ''}
                >
                    <Settings className="size-5 flex-shrink-0" />
                    {!collapsed && <span>Settings</span>}
                </Link>
            </div>
        </aside>
    );
}
