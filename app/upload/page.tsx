'use client';
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function UploadPage() {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);

        // TODO: Implement file upload API
        // For now, just simulate
        setTimeout(() => {
            setUploading(false);
            setResult({ message: "File processed successfully (simulated)" });
        }, 2000);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Upload Syllabus/Schedule</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Upload PDF or Excel</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                    <Button onClick={handleUpload} disabled={!file || uploading}>
                        {uploading ? 'Processing...' : 'Upload & Process'}
                    </Button>
                    {result && (
                        <div className="mt-4 p-4 bg-green-100 text-green-800 rounded">
                            {result.message}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
