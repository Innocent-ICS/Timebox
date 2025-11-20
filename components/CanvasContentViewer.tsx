'use client';
import DOMPurify from 'dompurify';

interface CanvasContentViewerProps {
    htmlContent: string | null | undefined;
    plainText?: string | null;
    className?: string;
}

export function CanvasContentViewer({ htmlContent, plainText, className = '' }: CanvasContentViewerProps) {
    // If no HTML content, show plain text
    if (!htmlContent) {
        return plainText ? (
            <div className={`text-muted-foreground whitespace-pre-wrap ${className}`}>
                {plainText}
            </div>
        ) : (
            <div className="text-muted-foreground italic">No content available</div>
        );
    }

    // Sanitize HTML with comprehensive allowed tags and attributes
    const sanitizedHtml = DOMPurify.sanitize(htmlContent, {
        ALLOWED_TAGS: [
            // Text formatting
            'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'del', 'ins', 'mark', 'small', 'sub', 'sup',
            // Headings
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            // Lists
            'ul', 'ol', 'li', 'dl', 'dt', 'dd',
            // Links and media
            'a', 'img', 'video', 'audio', 'iframe',
            // Tables
            'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'colgroup', 'col',
            // Blocks
            'div', 'span', 'blockquote', 'pre', 'code', 'hr',
            // Semantic
            'article', 'section', 'nav', 'aside', 'header', 'footer', 'main', 'figure', 'figcaption',
        ],
        ALLOWED_ATTR: [
            'href', 'src', 'alt', 'title', 'class', 'style', 'id', 'name',
            'width', 'height', 'target', 'rel',
            'colspan', 'rowspan', 'align', 'valign',
            'type', 'start', 'controls', 'autoplay', 'loop', 'muted',
            'allowfullscreen', 'frameborder',
        ],
        ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|cid|xmpp|data):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
    });

    return (
        <div className={`canvas-content-viewer ${className}`}>
            <style jsx global>{`
                .canvas-content-viewer {
                    @apply text-foreground;
                }
                
                /* Headings */
                .canvas-content-viewer h1 {
                    @apply text-2xl font-bold mt-6 mb-4;
                }
                .canvas-content-viewer h2 {
                    @apply text-xl font-bold mt-5 mb-3;
                }
                .canvas-content-viewer h3 {
                    @apply text-lg font-semibold mt-4 mb-2;
                }
                .canvas-content-viewer h4,
                .canvas-content-viewer h5,
                .canvas-content-viewer h6 {
                    @apply text-base font-semibold mt-3 mb-2;
                }
                
                /* Paragraphs and text */
                .canvas-content-viewer p {
                    @apply my-3 leading-relaxed;
                }
                .canvas-content-viewer strong,
                .canvas-content-viewer b {
                    @apply font-semibold;
                }
                .canvas-content-viewer em,
                .canvas-content-viewer i {
                    @apply italic;
                }
                .canvas-content-viewer u {
                    @apply underline;
                }
                
                /* Lists */
                .canvas-content-viewer ul {
                    @apply list-disc ml-6 my-3 space-y-1;
                }
                .canvas-content-viewer ol {
                    @apply list-decimal ml-6 my-3 space-y-1;
                }
                .canvas-content-viewer li {
                    @apply leading-relaxed;
                }
                
                /* Links */
                .canvas-content-viewer a {
                    @apply text-blue-600 hover:text-blue-800 underline transition-colors;
                }
                .canvas-content-viewer a:visited {
                    @apply text-purple-600;
                }
                
                /* Tables */
                .canvas-content-viewer table {
                    @apply w-full border-collapse my-4 text-sm;
                }
                .canvas-content-viewer th {
                    @apply bg-muted font-semibold text-left px-4 py-2 border border-border;
                }
                .canvas-content-viewer td {
                    @apply px-4 py-2 border border-border;
                }
                .canvas-content-viewer tbody tr:nth-child(even) {
                    @apply bg-muted/30;
                }
                
                /* Code blocks */
                .canvas-content-viewer pre {
                    @apply bg-muted p-4 rounded-lg overflow-x-auto my-3;
                }
                .canvas-content-viewer code {
                    @apply bg-muted px-1.5 py-0.5 rounded text-sm font-mono;
                }
                .canvas-content-viewer pre code {
                    @apply bg-transparent p-0;
                }
                
                /* Blockquotes */
                .canvas-content-viewer blockquote {
                    @apply border-l-4 border-purple-500 pl-4 italic my-3 text-muted-foreground;
                }
                
                /* Images */
                .canvas-content-viewer img {
                    @apply max-w-full h-auto rounded-lg my-3;
                }
                
                /* Horizontal rules */
                .canvas-content-viewer hr {
                    @apply my-6 border-border;
                }
                
                /* Divs and spans */
                .canvas-content-viewer div {
                    @apply my-2;
                }
            `}</style>

            <div
                className="prose-content"
                dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />
        </div>
    );
}
