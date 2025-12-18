import { SignJWT, jwtVerify, JWTPayload } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || 'your-secret-key-change-in-production-min-32-chars'
);

const JWT_ALGORITHM = 'HS256';
const JWT_EXPIRATION = '7d'; // 7 días

export interface UserPayload extends JWTPayload {
    userId: string;
    email: string;
    name: string;
}

/**
 * Create a JWT token for a user
 */
export async function createToken(payload: Omit<UserPayload, keyof JWTPayload>): Promise<string> {
    const token = await new SignJWT(payload as any)
        .setProtectedHeader({ alg: JWT_ALGORITHM })
        .setIssuedAt()
        .setExpirationTime(JWT_EXPIRATION)
        .sign(JWT_SECRET);

    return token;
}

/**
 * Verify and decode a JWT token
 */
export async function verifyToken(token: string): Promise<UserPayload | null> {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET, {
            algorithms: [JWT_ALGORITHM],
        });

        return payload as unknown as UserPayload;
    } catch (error) {
        console.error('JWT verification failed:', error);
        return null;
    }
}
