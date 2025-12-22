'use client';

import { LayoutList, Table } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

interface ViewModeToggleProps {
  value: 'cards' | 'table';
  onChange: (mode: 'cards' | 'table') => void;
  currentPage?: number;
  totalPages?: number;
  className?: string;
}

export function ViewModeToggle({
  value,
  onChange,
  currentPage,
  totalPages,
  className,
}: ViewModeToggleProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-sm shadow-slate-200/70',
        className
      )}
    >
      <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-semibold text-slate-500 whitespace-nowrap">
        {currentPage !== undefined && totalPages !== undefined ? (
          <>
            Página <span className="text-sky-600">{currentPage}</span>
            <span className="text-slate-400">de</span>
            <span className="text-slate-500">{totalPages}</span>
          </>
        ) : null}
      </div>

      <div className="inline-flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange('cards')}
          className={cn(
            'gap-1 border-2',
            value === 'cards'
              ? 'bg-sky-50 text-sky-700 hover:bg-sky-100 border-sky-200'
              : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
          )}
        >
          <LayoutList size={14} />
          Cards
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange('table')}
          className={cn(
            'gap-1 border-2',
            value === 'table'
              ? 'bg-sky-50 text-sky-700 hover:bg-sky-100 border-sky-200'
              : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
          )}
        >
          <Table size={14} />
          Tabla
        </Button>
      </div>
    </div>
  );
}
