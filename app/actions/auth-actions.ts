'use server';

import { prisma } from '@/app/lib/database/prisma-client';
import { hashPassword, verifyPassword } from '@/app/lib/auth/password';
import { setSession, clearSession, getSession } from '@/app/lib/auth/session';
import { redirect } from 'next/navigation';

export interface AuthResult {
    success: boolean;
    error?: string;
    user?: {
        id: string;
        email: string;
        name: string;
    };
}

export interface RegisterData {
    name: string;
    email: string;
    password: string;
}

export interface ResetPasswordData {
    email: string;
    newPassword: string;
}

/**
 * Register a new user
 */
export async function register(data: RegisterData): Promise<AuthResult> {
    try {
        // Validaciones
        if (!data.email || !data.password || !data.name) {
            return { success: false, error: 'Todos los campos son requeridos' };
        }

        if (data.password.length < 6) {
            return { success: false, error: 'La contraseña debe tener al menos 6 caracteres' };
        }

        // Verificar si el email ya existe
        const existingUser = await prisma.user.findUnique({
            where: { email: data.email.toLowerCase() },
        });

        if (existingUser) {
            return { success: false, error: 'Este email ya está registrado' };
        }

        // Hash password
        const hashedPassword = await hashPassword(data.password);

        // Crear usuario
        const user = await prisma.user.create({
            data: {
                email: data.email.toLowerCase(),
                password: hashedPassword,
                name: data.name,
            },
            select: {
                id: true,
                email: true,
                name: true,
            },
        });

        // Crear sesión
        await setSession(user);

        return { success: true, user };
    } catch (error: any) {
        console.error('Registration error:', error);
        return { success: false, error: 'Error al crear la cuenta' };
    }
}

/**
 * Reset a user's password by email
 */
export async function resetPassword(data: ResetPasswordData): Promise<AuthResult> {
    try {
        if (!data.email || !data.newPassword) {
            return { success: false, error: 'Email y nueva contraseña son requeridos' };
        }

        if (data.newPassword.length < 6) {
            return { success: false, error: 'La contraseña debe tener al menos 6 caracteres' };
        }

        const user = await prisma.user.findUnique({
            where: { email: data.email.toLowerCase() },
        });

        if (!user) {
            return { success: false, error: 'No encontramos un usuario con ese email' };
        }

        const hashedPassword = await hashPassword(data.newPassword);

        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword },
        });

        return { success: true };
    } catch (error: any) {
        console.error('Reset password error:', error);
        return { success: false, error: 'Error al actualizar la contraseña' };
    }
}

/**
 * Login a user
 */
export async function login(email: string, password: string): Promise<AuthResult> {
    try {
        // Validaciones
        if (!email || !password) {
            return { success: false, error: 'Email y contraseña son requeridos' };
        }

        // Buscar usuario
        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase() },
        });

        if (!user) {
            return { success: false, error: 'Email o contraseña incorrectos' };
        }

        // Verificar contraseña
        const isValidPassword = await verifyPassword(password, user.password);

        if (!isValidPassword) {
            return { success: false, error: 'Email o contraseña incorrectos' };
        }

        // Crear sesión
        await setSession({
            id: user.id,
            email: user.email,
            name: user.name,
        });

        return {
            success: true,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
        };
    } catch (error: any) {
        console.error('Login error:', error);
        return { success: false, error: 'Error al iniciar sesión' };
    }
}

/**
 * Logout the current user
 */
export async function logout(): Promise<void> {
    await clearSession();
    redirect('/login');
}

/**
 * Get the current authenticated user
 */
export async function getCurrentUser() {
    const session = await getSession();

    if (!session) {
        return null;
    }

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: {
            id: true,
            email: true,
            name: true,
            createdAt: true,
        },
    });

    return user;
}
