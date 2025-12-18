import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
}

// Single Responsibility: Muestra estado de carga
export function LoadingState({ message = 'Scrapeando productos...' }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-4">
      <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
      <p className="text-gray-600 font-medium">{message}</p>
      <p className="text-sm text-gray-400">Esto puede tomar unos segundos</p>
    </div>
  );
}
