import { cookies } from 'next/headers';
import { createToken, verifyToken, UserPayload } from './jwt';

const SESSION_COOKIE_NAME = 'session';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 días en segundos

export interface UserSession extends UserPayload {
    userId: string;
    email: string;
    name: string;
}

/**
 * Get the current user session from cookies
 */
export async function getSession(): Promise<UserSession | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!token) {
        return null;
    }

    const payload = await verifyToken(token);
    return payload;
}

/**
 * Set a session cookie for a user
 */
export async function setSession(user: {
    id: string;
    email: string;
    name: string;
}): Promise<void> {
    const payload: UserPayload = {
        userId: user.id,
        email: user.email,
        name: user.name,
    };

    const token = await createToken(payload);
    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: COOKIE_MAX_AGE,
        path: '/',
    });
}

/**
 * Clear the session cookie (logout)
 */
export async function clearSession(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
}
