import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

// Single Responsibility: Muestra estado de error
export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-4">
      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
        <AlertCircle className="w-8 h-8 text-red-600" />
      </div>

      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold text-gray-900">Error al scrapear</h3>
        <p className="text-sm text-gray-600 max-w-md">{message}</p>
      </div>

      {onRetry && (
        <Button onClick={onRetry} variant="outline">
          Intentar nuevamente
        </Button>
      )}
    </div>
  );
}
