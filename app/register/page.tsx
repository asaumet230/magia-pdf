import { AuthLayout, RegisterForm } from '@/components/auth';
import { getSession } from '@/lib/auth/session';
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
