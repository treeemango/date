import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import { ratelimit } from '@/lib/redis'

export async function middleware(request: NextRequest) {
    // 1. Enforce API Rate Limiting (The Client Requirement)
    if (request.nextUrl.pathname.startsWith('/api')) {
        // We use the user's IP address as the identifier for rate limiting
        const forwarded = request.headers.get('x-forwarded-for')
        const ip = forwarded ? forwarded.split(',')[0] : '127.0.0.1'

        // Only rate limit if credentials are provided (otherwise fallback to DB level triggers only)
        if (process.env.UPSTASH_REDIS_REST_URL) {
            const { success, limit, reset, remaining } = await ratelimit.limit(
                `ratelimit_api_${ip}`
            )

            if (!success) {
                return new NextResponse('Too Many Requests', {
                    status: 429,
                    headers: {
                        'X-RateLimit-Limit': limit.toString(),
                        'X-RateLimit-Remaining': remaining.toString(),
                        'X-RateLimit-Reset': reset.toString(),
                    },
                })
            }
        }
    }

    // 2. Handle Supabase Auth Session (Foundational requirement)
    return await updateSession(request)
}

// Ensure the middleware runs on relevant paths
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * Feel free to modify this pattern to include more paths.
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
