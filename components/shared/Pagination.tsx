import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

// Single Responsibility: Solo maneja la paginación
export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  const handlePrevious = () => {
    if (canGoPrevious) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      onPageChange(currentPage + 1);
    }
  };

  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mt-8">
      <Button
        variant="outline"
        size="default"
        onClick={handlePrevious}
        disabled={!canGoPrevious}
        className="gap-2 border-2 border-slate-300 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-400 shadow-sm shadow-slate-200/60 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200"
      >
        <ChevronLeft size={16} />
        Anterior
      </Button>

      <div className="inline-flex items-center gap-2 rounded-full border-2 border-slate-300 bg-white px-4 py-1.5 text-sm font-semibold text-slate-600 whitespace-nowrap shadow-sm shadow-slate-200/60">
        Página <span className="text-sky-600">{currentPage}</span>
        <span className="text-slate-400">de</span>
        <span className="text-slate-500">{totalPages}</span>
      </div>

      <Button
        variant="outline"
        size="default"
        onClick={handleNext}
        disabled={!canGoNext}
        className="gap-2 border-2 border-slate-300 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-400 shadow-sm shadow-slate-200/60 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200"
      >
        Siguiente
        <ChevronRight size={16} />
      </Button>
    </div>
  );
}
