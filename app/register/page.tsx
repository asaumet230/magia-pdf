import { AuthLayout } from '@/app/components/auth/AuthLayout';
import { RegisterForm } from '@/app/components/auth/RegisterForm';
import { getSession } from '@/app/lib/auth/session';
import { redirect } from 'next/navigation';

export default async function RegisterPage() {
    // Si ya está autenticado, redirigir a home
    const session = await getSession();
    if (session) {
        redirect('/');
    }

    return (
        <AuthLayout>
            <RegisterForm />
        </AuthLayout>
    );
}
