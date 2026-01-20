
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl as getSignedUrlAws } from '@aws-sdk/s3-request-presigner';

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME;

// Initialize the S3 client for Cloudflare R2
// https://<ACCOUNT_ID>.r2.cloudflarestorage.com
const R2_ENDPOINT = `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;

export const r2Client = new S3Client({
    region: 'auto',
    endpoint: R2_ENDPOINT,
    forcePathStyle: true,
    credentials: {
        accessKeyId: R2_ACCESS_KEY_ID || '',
        secretAccessKey: R2_SECRET_ACCESS_KEY || '',
    },
});

/**
 * Generates a presigned URL for uploading a file to R2.
 * @param key The file path/name in the bucket (e.g., 'profiles/user-123.jpg')
 * @param contentType The MIME type of the file
 * @param expiresInSeconds specific expiration time in seconds (default 3600)
 */
export async function getPresignedUploadUrl(
    key: string,
    contentType: string,
    expiresInSeconds = 300
): Promise<string> {
    if (!R2_BUCKET_NAME) {
        throw new Error('R2_BUCKET_NAME environment variable is not set');
    }

    const command = new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
        ContentType: contentType,
    });

    return await getSignedUrlAws(r2Client, command, { expiresIn: expiresInSeconds });
}

/**
 * Constructs the public URL for an object in R2.
 * Requires R2_PUBLIC_URL to be set (e.g. https://cdn.example.com)
 * or falls back to direct R2 URL if public access is enabled (less common for custom domains).
 */
export function getPublicUrl(key: string): string {
    const publicDomain = process.env.R2_PUBLIC_URL;
    if (publicDomain) {
        // Ensure no double slashes
        return `${publicDomain.replace(/\/$/, '')}/${key.replace(/^\//, '')}`;
    }
    // Fallback or error - for now, return generic path if no domain set
    // Ideally this should alert the dev
    return `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET_NAME}/${key}`;
}
