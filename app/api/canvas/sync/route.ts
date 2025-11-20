import { NextResponse } from 'next/server';
import { getAllCanvasAssignments, getCanvasCalendarEvents } from '@/lib/canvas';
import { prisma } from '@/lib/prisma';

// Helper function to extract file links from Canvas HTML
function extractFileLinksFromHTML(html: string | null): Array<{ fileName: string, fileUrl: string, fileType: string }> {
    if (!html) return [];

    const fileLinks: Array<{ fileName: string, fileUrl: string, fileType: string }> = [];

    // Match <a> tags with file URLs
    const linkPattern = /<a[^>]+href=["']([^"']+)["'][^>]*>([^<]+)<\/a>/gi;
    let match;

    while ((match = linkPattern.exec(html)) !== null) {
        const url = match[1];
        const text = match[2];

        // Check if it's a file URL (contains '/files/' or has file extension)
        if (url.includes('/files/') || /\.(pdf|docx?|xlsx?|pptx?|txt|zip|png|jpe?g|gif)$/i.test(url)) {
            const extension = url.split('.').pop()?.split('?')[0].toLowerCase() || 'unknown';
            const mimeTypes: Record<string, string> = {
                pdf: 'application/pdf',
                doc: 'application/msword',
                docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                xls: 'application/vnd.ms-excel',
                xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                ppt: 'application/vnd.ms-powerpoint',
                pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                txt: 'text/plain',
                zip: 'application/zip',
                png: 'image/png',
                jpg: 'image/jpeg',
                jpeg: 'image/jpeg',
                gif: 'image/gif',
            };

            fileLinks.push({
                fileName: text.trim(),
                fileUrl: url,
                fileType: mimeTypes[extension] || 'application/octet-stream',
            });
        }
    }

    return fileLinks;
}

export async function POST() {
    try {
        const assignments = await getAllCanvasAssignments();
        const events = await getCanvasCalendarEvents();

        let syncedCount = 0;

        // Sync assignments
        for (const assignment of assignments) {
            const existing = await prisma.task.findFirst({
                where: { canvasId: assignment.id.toString() },
            });

            if (!existing) {
                const task = await prisma.task.create({
                    data: {
                        title: assignment.name,
                        description: assignment.description?.replace(/<[^>]*>/g, '') || '', // Strip HTML for plain text
                        descriptionHtml: assignment.description || '', // Store rich HTML
                        htmlUrl: assignment.html_url || null, // Direct link to Canvas
                        dueDate: assignment.due_at ? new Date(assignment.due_at) : null,
                        status: 'TODO',
                        source: 'CANVAS',
                        canvasId: assignment.id.toString(),
                    },
                });

                // Extract file links from HTML description
                const fileLinksFromHTML = extractFileLinksFromHTML(assignment.description);

                // Create TaskAttachment records for extracted file links
                for (const fileLink of fileLinksFromHTML) {
                    await prisma.taskAttachment.create({
                        data: {
                            taskId: task.id,
                            fileName: fileLink.fileName,
                            fileUrl: fileLink.fileUrl,
                            fileType: fileLink.fileType,
                        },
                    });
                }

                // Also create TaskAttachment records for direct file attachments (if any)
                if (assignment.attachments && assignment.attachments.length > 0) {
                    for (const file of assignment.attachments) {
                        await prisma.taskAttachment.create({
                            data: {
                                taskId: task.id,
                                fileName: file.display_name || file.filename,
                                fileUrl: file.url,
                                fileType: file['content-type'],
                                fileSize: file.size,
                                canvasFileId: file.id.toString(),
                            },
                        });
                    }
                }

                syncedCount++;
            }
        }

        // Sync calendar events (events only, not assignments to avoid duplicates)
        for (const event of events) {
            const existing = await prisma.task.findFirst({
                where: { canvasId: `event_${event.id}` },
            });

            if (!existing) {
                await prisma.task.create({
                    data: {
                        title: event.title,
                        description: event.description?.replace(/<[^>]*>/g, '') || '',
                        descriptionHtml: event.description || '',
                        dueDate: event.start_at ? new Date(event.start_at) : null,
                        status: 'TODO',
                        source: 'CANVAS',
                        canvasId: `event_${event.id}`,
                    },
                });
                syncedCount++;
            }
        }

        return NextResponse.json({ success: true, synced: syncedCount });
    } catch (error) {
        console.error('Error syncing with Canvas:', error);
        return NextResponse.json({ success: false, error: 'Failed to sync' }, { status: 500 });
    }
}
