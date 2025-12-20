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
} from 'lucide-react';

import { requireAuth } from '@/lib/auth/middleware';
import { getCurrentUser } from '@/app/actions/auth-actions';
import { getCredentials } from '@/app/actions/credentials-actions';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';

export default async function SettingsPage() {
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
      href: null,
    },
    {
      name: 'WooCommerce',
      status: credentials?.wooCommerceConsumerKey ? 'Conectado' : 'Pendiente',
      detail: credentials?.wooCommerceStoreUrl
        ? `URL: ${credentials.wooCommerceStoreUrl}`
        : 'Sin URL configurada',
      icon: Store,
      href: null,
    },
    {
      name: 'CSV / Excel',
      status: 'Disponible',
      detail: 'Carga manual de archivos sin configuración',
      icon: FileSpreadsheet,
      href: null,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px]" />

      <div className="relative z-10 container mx-auto px-4 py-10 max-w-6xl">
        <div className="mb-8 rounded-3xl bg-white/95 border border-slate-200 shadow-[0_28px_90px_rgba(59,130,246,0.14)] p-6 sm:p-8 overflow-hidden relative">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_25%,rgba(59,130,246,0.12),transparent_55%),radial-gradient(circle_at_80%_0%,rgba(99,102,241,0.10),transparent_45%)]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500" />
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-4 py-2 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
                <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
                Perfil y configuración
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
                Tu cuenta, todo en un solo lugar
              </h1>
              <p className="text-slate-600 max-w-2xl">
                Revisa tu información, plan y conexiones con servicios externos de forma clara.
              </p>
            </div>

            <Button
              asChild
              variant="outline"
              className="gap-2 border-slate-200 bg-slate-100/80 shadow-sm shadow-slate-200/60 hover:bg-white hover:shadow-md hover:shadow-sky-200/60"
            >
              <Link href="/">
                <ArrowLeft size={16} />
                Volver al inicio
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2 border-slate-200 bg-white/95 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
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

          <Card className="border-slate-200 bg-white/95 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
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

        <Card className="mt-6 border-slate-200 bg-white/95 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <LinkIcon size={18} />
              Servicios conectados
            </CardTitle>
            <CardDescription>Gestiona las integraciones y credenciales.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {services.map(({ name, status, detail, icon: Icon }) => (
              <div
                key={name}
                className="rounded-xl border border-slate-200 bg-white/90 p-4 shadow-[0_16px_45px_rgba(15,23,42,0.08)] flex flex-col gap-3"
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
                <span className="text-xs font-semibold text-slate-500">
                  Configuración no disponible
                </span>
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
