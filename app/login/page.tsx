import { AuthLayout } from '@/app/components/auth/AuthLayout';
import { LoginForm } from '@/app/components/auth/LoginForm';
import { getSession } from '@/app/lib/auth/session';
import { redirect } from 'next/navigation';

export default async function LoginPage() {
    // Si ya está autenticado, redirigir a home
    const session = await getSession();
    if (session) {
        redirect('/');
    }

    return (
        <AuthLayout>
            <LoginForm />
        </AuthLayout>
    );
}
