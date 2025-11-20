'use client';
import DOMPurify from 'dompurify';

interface HTMLContentRendererProps {
    html: string;
    className?: string;
}

export function HTMLContentRenderer({ html, className = '' }: HTMLContentRendererProps) {
    if (!html) return null;

    // Sanitize HTML to prevent XSS attacks
    const sanitizedHtml = DOMPurify.sanitize(html, {
        ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'code', 'pre', 'span', 'div'],
        ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'style'],
    });

    return (
        <div
            className={`prose prose-slate max-w-none ${className}`}
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
    );
}
