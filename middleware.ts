import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './app/lib/auth/jwt';

// Rutas que requieren autenticación
const protectedRoutes = ['/', '/history', '/settings', '/catalog'];

// Rutas solo para usuarios no autenticados
const authRoutes = ['/login', '/register'];

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Obtener token de la cookie
    const token = request.cookies.get('session')?.value;
    const session = token ? await verifyToken(token) : null;

    // Si está en ruta protegida sin autenticación -> redirect a /login
    if (protectedRoutes.includes(pathname) && !session) {
        const loginUrl = new URL('/login', request.url);
        return NextResponse.redirect(loginUrl);
    }

    // Si está en ruta de auth ya autenticado -> redirect a /
    if (authRoutes.includes(pathname) && session) {
        const homeUrl = new URL('/', request.url);
        return NextResponse.redirect(homeUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
