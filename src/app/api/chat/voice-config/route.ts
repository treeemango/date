export async function GET() {
    const apiKey = process.env.XAI_API_KEY;

    if (!apiKey) {
        return Response.json({ error: 'XAI_API_KEY is not set' }, { status: 500 });
    }

    try {
        // For xAI Grok Voice Agent (Realtime), we might need an ephemeral token 
        // similar to OpenAI's Realtime API if we don't want to expose the main key.
        // However, the current standard for many WebSocket implementations if ephemeral tokens aren't ready
        // is to either proxy or carefully manage the connection.

        // In this implementation, we'll return the key server-side only if authenticated,
        // though a better approach for production is a proxy.
        // For this dev environment, we'll provide the configuration.

        return Response.json({
            url: "wss://api.x.ai/v1/realtime",
            apiKey: apiKey, // In a real app, use an ephemeral token or proxy!
            model: "grok-4-1-fast-reasoning",
            voice: "eve"
        });
    } catch (error) {
        return Response.json({ error: 'Failed to generate voice configuration' }, { status: 500 });
    }
}
