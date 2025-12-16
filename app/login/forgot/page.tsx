import { AuthLayout } from '@/app/components/auth/AuthLayout';
import { ForgotPasswordForm } from '@/app/components/auth/ForgotPasswordForm';
import { getSession } from '@/app/lib/auth/session';
import { redirect } from 'next/navigation';

export default async function ForgotPasswordPage() {
    const session = await getSession();
    if (session) {
        redirect('/');
    }

    return (
        <AuthLayout>
            <ForgotPasswordForm />
        </AuthLayout>
    );
}
