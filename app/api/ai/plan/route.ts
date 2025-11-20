import { NextResponse } from 'next/server';
import { estimateTaskTime, breakdownTask } from '@/lib/ai';

export async function POST(request: Request) {
    try {
        const { description } = await request.json();
        if (!description) {
            return NextResponse.json({ error: 'Description is required' }, { status: 400 });
        }

        const [estimatedTime, subtasks] = await Promise.all([
            estimateTaskTime(description),
            breakdownTask(description),
        ]);

        return NextResponse.json({ estimatedTime, subtasks });
    } catch (error) {
        return NextResponse.json({ error: 'AI processing failed' }, { status: 500 });
    }
}
