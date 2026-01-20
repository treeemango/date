'use server';

import { createClient } from '@/lib/supabase/server';
import { getPublicUrl, r2Client, getPresignedUploadUrl } from '@/lib/storage/r2';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';

/**
 * Server Action to get a presigned URL for uploading directly to R2.
 * Authenticates the user before allowing upload.
 */
export async function getUploadUrl(
    filename: string,
    contentType: string,
    folder: string = 'uploads'
) {
    try {
        // 1. Authenticate User
        // We use createClient (which uses cookies) to verify the session
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            throw new Error('Unauthorized');
        }

        // 2. Validate Input
        if (!filename || !contentType) {
            throw new Error('Missing file information');
        }

        // Optional: Validate content type (images/videos only)
        if (!contentType.startsWith('image/') && !contentType.startsWith('video/')) {
            throw new Error('Invalid file type');
        }

        // 3. Generate Unique Key
        // Structure: <folder>/<user_id>/<uuid>.<ext>
        const ext = filename.split('.').pop();
        const fileKey = `${folder}/${user.id}/${randomUUID()}.${ext}`;

        // 4. Get Presigned URL
        const signedUrl = await getPresignedUploadUrl(fileKey, contentType);

        // 5. Calculate Public URL
        // We return this so the frontend can display it immediately after upload
        const publicUrl = getPublicUrl(fileKey);

        return {
            success: true,
            signedUrl,
            publicUrl,
            fileKey, // Store this if needed
        };
    } catch (error) {
        console.error('Error generating upload URL:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Server Action to upload a file directly to R2 and create a story record.
 * Handles compression and upload server-side to avoid CORS issues.
 */
export async function uploadStory(formData: FormData) {
    console.log('uploadStory: Starting upload process');

    try {
        // 1. Authenticate User
        console.log('uploadStory: Authenticating user');
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            console.error('uploadStory: Authentication failed', { authError, user });
            throw new Error('Unauthorized');
        }
        console.log('uploadStory: User authenticated', { userId: user.id });

        // 2. Get the file from FormData
        console.log('uploadStory: Getting file from FormData');
        const file = formData.get('file') as File;
        if (!file) {
            console.error('uploadStory: No file in FormData');
            throw new Error('No file provided');
        }
        console.log('uploadStory: File received', { name: file.name, size: file.size, type: file.type });

        // 3. Validate file type
        if (!file.type.startsWith('image/')) {
            console.error('uploadStory: Invalid file type', { type: file.type });
            throw new Error('Invalid file type. Only images are allowed.');
        }

        // 4. Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            console.error('uploadStory: File too large', { size: file.size, maxSize });
            throw new Error('File size too large. Maximum 10MB allowed.');
        }

        // 5. Generate unique key
        const ext = file.name.split('.').pop() || 'jpg';
        const fileKey = `stories/${user.id}/${randomUUID()}.${ext}`;
        console.log('uploadStory: Generated file key', { fileKey });

        // 6. Upload to R2 using AWS SDK directly
        console.log('uploadStory: Uploading to R2 using SDK');
        const buffer = Buffer.from(await file.arrayBuffer());

        try {
            await r2Client.send(
                new PutObjectCommand({
                    Bucket: process.env.R2_BUCKET_NAME!,
                    Key: fileKey,
                    Body: buffer,
                    ContentType: file.type,
                })
            );
            console.log('uploadStory: R2 upload completed successfully');
        } catch (uploadError: any) {
            console.error('uploadStory: R2 upload failed:', {
                message: uploadError.message,
                name: uploadError.name,
                stack: uploadError.stack,
                code: uploadError.code,
            });
            throw new Error(`Upload failed: ${uploadError.message}`);
        }

        // 7. Get public URL
        const publicUrl = getPublicUrl(fileKey);
        console.log('uploadStory: Public URL generated', { publicUrl });

        // 8. Insert story record
        console.log('uploadStory: Inserting story record to database');
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours
        const { error: insertError } = await supabase
            .from('stories')
            .insert({
                user_id: user.id,
                media_url: publicUrl,
                expires_at: expiresAt
            });

        if (insertError) {
            console.error('uploadStory: Database insert failed', insertError);
            throw insertError;
        }

        console.log('uploadStory: Upload completed successfully');
        return {
            success: true,
            publicUrl,
        };
    } catch (error) {
        console.error('uploadStory: Exception caught', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Server Action to upload a chat attachment to R2.
 * Returns the public URL and media type for storing in the message.
 */
export async function uploadChatMedia(formData: FormData) {
    try {
        // 1. Authenticate User
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            throw new Error('Unauthorized');
        }

        // 2. Get file from FormData
        const file = formData.get('file') as File;
        if (!file) {
            throw new Error('No file provided');
        }

        // 3. Validate file type
        let mediaType: 'image' | 'video' | 'audio';
        if (file.type.startsWith('image/')) {
            mediaType = 'image';
        } else if (file.type.startsWith('video/')) {
            mediaType = 'video';
        } else if (file.type.startsWith('audio/')) {
            mediaType = 'audio';
        } else {
            throw new Error('Invalid file type. Only images, videos, and audio are allowed.');
        }

        // 4. Validate file size (max 25MB for chat)
        const maxSize = 25 * 1024 * 1024;
        if (file.size > maxSize) {
            throw new Error('File size too large. Maximum 25MB allowed.');
        }

        // 5. Generate unique key
        const ext = file.name.split('.').pop() || 'bin';
        const fileKey = `chat/${user.id}/${randomUUID()}.${ext}`;

        // 6. Upload to R2
        const buffer = Buffer.from(await file.arrayBuffer());
        await r2Client.send(
            new PutObjectCommand({
                Bucket: process.env.R2_BUCKET_NAME!,
                Key: fileKey,
                Body: buffer,
                ContentType: file.type,
            })
        );

        // 7. Get public URL
        const publicUrl = getPublicUrl(fileKey);

        return {
            success: true,
            publicUrl,
            mediaType,
        };
    } catch (error) {
        console.error('uploadChatMedia: Exception caught', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}
