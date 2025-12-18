'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrapeResult } from '@/interfaces/product';

interface SuccessHeaderProps {
  result: ScrapeResult;
  onReset: () => void;
}

export function SuccessHeader({ result, onReset }: SuccessHeaderProps) {
  return (
    <div className="bg-white/95 rounded-2xl shadow-lg p-6 mb-8 border border-slate-200">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">
            Productos encontrados
          </h2>
          <div className="flex items-center gap-3">
            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
              {result.totalFound} productos
            </Badge>
            {result.platform && (
              <Badge variant="outline" className="capitalize">
                {result.platform}
              </Badge>
            )}
          </div>
        </div>
        <Button onClick={onReset} variant="outline">
          Nueva búsqueda
        </Button>
      </div>
    </div>
  );
}
