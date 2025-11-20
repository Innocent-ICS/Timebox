import { NextResponse } from 'next/server';
import { scheduleOptimal, getScheduleStats } from '@/lib/scheduler';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const workHours = body.workHours || { start: 9, end: 17 };

        // Generate optimal schedule
        const schedule = await scheduleOptimal(workHours);

        // Get statistics
        const stats = await getScheduleStats(schedule);

        // Update task scheduled times in database
        for (const scheduledTask of schedule) {
            await prisma.task.update({
                where: { id: scheduledTask.taskId },
                data: {
                    // Store schedule as metadata - you might want to add these fields to schema
                    description: `${scheduledTask.title}\n\nScheduled: ${scheduledTask.startTime.toLocaleString()} - ${scheduledTask.endTime.toLocaleString()}`,
                }
            });
        }

        return NextResponse.json({
            success: true,
            schedule,
            stats,
        });
    } catch (error) {
        console.error('Scheduling error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to generate schedule' },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        // Return current schedule if already generated
        const schedule = await scheduleOptimal();
        const stats = await getScheduleStats(schedule);

        return NextResponse.json({ schedule, stats });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to fetch schedule' },
            { status: 500 }
        );
    }
}
