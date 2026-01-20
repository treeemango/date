import { NextResponse } from "next/server";
import { makeId } from "@/lib/notifications";
import { broadcastNotification } from "./stream";

// Dummy DB insert; replace with real DB logic
async function saveNotificationToDb(notification: any) {
  // In production, insert into DB here
  return notification;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const id = body.id ?? makeId();
    const createdAt = new Date().toISOString();
    const notification = { id, createdAt, ...body };

    // Persist notification
    await saveNotificationToDb(notification);
    // Broadcast to SSE clients
    broadcastNotification(notification);

    return NextResponse.json({ ok: true, notification }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
