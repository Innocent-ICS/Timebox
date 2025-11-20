import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    console.log(`[API GET] Fetching task with ID: ${id}`);

    try {
        console.log('[API GET] Querying database...');
        const task = await prisma.task.findUnique({
            where: { id },
            include: {
                subtasks: true,
                parent: true,
                attachments: true,
            },
        });

        console.log(`[API GET] Query complete. Task found: ${!!task}`);

        if (!task) {
            console.log('[API GET] Task not found in database');
            return NextResponse.json({ error: 'Task not found' }, { status: 404 });
        }

        console.log('[API GET] Task details:', {
            id: task.id,
            title: task.title,
            source: task.source,
            hasDescription: !!task.description,
            hasDescriptionHtml: !!task.descriptionHtml,
            descriptionHtmlLength: task.descriptionHtml?.length || 0,
            attachmentsCount: task.attachments?.length || 0,
            subtasksCount: task.subtasks?.length || 0
        });

        console.log('[API GET] Attempting to return JSON...');
        return NextResponse.json(task);
    } catch (error: any) {
        console.error('[API GET] Error fetching task:', error);
        console.error('[API GET] Error stack:', error.stack);
        console.error('[API GET] Error details:', {
            message: error.message,
            name: error.name,
            code: error.code
        });
        return NextResponse.json({ error: 'Failed to fetch task' }, { status: 500 });
    }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();
        const task = await prisma.task.update({
            where: { id },
            data: body,
        });
        return NextResponse.json(task);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    console.log(`[API] Attempting to delete task: ${id}`);
    try {
        // Check if task exists first
        const task = await prisma.task.findUnique({
            where: { id },
            include: { subtasks: true }
        });

        if (!task) {
            console.log(`[API] Task not found: ${id}`);
            return NextResponse.json({ error: 'Task not found' }, { status: 404 });
        }

        console.log(`[API] Task found, subtasks count: ${task.subtasks.length}`);

        await prisma.task.delete({
            where: { id },
        });

        console.log(`[API] Task deleted successfully: ${id}`);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('[API] Error deleting task:', error);
        return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
    }
}
