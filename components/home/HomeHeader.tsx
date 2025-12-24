'use client';

import { Clock, FileText, Library, LogOut, MousePointer2, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HomeHeaderProps {
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export function HomeHeader({
  onNavigate,
  onLogout,
}: HomeHeaderProps) {
  const highlights = [
    {
      label: 'Sin código',
      icon: MousePointer2,
      tone: 'bg-linear-to-br from-emerald-200/70 to-emerald-500/30 text-emerald-700 border-emerald-200',
      chipTone: 'from-emerald-50 to-emerald-100/60 text-emerald-700',
    },
    {
      label: 'Setup en minutos',
      icon: Clock,
      tone: 'bg-linear-to-br from-sky-200/70 to-sky-500/30 text-sky-700 border-sky-200',
      chipTone: 'from-sky-50 to-sky-100/60 text-sky-700',
    },
    {
      label: 'PDFs profesionales',
      icon: FileText,
      tone: 'bg-linear-to-br from-indigo-200/70 to-indigo-500/30 text-indigo-700 border-indigo-200',
      chipTone: 'from-indigo-50 to-indigo-100/60 text-indigo-700',
    },
  ];

  return (
    <div className="relative mb-8 overflow-hidden rounded-3xl bg-white/95 border border-slate-200 shadow-[0_18px_60px_rgba(59,130,246,0.12)] px-6 py-7">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_20%,rgba(59,130,246,0.10),transparent_45%),radial-gradient(circle_at_90%_10%,rgba(99,102,241,0.08),transparent_40%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500" />
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-4 py-2 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
          <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
          Bienvenido a Magia PDF
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => onNavigate('/catalogs')}
            className="gap-2 border-slate-300 bg-white/90 shadow-sm shadow-slate-200/80 hover:bg-white hover:shadow-md hover:shadow-sky-200/70"
          >
            <Library size={16} />
            Catálogos
          </Button>
          <Button
            variant="outline"
            onClick={() => onNavigate('/settigns')}
            className="gap-2 border-slate-300 bg-white/90 shadow-sm shadow-slate-200/80 hover:bg-white hover:shadow-md hover:shadow-sky-200/70"
          >
            <Settings size={16} />
            Configuración
          </Button>
          <Button
            variant="ghost"
            onClick={onLogout}
            className="gap-2 text-red-600 border border-rose-200 bg-rose-50/60 shadow-sm shadow-rose-200/70 hover:bg-rose-100/80 hover:text-red-700 hover:shadow-md hover:shadow-rose-200/80"
          >
            <LogOut size={16} />
            Salir
          </Button>
        </div>
      </div>

      <div className="relative mt-5 space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
          Genera catálogos profesionales sin esfuerzo
        </h1>
        <p className="text-slate-600 max-w-2xl">
          Conecta tu tienda Shopify, WooCommerce, o sube tus archivos en CSV o Excel. Nosotros nos
          encargamos del resto.
        </p>
        <div className="flex flex-wrap gap-6 pt-5 text-sm text-slate-700">
          {highlights.map((highlight) => (
            <div
              key={highlight.label}
              className={`group flex items-center gap-2 rounded-full border border-white/40 bg-linear-to-r ${highlight.chipTone} px-3 py-1.5 shadow-sm ring-1 ring-slate-200/60 backdrop-blur-sm transition-transform duration-200 hover:-translate-y-0.5`}
            >
              <span className={`h-7 w-7 rounded-full flex items-center justify-center border ${highlight.tone}`}>
                <highlight.icon size={16} />
              </span>
              <span className="font-medium">{highlight.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
