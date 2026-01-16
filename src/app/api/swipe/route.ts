import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { matchingService } from "@/features/matching/service";

export async function POST(request: Request) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const { toUserId, isLike } = await request.json();
        if (!toUserId) return NextResponse.json({ error: "Missing Target User ID" }, { status: 400 });

        const result = await matchingService.recordSwipe(user.id, toUserId, isLike);

        return NextResponse.json(result);
    } catch (error) {
        console.error("Swipe failed:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
