import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CalendarClock,
  CreditCard,
  Link as LinkIcon,
  Mail,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  FileSpreadsheet,
  Settings,
} from 'lucide-react';

import { requireAuth } from '@/lib/auth/middleware';
import { getCurrentUser } from '@/app/actions/auth-actions';
import { getCredentials } from '@/app/actions/credentials-actions';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';

export default async function ProfilePage() {
  await requireAuth();
  const [user, credentials] = await Promise.all([getCurrentUser(), getCredentials()]);

  const formatDate = (value?: Date | null) =>
    value ? new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' }).format(new Date(value)) : '—';

  const services = [
    {
      name: 'Shopify',
      status: credentials?.shopifyAccessToken ? 'Conectado' : 'Pendiente',
      detail: credentials?.shopifyShopDomain
        ? `Dominio: ${credentials.shopifyShopDomain}`
        : 'Sin dominio configurado',
      icon: ShoppingBag,
      href: '/settings?setup=shopify',
    },
    {
      name: 'WooCommerce',
      status: credentials?.wooCommerceConsumerKey ? 'Conectado' : 'Pendiente',
      detail: credentials?.wooCommerceStoreUrl
        ? `URL: ${credentials.wooCommerceStoreUrl}`
        : 'Sin URL configurada',
      icon: Store,
      href: '/settings?setup=woocommerce',
    },
    {
      name: 'CSV / Excel',
      status: 'Disponible',
      detail: 'Carga manual de archivos sin configuración',
      icon: FileSpreadsheet,
      href: '/settings',
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-10 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <Button asChild variant="ghost" className="gap-2">
            <Link href="/">
              <ArrowLeft size={16} />
              Volver al inicio
            </Link>
          </Button>
          <Button asChild variant="outline" className="gap-2">
            <Link href="/settings">
              <Settings size={16} />
              Ajustar credenciales
            </Link>
          </Button>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Perfil y configuración</h1>
          <p className="text-slate-600">
            Revisa tu información, plan y conexiones con servicios externos.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2 border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <User size={18} />
                Datos del usuario
              </CardTitle>
              <CardDescription>Información básica de tu cuenta.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ProfileItem
                label="Nombre"
                value={user?.name || 'Sin nombre'}
                icon={<User size={16} className="text-sky-700" />}
              />
              <ProfileItem
                label="Email"
                value={user?.email || '—'}
                icon={<Mail size={16} className="text-sky-700" />}
              />
              <ProfileItem
                label="Cuenta creada"
                value={formatDate(user?.createdAt)}
                icon={<CalendarClock size={16} className="text-sky-700" />}
              />
              <ProfileItem
                label="Estado"
                value="Activo"
                icon={<ShieldCheck size={16} className="text-emerald-700" />}
              />
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <CreditCard size={18} />
                Billing
              </CardTitle>
              <CardDescription>Plan y estado de facturación.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ProfileItem
                label="Plan actual"
                value="Pro (MVP)"
                icon={<ShieldCheck size={16} className="text-emerald-700" />}
              />
              <ProfileItem
                label="Próximo ciclo"
                value="En 30 días"
                icon={<CalendarClock size={16} className="text-amber-700" />}
              />
              <ProfileItem
                label="Método de pago"
                value="Tarjeta terminada en •••• 4242"
                icon={<CreditCard size={16} className="text-slate-700" />}
              />
              <ProfileItem
                label="Uso"
                value="2 catálogos generados este mes"
                icon={<LinkIcon size={16} className="text-indigo-700" />}
              />
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6 border-slate-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <LinkIcon size={18} />
              Servicios conectados
            </CardTitle>
            <CardDescription>Gestiona las integraciones y credenciales.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {services.map(({ name, status, detail, icon: Icon, href }) => (
              <div
                key={name}
                className="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm flex flex-col gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-sky-50 p-2 text-sky-700">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{name}</p>
                    <p className={`text-sm font-medium ${status === 'Conectado' ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {status}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{detail}</p>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="w-full justify-center"
                >
                  <Link href={href}>Configurar</Link>
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

interface ProfileItemProps {
  label: string;
  value: string;
  icon: ReactNode;
}

function ProfileItem({ label, value, icon }: ProfileItemProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white/70 p-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 border border-slate-200">
        {icon}
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  );
}
