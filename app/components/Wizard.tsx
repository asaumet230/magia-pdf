'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface WizardStep {
  id: string;
  label: string;
  icon: LucideIcon;
  description?: string;
}

interface WizardProps {
  steps: WizardStep[];
  currentStep: number;
  onStepClick?: (stepIndex: number) => void;
  allowSkip?: boolean;
  className?: string;
}

export function Wizard({
  steps,
  currentStep,
  onStepClick,
  allowSkip = false,
  className,
}: WizardProps) {
  const handleStepClick = (index: number) => {
    if (!onStepClick) return;

    // Si allowSkip es false, solo permitir ir a pasos completados o el siguiente
    if (!allowSkip && index > currentStep) return;

    onStepClick(index);
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Desktop: Horizontal stepper */}
      <div className="hidden md:block">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;
            const isClickable = allowSkip || index <= currentStep;

            return (
              <div key={step.id} className="flex items-center flex-1 last:flex-none">
                {/* Step */}
                <button
                  onClick={() => handleStepClick(index)}
                  disabled={!isClickable}
                  className={cn(
                    'flex flex-col items-center gap-2 transition-all group',
                    isClickable && 'cursor-pointer hover:opacity-80',
                    !isClickable && 'cursor-not-allowed opacity-50'
                  )}
                >
                  {/* Circle */}
                  <div
                    className={cn(
                      'w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all',
                      isCompleted &&
                        'bg-emerald-500 border-emerald-500 text-white',
                      isCurrent &&
                        'bg-sky-500 border-sky-500 text-white shadow-lg shadow-sky-200',
                      !isCompleted &&
                        !isCurrent &&
                        'bg-white border-slate-300 text-slate-400'
                    )}
                  >
                    {isCompleted ? (
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                    ) : (
                      <Icon size={20} />
                    )}
                  </div>

                  {/* Label */}
                  <div className="text-center">
                    <p
                      className={cn(
                        'text-sm font-medium transition-colors',
                        isCurrent && 'text-slate-900',
                        isCompleted && 'text-emerald-700',
                        !isCompleted && !isCurrent && 'text-slate-500'
                      )}
                    >
                      {step.label}
                    </p>
                    {step.description && isCurrent && (
                      <p className="text-xs text-slate-600 mt-1">
                        {step.description}
                      </p>
                    )}
                  </div>
                </button>

                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="flex-1 h-0.5 mx-4 relative">
                    <div className="absolute inset-0 bg-slate-200" />
                    <div
                      className={cn(
                        'absolute inset-0 transition-all duration-300',
                        index < currentStep
                          ? 'bg-emerald-500 w-full'
                          : 'bg-slate-200 w-0'
                      )}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile: Vertical compact stepper */}
      <div className="md:hidden">
        <div className="space-y-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;

            return (
              <div key={step.id} className="flex items-start gap-3">
                {/* Step indicator */}
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all',
                      isCompleted &&
                        'bg-emerald-500 border-emerald-500 text-white',
                      isCurrent &&
                        'bg-sky-500 border-sky-500 text-white shadow-lg',
                      !isCompleted &&
                        !isCurrent &&
                        'bg-white border-slate-300 text-slate-400'
                    )}
                  >
                    {isCompleted ? (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                    ) : (
                      <Icon size={18} />
                    )}
                  </div>

                  {/* Vertical line */}
                  {index < steps.length - 1 && (
                    <div className="w-0.5 h-8 mt-2 relative">
                      <div className="absolute inset-0 bg-slate-200" />
                      {index < currentStep && (
                        <div className="absolute inset-0 bg-emerald-500" />
                      )}
                    </div>
                  )}
                </div>

                {/* Step content */}
                <div className="flex-1 pt-2">
                  <p
                    className={cn(
                      'font-medium text-sm',
                      isCurrent && 'text-slate-900',
                      isCompleted && 'text-emerald-700',
                      !isCompleted && !isCurrent && 'text-slate-500'
                    )}
                  >
                    {step.label}
                  </p>
                  {step.description && isCurrent && (
                    <p className="text-xs text-slate-600 mt-1">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress indicator */}
      <div className="mt-6">
        <div className="flex items-center justify-between text-sm text-slate-600 mb-2">
          <span>
            Paso {currentStep + 1} de {steps.length}
          </span>
          <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-500 ease-out"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
