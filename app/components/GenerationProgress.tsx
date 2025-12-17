'use client';

import { Loader2, CheckCircle2, Clock, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ProgressStep {
  label: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress?: number;
  errorMessage?: string;
}

interface GenerationProgressProps {
  status: 'processing' | 'completed' | 'error';
  steps: ProgressStep[];
  estimatedTime?: number;
  elapsedTime?: number;
  onCancel?: () => void;
  className?: string;
}

export function GenerationProgress({
  status,
  steps,
  estimatedTime,
  elapsedTime,
  onCancel,
  className,
}: GenerationProgressProps) {
  // Calcular progreso total
  const totalProgress = steps.reduce((acc, step) => {
    if (step.status === 'completed') return acc + 100;
    if (step.status === 'processing') return acc + (step.progress || 0);
    return acc;
  }, 0) / steps.length;

  return (
    <div
      className={cn(
        'bg-white rounded-2xl shadow-lg p-8 border border-slate-200',
        className
      )}
    >
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-sky-100 to-blue-100 mb-4">
          {status === 'processing' && (
            <Loader2 className="w-8 h-8 text-sky-600 animate-spin" />
          )}
          {status === 'completed' && (
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          )}
          {status === 'error' && (
            <X className="w-8 h-8 text-red-600" />
          )}
        </div>

        <h3 className="text-2xl font-semibold text-slate-900 mb-2">
          {status === 'processing' && 'Generando tu catálogo...'}
          {status === 'completed' && '¡Catálogo listo!'}
          {status === 'error' && 'Error en la generación'}
        </h3>

        {status === 'processing' && estimatedTime && (
          <div className="flex items-center justify-center gap-2 text-slate-600">
            <Clock size={16} />
            <span className="text-sm">
              Tiempo estimado: {estimatedTime} segundos
              {elapsedTime && ` (transcurridos: ${elapsedTime}s)`}
            </span>
          </div>
        )}
      </div>

      {/* Progress Bar Global */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm text-slate-600 mb-2">
          <span>Progreso total</span>
          <span className="font-semibold">{Math.round(totalProgress)}%</span>
        </div>
        <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full transition-all duration-500 ease-out rounded-full',
              status === 'completed' && 'bg-emerald-500',
              status === 'processing' && 'bg-gradient-to-r from-sky-500 to-blue-600',
              status === 'error' && 'bg-red-500'
            )}
            style={{ width: `${totalProgress}%` }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4 mb-6">
        {steps.map((step, index) => (
          <StepItem key={index} step={step} index={index} />
        ))}
      </div>

      {/* Actions */}
      {status === 'processing' && onCancel && (
        <div className="flex justify-center pt-4 border-t border-slate-200">
          <Button
            onClick={onCancel}
            variant="outline"
            className="text-slate-600 hover:text-red-600 hover:border-red-300"
          >
            Cancelar generación
          </Button>
        </div>
      )}
    </div>
  );
}

interface StepItemProps {
  step: ProgressStep;
  index: number;
}

function StepItem({ step, index }: StepItemProps) {
  return (
    <div className="flex items-start gap-3">
      {/* Icon */}
      <div className="flex-shrink-0 mt-1">
        {step.status === 'completed' && (
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
        )}
        {step.status === 'processing' && (
          <Loader2 className="w-5 h-5 text-sky-600 animate-spin" />
        )}
        {step.status === 'pending' && (
          <div className="w-5 h-5 rounded-full border-2 border-slate-300 bg-white" />
        )}
        {step.status === 'error' && (
          <X className="w-5 h-5 text-red-600" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <p
            className={cn(
              'text-sm font-medium',
              step.status === 'completed' && 'text-emerald-700',
              step.status === 'processing' && 'text-sky-700',
              step.status === 'pending' && 'text-slate-500',
              step.status === 'error' && 'text-red-700'
            )}
          >
            {step.label}
          </p>

          {step.status === 'processing' && step.progress !== undefined && (
            <span className="text-xs font-semibold text-sky-600">
              {step.progress}%
            </span>
          )}
        </div>

        {/* Step progress bar */}
        {step.status === 'processing' && step.progress !== undefined && (
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-300"
              style={{ width: `${step.progress}%` }}
            />
          </div>
        )}

        {/* Error message */}
        {step.status === 'error' && step.errorMessage && (
          <p className="text-xs text-red-600 mt-1">{step.errorMessage}</p>
        )}
      </div>
    </div>
  );
}
