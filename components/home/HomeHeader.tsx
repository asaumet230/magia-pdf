'use client';

import { FileText, History, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HomeHeaderProps {
  onNavigate: (path: string) => void;
  onLogout: () => void;
  hasCatalogs: boolean;
}

export function HomeHeader({
  onNavigate,
  onLogout,
  hasCatalogs,
}: HomeHeaderProps) {
  return (
    <div className="mb-8 rounded-3xl bg-white/90 border border-slate-200 shadow-lg p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-4 py-2 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
            <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
            Catálogos profesionales en minutos
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
            Crea tu Catálogo en PDF
          </h1>
          <p className="text-slate-600">
            Conecta tu tienda o sube tus productos y genera catálogos profesionales
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {hasCatalogs && (
            <Button
              variant="outline"
              onClick={() => onNavigate('/my-catalogs')}
              className="gap-2"
            >
              <FileText size={16} />
              Mis Catálogos
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => onNavigate('/history')}
            className="gap-2"
          >
            <History size={16} />
            Historial
          </Button>
          <Button
            variant="ghost"
            onClick={onLogout}
            className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <LogOut size={16} />
            Salir
          </Button>
        </div>
      </div>
    </div>
  );
}
