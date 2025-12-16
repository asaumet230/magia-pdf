import { requireAuth } from '@/app/lib/auth/middleware';
import { CredentialsForm } from '@/app/components/settings/CredentialsForm';
import { getCurrentUser } from '@/app/actions/auth-actions';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function SettingsPage() {
    await requireAuth(); // Proteger la ruta
    const user = await getCurrentUser();

    return (
        <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50">
            <div className="container mx-auto px-4 py-12 max-w-4xl">
                <Button
                    asChild
                    variant="ghost"
                    className="mb-4 gap-2"
                >
                    <Link href="/">
                        <ArrowLeft size={16} />
                        Volver al inicio
                    </Link>
                </Button>

                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            Configuración
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Bienvenido, {user?.name}
                        </p>
                    </div>

                    <CredentialsForm />
                </div>
            </div>
        </div>
    );
}
