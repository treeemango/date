import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    );
                    supabaseResponse = NextResponse.next({
                        request,
                    });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    );
                },
            },
        }
    );

    // Refreshing the auth token
    const {
        data: { user },
    } = await supabase.auth.getUser();

    // Protect routes: redirect if not signed in
    const isAuthPage = request.nextUrl.pathname.startsWith('/sign-in') ||
        request.nextUrl.pathname.startsWith('/sign-up');
    const isAdminRoute = request.nextUrl.pathname.startsWith('/admin');
    const isProtectedRoute = isAdminRoute ||
        // request.nextUrl.pathname.startsWith('/discovery') || // Allow anonymous discovery
        request.nextUrl.pathname.startsWith('/messages') ||
        request.nextUrl.pathname.startsWith('/settings') ||
        request.nextUrl.pathname.startsWith('/onboarding');

    if (!user && isProtectedRoute) {
        const url = request.nextUrl.clone();
        url.pathname = '/sign-in';
        return NextResponse.redirect(url);
    }

    if (user) {
        // Fetch profile once with all necessary fields
        const { data: profile } = await supabase
            .from('profiles')
            .select('role, birth_date')
            .eq('user_id', user.id)
            .single();

        if (isAdminRoute && profile?.role !== 'admin') {
            const url = request.nextUrl.clone();
            url.pathname = '/';
            return NextResponse.redirect(url);
        }

        if (isAuthPage) {
            const url = request.nextUrl.clone();
            if (!profile?.birth_date) {
                url.pathname = '/onboarding';
            } else {
                url.pathname = '/';
            }
            return NextResponse.redirect(url);
        }

        // Force onboarding if profile is incomplete (unless already on onboarding or specific public paths)
        if (!request.nextUrl.pathname.startsWith('/onboarding') && !request.nextUrl.pathname.startsWith('/api')) {
            if (!profile?.birth_date) {
                const url = request.nextUrl.clone();
                url.pathname = '/onboarding';
                return NextResponse.redirect(url);
            }
        }
    }

    return supabaseResponse;
}
