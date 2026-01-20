import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Dummy in-memory store for demo; replace with DB or Redis pubsub in production
let clients: Array<{ res: any, userId: string }> = [];

export async function GET(req: NextRequest) {
  // For demo, userId from query param; use auth in production
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId") || "demo";

  const stream = new ReadableStream({
    start(controller) {
      // Register client
      clients.push({ res: controller, userId });
      // Send keepalive every 30s
      const keepalive = setInterval(() => {
        controller.enqueue(`: keepalive\n\n`);
      }, 30000);
      // Remove client on cancel
      controller.closed.then(() => {
        clearInterval(keepalive);
        clients = clients.filter(c => c.res !== controller);
      });
    },
    cancel() {
      clients = clients.filter(c => c.res !== controller);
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
