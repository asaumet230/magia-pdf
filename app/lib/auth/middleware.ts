import { redirect } from 'next/navigation';
import { getSession } from './session';

/**
 * Require authentication - throws redirect if not authenticated
 * Use in Server Actions and Server Components
 */
export async function requireAuth() {
    const session = await getSession();

    if (!session) {
        redirect('/login');
    }

    return session;
}

/**
 * Get current user ID or throw if not authenticated
 */
export async function getCurrentUserId(): Promise<string> {
    const session = await requireAuth();
    return session.userId;
}
