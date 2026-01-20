"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface PhotoUploadProps {
    onPhotosChange: (urls: string[]) => void;
    maxPhotos?: number;
}

export function PhotoUpload({ onPhotosChange, maxPhotos = 6 }: PhotoUploadProps) {
    const [photos, setPhotos] = useState<string[]>([]);
    const [uploading, setUploading] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        const newPhotos = [...photos];

        try {
            // Dynamically import the action to ensure it works with Client Components
            const { getUploadUrl } = await import('@/app/actions/storage');

            for (let i = 0; i < files.length; i++) {
                if (newPhotos.length >= maxPhotos) break;
                const file = files[i];

                // 1. Get Presigned URL from Server Action
                const { success, signedUrl, publicUrl, error } = await getUploadUrl(
                    file.name,
                    file.type,
                    'profiles' // folder
                );

                if (!success || !signedUrl || !publicUrl) {
                    throw new Error(error || 'Failed to get upload URL');
                }

                // 2. Upload directly to R2
                const uploadRes = await fetch(signedUrl, {
                    method: 'PUT',
                    body: file,
                    headers: {
                        'Content-Type': file.type,
                    },
                });

                if (!uploadRes.ok) {
                    throw new Error(`Upload failed: ${uploadRes.statusText}`);
                }

                // 3. Use the public URL
                newPhotos.push(publicUrl);
            }

            setPhotos(newPhotos);
            onPhotosChange(newPhotos);
        } catch (error) {
            console.error("Upload failed:", error);
            alert("Failed to upload photo. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    const removePhoto = (index: number) => {
        const newPhotos = photos.filter((_, i) => i !== index);
        setPhotos(newPhotos);
        onPhotosChange(newPhotos);
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
                {photos.map((url, i) => (
                    <div key={i} className="relative aspect-3/4 rounded-2xl overflow-hidden bg-zinc-100 group">
                        <img src={url} alt={`Upload ${i}`} className="w-full h-full object-cover" />
                        <button
                            onClick={() => removePhoto(i)}
                            className="absolute top-2 right-2 h-8 w-8 bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            ×
                        </button>
                    </div>
                ))}
                {photos.length < maxPhotos && (
                    <label className={cn(
                        "relative aspect-3/4 rounded-2xl border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center cursor-pointer hover:bg-zinc-50 transition-colors",
                        uploading && "opacity-50 cursor-not-allowed"
                    )}>
                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={handleFileChange}
                            disabled={uploading}
                        />
                        <div className="text-zinc-400 flex flex-col items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                            <span className="text-xs mt-2 font-medium">{uploading ? "Uploading..." : "Add Photo"}</span>
                        </div>
                    </label>
                )}
            </div>
            <p className="text-xs text-zinc-400 text-center">
                Add up to {maxPhotos} photos. Your first photo is your profile cover.
            </p>
        </div>
    );
}
