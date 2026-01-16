import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { matchingService } from "@/features/matching/service";

export async function GET(request: Request) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const lat = parseFloat(searchParams.get("lat") || "0");
    const lng = parseFloat(searchParams.get("lng") || "0");
    const radius = parseInt(searchParams.get("radius") || "50");

    try {
        const queue = await matchingService.getDiscoveryQueue(user.id, lat, lng, {
            max_distance_km: radius,
            min_age: 18,
            max_age: 100,
            interested_in: ["male", "female", "non-binary", "other"],
        });

        return NextResponse.json(queue);
    } catch (error) {
        console.error("Discovery failed:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
