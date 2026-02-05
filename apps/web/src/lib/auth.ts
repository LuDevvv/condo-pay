import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const SECRET_KEY = new TextEncoder().encode(process.env.ADMIN_SECRET_KEY || 'secret123');

export async function signSession(payload: { role: 'admin' | 'resident'; id: string }) {
    const token = await new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('7d') // Long-lived session
        .sign(SECRET_KEY);
    return token;
}

export async function verifySession(token: string) {
    try {
        const { payload } = await jwtVerify(token, SECRET_KEY);
        return payload;
    } catch (e) {
        return null;
    }
}

export function getSession() {
    const token = cookies().get('session_token')?.value;
    if (!token) return null;
    return verifySession(token);
}
