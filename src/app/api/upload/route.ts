import { NextResponse } from 'next/server';

export async function POST() {
    const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
    const CLOUDFLARE_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;

    if (!CLOUDFLARE_API_TOKEN || !CLOUDFLARE_ACCOUNT_ID) {
        return NextResponse.json({ error: 'Cloudflare credentials not configured' }, { status: 500 });
    }

    try {
        const response = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/images/v2/direct_upload`,
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${CLOUDFLARE_API_TOKEN}`,
                },
            }
        );

        const data = await response.json();
        return NextResponse.json(data.result);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to generate upload URL' }, { status: 500 });
    }
}
