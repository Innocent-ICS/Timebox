'use client';
import { useState } from 'react';
import { FileText, Download, Image, FileIcon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface FilePreviewProps {
    fileName: string;
    fileUrl: string;
    fileType: string;
    fileSize?: number;
}

export function FilePreview({ fileName, fileUrl, fileType, fileSize }: FilePreviewProps) {
    const [showPreview, setShowPreview] = useState(false);

    const formatFileSize = (bytes?: number) => {
        if (!bytes) return 'Unknown size';
        const kb = bytes / 1024;
        if (kb < 1024) return `${kb.toFixed(1)} KB`;
        return `${(kb / 1024).toFixed(1)} MB`;
    };

    const getFileIcon = () => {
        if (fileType.startsWith('image/')) return <Image className="h-5 w-5" />;
        if (fileType === 'application/pdf') return <FileText className="h-5 w-5" />;
        return <FileIcon className="h-5 w-5" />;
    };

    const canPreview = fileType.startsWith('image/') || fileType === 'application/pdf';

    return (
        <>
            <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-3">
                    {getFileIcon()}
                    <div>
                        <p className="font-medium text-sm">{fileName}</p>
                        <p className="text-xs text-gray-500">{formatFileSize(fileSize)}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    {canPreview && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowPreview(true)}
                        >
                            Preview
                        </Button>
                    )}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(fileUrl, '_blank')}
                    >
                        <Download className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Preview Dialog */}
            <Dialog open={showPreview} onOpenChange={setShowPreview}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
                    <DialogHeader>
                        <DialogTitle>{fileName}</DialogTitle>
                    </DialogHeader>
                    <div className="mt-4">
                        {fileType.startsWith('image/') && (
                            <img
                                src={fileUrl}
                                alt={fileName}
                                className="max-w-full h-auto rounded-lg"
                            />
                        )}
                        {fileType === 'application/pdf' && (
                            <iframe
                                src={fileUrl}
                                className="w-full h-[70vh] border rounded-lg"
                                title={fileName}
                            />
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
