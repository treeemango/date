export const cloudflareImages = {
    async getUploadUrl() {
        const response = await fetch('/api/upload', { method: 'POST' });
        if (!response.ok) throw new Error('Failed to get upload URL');
        return response.json();
    },

    async uploadPhoto(file: File, uploadUrl: string) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(uploadUrl, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) throw new Error('Photo upload failed');
        const result = await response.json();
        return result.result.variants[0]; // Returns the first variant URL
    }
};
