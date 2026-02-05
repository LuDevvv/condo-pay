import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySession } from '@/lib/auth';

export async function middleware(request: NextRequest) {
    const token = request.cookies.get('session_token')?.value;
    const { pathname } = request.nextUrl;

    // 1. Define protected routes
    const isDashboardRoute = pathname.startsWith('/dashboard');
    const isLoginRoute = pathname === '/login' || pathname === '/'; // We might want / to be login for now

    // 2. Validate Session
    const session = token ? await verifySession(token) : null;

    // 3. Logic
    // Case A: User is trying to access dashboard but is NOT logged in -> Redirect to Login
    if (isDashboardRoute && !session) {
        const loginUrl = new URL('/login', request.url);
        // loginUrl.searchParams.set('from', pathname); // Optional: remember where they were
        return NextResponse.redirect(loginUrl);
    }

    // Case B: User is logged in but tries to access Login page -> Redirect to Dashboard
    if (isLoginRoute && session) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
