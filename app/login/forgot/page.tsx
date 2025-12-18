import { AuthLayout, ForgotPasswordForm } from '@/components/auth';
import { getSession } from '@/lib/auth/session';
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
