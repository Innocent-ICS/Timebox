import { prisma } from './prisma';

interface Task {
    id: string;
    title: string;
    estimatedTime: number | null;
    dueDate: Date | null;
    priority: string;
    status: string;
    parentId: string | null;
}

interface ScheduledTask {
    taskId: string;
    title: string;
    startTime: Date;
    endTime: Date;
    priority: string;
}

interface WorkHours {
    start: number;
    end: number;
}

interface DependencyNode {
    task: Task;
    dependencies: string[];
    dependents: string[];
    earliestStart: Date;
    earliestFinish: Date;
    latestStart: Date;
    latestFinish: Date;
    slack: number;
}

function buildDependencyGraph(tasks: Task[]): Map<string, DependencyNode> {
    const graph = new Map<string, DependencyNode>();

    tasks.forEach(task => {
        graph.set(task.id, {
            task,
            dependencies: [],
            dependents: [],
            earliestStart: new Date(),
            earliestFinish: new Date(),
            latestStart: new Date(),
            latestFinish: new Date(),
            slack: 0,
        });
    });

    tasks.forEach(task => {
        if (task.parentId) {
            const node = graph.get(task.id);
            const parentNode = graph.get(task.parentId);
            if (node && parentNode) {
                node.dependencies.push(task.parentId);
                parentNode.dependents.push(task.id);
            }
        }
    });

    return graph;
}

function topologicalSort(graph: Map<string, DependencyNode>): string[] {
    const sorted: string[] = [];
    const visited = new Set<string>();
    const visiting = new Set<string>();

    function visit(nodeId: string): boolean {
        if (visited.has(nodeId)) return true;
        if (visiting.has(nodeId)) return false;

        visiting.add(nodeId);
        const node = graph.get(nodeId);
        if (!node) return false;

        for (const depId of node.dependencies) {
            if (!visit(depId)) return false;
        }

        visiting.delete(nodeId);
        visited.add(nodeId);
        sorted.push(nodeId);
        return true;
    }

    for (const nodeId of graph.keys()) {
        if (!visited.has(nodeId)) {
            if (!visit(nodeId)) {
                throw new Error('Circular dependency detected');
            }
        }
    }

    return sorted;
}

function calculateEarliestTimes(graph: Map<string, DependencyNode>, sorted: string[], now: Date) {
    sorted.forEach(nodeId => {
        const node = graph.get(nodeId);
        if (!node) return;

        let earliestStart = now;
        if (node.dependencies.length > 0) {
            const dependencyFinishes = node.dependencies
                .map(depId => graph.get(depId)?.earliestFinish)
                .filter(Boolean) as Date[];

            if (dependencyFinishes.length > 0) {
                earliestStart = new Date(Math.max(...dependencyFinishes.map(d => d.getTime())));
            }
        }

        node.earliestStart = earliestStart;
        const duration = (node.task.estimatedTime || 60) * 60 * 1000;
        node.earliestFinish = new Date(earliestStart.getTime() + duration);
    });
}

function calculateLatestTimes(graph: Map<string, DependencyNode>, sorted: string[]) {
    for (let i = sorted.length - 1; i >= 0; i--) {
        const nodeId = sorted[i];
        const node = graph.get(nodeId);
        if (!node) continue;

        let latestFinish: Date;

        if (node.task.dueDate) {
            latestFinish = node.task.dueDate;
        } else if (node.dependents.length > 0) {
            const dependentStarts = node.dependents
                .map(depId => graph.get(depId)?.latestStart)
                .filter(Boolean) as Date[];

            if (dependentStarts.length > 0) {
                latestFinish = new Date(Math.min(...dependentStarts.map(d => d.getTime())));
            } else {
                latestFinish = new Date(node.earliestFinish.getTime() + 30 * 24 * 60 * 60 * 1000);
            }
        } else {
            latestFinish = new Date(node.earliestFinish.getTime() + 30 * 24 * 60 * 60 * 1000);
        }

        node.latestFinish = latestFinish;
        const duration = (node.task.estimatedTime || 60) * 60 * 1000;
        node.latestStart = new Date(latestFinish.getTime() - duration);
        node.slack = (node.latestFinish.getTime() - node.earliestFinish.getTime()) / (60 * 1000);
    }
}

function getPriorityScore(node: DependencyNode): number {
    const { task, slack } = node;

    if (slack < 0) return 1000000 - slack;
    if (task.priority === 'HIGH') return 10000 - slack;
    if (task.priority === 'MEDIUM') return 1000 - slack;
    return 100 - slack;
}

function findNextAvailableSlot(
    currentTime: Date,
    durationMinutes: number,
    workHours: WorkHours
): { start: Date; end: Date } {
    let slotStart = new Date(currentTime);

    while (true) {
        const hour = slotStart.getHours();
        const dayOfWeek = slotStart.getDay();

        if (dayOfWeek === 0 || dayOfWeek === 6) {
            slotStart = new Date(slotStart);
            slotStart.setDate(slotStart.getDate() + 1);
            slotStart.setHours(workHours.start, 0, 0, 0);
            continue;
        }

        if (hour < workHours.start) {
            slotStart.setHours(workHours.start, 0, 0, 0);
            break;
        }

        if (hour >= workHours.end) {
            slotStart.setDate(slotStart.getDate() + 1);
            slotStart.setHours(workHours.start, 0, 0, 0);
            continue;
        }

        break;
    }

    const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60 * 1000);

    if (slotEnd.getHours() > workHours.end ||
        (slotEnd.getHours() === workHours.end && slotEnd.getMinutes() > 0)) {
        slotStart.setDate(slotStart.getDate() + 1);
        slotStart.setHours(workHours.start, 0, 0, 0);
        return findNextAvailableSlot(slotStart, durationMinutes, workHours);
    }

    return { start: slotStart, end: slotEnd };
}

export async function scheduleOptimal(
    workHours: WorkHours = { start: 9, end: 17 }
): Promise<ScheduledTask[]> {
    const tasks = await prisma.task.findMany({
        where: { status: { in: ['TODO', 'IN_PROGRESS'] } },
        select: {
            id: true,
            title: true,
            estimatedTime: true,
            dueDate: true,
            priority: true,
            status: true,
            parentId: true,
        }
    });

    if (tasks.length === 0) return [];

    const graph = buildDependencyGraph(tasks);
    const sorted = topologicalSort(graph);

    calculateEarliestTimes(graph, sorted, new Date());
    calculateLatestTimes(graph, sorted);

    const prioritized = sorted
        .map(id => graph.get(id))
        .filter(Boolean) as DependencyNode[];

    prioritized.sort((a, b) => getPriorityScore(b) - getPriorityScore(a));

    const schedule: ScheduledTask[] = [];
    let currentTime = new Date();

    for (const node of prioritized) {
        const duration = node.task.estimatedTime || 60;
        const slot = findNextAvailableSlot(currentTime, duration, workHours);

        schedule.push({
            taskId: node.task.id,
            title: node.task.title,
            startTime: slot.start,
            endTime: slot.end,
            priority: node.task.priority,
        });

        currentTime = slot.end;
    }

    return schedule;
}

export async function getScheduleStats(schedule: ScheduledTask[]) {
    const now = new Date();

    return {
        totalTasks: schedule.length,
        totalHours: schedule.reduce((sum, task) => {
            const duration = (task.endTime.getTime() - task.startTime.getTime()) / (60 * 60 * 1000);
            return sum + duration;
        }, 0),
        completionDate: schedule.length > 0 ? schedule[schedule.length - 1].endTime : now,
        highPriorityFirst: schedule.filter(t => t.priority === 'HIGH').length,
    };
}
