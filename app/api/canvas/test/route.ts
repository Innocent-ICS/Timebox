import { NextResponse } from 'next/server';
import { getCanvasCourses, getAllCanvasAssignments, getCanvasCalendarEvents } from '@/lib/canvas';

export async function GET() {
    try {
        console.log('[Canvas Test] Fetching courses...');
        const courses = await getCanvasCourses();
        console.log(`[Canvas Test] Found ${courses.length} courses:`, courses);

        console.log('[Canvas Test] Fetching all assignments...');
        const assignments = await getAllCanvasAssignments();
        console.log(`[Canvas Test] Found ${assignments.length} assignments:`, assignments);

        console.log('[Canvas Test] Fetching calendar events...');
        const events = await getCanvasCalendarEvents();
        console.log(`[Canvas Test] Found ${events.length} calendar events:`, events);

        return NextResponse.json({
            success: true,
            data: {
                courses: courses.map(c => ({
                    id: c.id,
                    name: c.name,
                    code: c.course_code
                })),
                assignments: assignments.map(a => ({
                    id: a.id,
                    name: a.name,
                    due_at: a.due_at,
                    course_id: a.course_id
                })),
                events: events.map(e => ({
                    id: e.id,
                    title: e.title,
                    start_at: e.start_at,
                    end_at: e.end_at
                }))
            },
            summary: {
                coursesCount: courses.length,
                assignmentsCount: assignments.length,
                eventsCount: events.length
            }
        });
    } catch (error) {
        console.error('[Canvas Test] Error:', error);
        return NextResponse.json({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
            details: error
        }, { status: 500 });
    }
}
