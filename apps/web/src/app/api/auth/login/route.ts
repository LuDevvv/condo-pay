import { NextResponse } from 'next/server';
import { signSession } from '@/lib/auth';

export async function POST(request: Request) {
    const body = await request.json();
    const { password } = body;

    const ADMIN_SECRET = process.env.ADMIN_SECRET_KEY || 'secret123';

    if (password !== ADMIN_SECRET) {
        return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });
    }

    // Create JWT
    const token = await signSession({ role: 'admin', id: 'admin-user' });

    // Set Cookie
    const response = NextResponse.json({ success: true });

    response.cookies.set('session_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
}
