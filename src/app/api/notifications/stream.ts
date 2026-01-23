import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Dummy in-memory store for demo; replace with DB or Redis pubsub in production
let clients: Array<{ res: any, userId: string }> = [];

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId") || "demo";

  let keepalive: NodeJS.Timeout;

  const stream = new ReadableStream({
    start(controller) {
      const client = { res: controller, userId };
      clients.push(client);

      keepalive = setInterval(() => {
        try {
          controller.enqueue(`: keepalive\n\n`);
        } catch (e) {
          clearInterval(keepalive);
        }
      }, 30000);
    },
    cancel() {
      if (keepalive) clearInterval(keepalive);
      // We need a better way to filter out THIS specific client
      // For now, simple filter is okay if it's just a demo
      clients = clients.filter(c => (c.userId !== userId));
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}

// Helper to broadcast notification to all clients (by userId)
export function broadcastNotification(notification: any) {
  clients.forEach(({ res, userId }) => {
    if (notification.user_id === userId) {
      res.enqueue(`data: ${JSON.stringify(notification)}\n\n`);
    }
  });
}
