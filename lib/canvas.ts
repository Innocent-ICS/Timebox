import axios from 'axios';

const CANVAS_BASE_URL = process.env.CANVAS_BASE_URL || 'https://ashesi.instructure.com/api/v1';
const ACCESS_TOKEN = process.env.CANVAS_ACCESS_TOKEN;

const canvasClient = axios.create({
    baseURL: CANVAS_BASE_URL,
    headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
    },
});

export interface CanvasCourse {
    id: number;
    name: string;
    course_code: string;
}

export interface CanvasAssignment {
    id: number;
    name: string;
    description: string; // HTML content
    due_at: string | null;
    course_id: number;
    html_url?: string;
    attachments?: Array<{
        id: number;
        display_name: string;
        filename: string;
        url: string;
        'content-type': string;
        size: number;
    }>;
}

export const getCanvasCourses = async (): Promise<CanvasCourse[]> => {
    if (!ACCESS_TOKEN) {
        console.warn('Canvas Access Token is missing');
        return [];
    }
    try {
        console.log('[Canvas] Fetching courses from:', CANVAS_BASE_URL + '/courses?enrollment_state=active');
        console.log('[Canvas] Using token:', ACCESS_TOKEN.substring(0, 10) + '...');
        const response = await canvasClient.get('/courses?enrollment_state=active');
        console.log('[Canvas] Courses response status:', response.status);
        console.log('[Canvas] Courses data:', response.data);
        return response.data;
    } catch (error: any) {
        console.error('[Canvas] Error fetching Canvas courses:', error);
        console.error('[Canvas] Error details:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status,
            statusText: error.response?.statusText
        });
        return [];
    }
};

export const getCanvasAssignments = async (courseId: number): Promise<CanvasAssignment[]> => {
    if (!ACCESS_TOKEN) return [];
    try {
        const response = await canvasClient.get(`/courses/${courseId}/assignments`);
        console.log(`[Canvas] Fetched ${response.data.length} assignments for course ${courseId}`);
        if (response.data.length > 0) {
            console.log(`[Canvas] Sample assignment:`, {
                id: response.data[0].id,
                name: response.data[0].name,
                hasDescription: !!response.data[0].description,
                hasAttachments: !!response.data[0].attachments
            });
        }
        return response.data;
    } catch (error: any) {
        console.error(`[Canvas] Error fetching assignments for course ${courseId}:`, error.message);
        return [];
    }
};

export interface CanvasCalendarEvent {
    id: number;
    title: string;
    description: string;
    start_at: string;
    end_at: string;
    type: string; // 'event' or 'assignment'
}

export const getCanvasCalendarEvents = async (): Promise<CanvasCalendarEvent[]> => {
    if (!ACCESS_TOKEN) return [];
    try {
        // Fetch calendar events for the current user, specifically type=event to avoid duplicates with assignments
        const response = await canvasClient.get('/calendar_events?type=event&all_events=true');
        return response.data;
    } catch (error) {
        console.error('Error fetching Canvas calendar events:', error);
        return [];
    }
};

export const getAllCanvasAssignments = async (): Promise<CanvasAssignment[]> => {
    if (!ACCESS_TOKEN) return [];
    const courses = await getCanvasCourses();
    const allAssignments: CanvasAssignment[] = [];
    for (const course of courses) {
        const assignments = await getCanvasAssignments(course.id);
        allAssignments.push(...assignments);
    }
    return allAssignments;
}
