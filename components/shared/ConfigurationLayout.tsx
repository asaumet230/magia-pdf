import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

interface ConfigurationLayoutProps {
  badgeLabel: string;
  badgeIcon?: ReactNode;
  badgeClassName?: string;
  title: string;
  description: string;
  backLabel: string;
  onBack: () => void;
  children: ReactNode;
}

interface ConfigurationCardProps {
  children: ReactNode;
  className?: string;
}

interface ConfigurationStep {
  title: string;
  description: ReactNode;
}

interface ConfigurationStepsProps {
  title: string;
  icon?: ReactNode;
  steps: ConfigurationStep[];
  footer?: ReactNode;
  className?: string;
}

interface ConfigurationVideoProps {
  title: string;
  icon?: ReactNode;
  description?: string;
  helperText?: string;
  videoUrl?: string;
  videoTitle?: string;
  className?: string;
}

export function ConfigurationLayout({
  badgeLabel,
  badgeIcon,
  badgeClassName,
  title,
  description,
  backLabel,
  onBack,
  children,
}: ConfigurationLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px]" />

      <div className="relative z-10 container mx-auto px-4 py-10 max-w-4xl">
        <div className="mb-8 rounded-3xl bg-white/95 border border-slate-200 shadow-[0_20px_80px_rgba(59,130,246,0.08)] p-6 sm:p-8 relative">
          <Button
            onClick={onBack}
            className="gap-2 bg-sky-100 text-sky-800 border border-sky-200 shadow-sm hover:bg-sky-200 absolute top-4 right-4"
          >
            <ArrowLeft size={16} />
            {backLabel}
          </Button>
          <div className="space-y-3 pr-24 sm:pr-32">
            <div
              className={cn(
                'inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200',
                badgeClassName
              )}
            >
              {badgeIcon}
              {badgeLabel}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
              {title}
            </h1>
            <p className="text-slate-600 max-w-2xl">{description}</p>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}

export function ConfigurationLoading({
  title,
  message = 'Cargando configuración...',
  description,
  steps,
  icon,
  progress,
  onExit,
  exitLabel = 'Salir',
}: {
  title?: string;
  message?: string;
  description?: string;
  steps?: string[];
  icon?: ReactNode;
  progress?: number;
  onExit?: () => void;
  exitLabel?: string;
}) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px]" />
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-3xl rounded-[32px] bg-white/95 border border-slate-200 shadow-[0_30px_80px_rgba(15,23,42,0.14)] p-10 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-sky-100 text-sky-600">
            {icon}
          </div>
          {title && (
            <h2 className="text-3xl font-bold text-slate-900 mb-3">{title}</h2>
          )}
          <p className="text-slate-600 text-lg">{message}</p>
          {description && (
            <p className="text-sm text-slate-500 mt-3">{description}</p>
          )}
          {typeof progress === 'number' && (
            <div className="mt-7">
              <div className="flex items-center justify-between text-base text-slate-600 mb-3">
                <span className="font-bold text-slate-800">Progreso</span>
                <span className="font-bold text-slate-800">
                  {Math.min(Math.max(progress, 0), 100)}%
                </span>
              </div>
              <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden shadow-inner">
                <div
                  className="h-full rounded-full bg-linear-to-r from-sky-500 via-blue-500 to-indigo-500 transition-all duration-700"
                  style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
                />
              </div>
            </div>
          )}
          {steps && steps.length > 0 && (
            <div className="mt-7 grid gap-4 text-left text-base text-slate-700">
              {steps.map((step) => (
                <div key={step} className="flex items-start gap-3">
                  <span className="mt-2 h-2.5 w-2.5 rounded-full bg-sky-500" />
                  <span className="font-medium">{step}</span>
                </div>
              ))}
            </div>
          )}
          {onExit && (
            <div className="mt-6">
              <Button
                onClick={onExit}
                className="bg-sky-100 text-sky-800 border border-sky-200 hover:bg-sky-200"
              >
                {exitLabel}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ConfigurationCard({ children, className }: ConfigurationCardProps) {
  return (
    <div
      className={cn(
        'bg-white/95 rounded-3xl border border-slate-200 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]',
        className
      )}
    >
      {children}
    </div>
  );
}

export function ConfigurationSteps({
  title,
  icon,
  steps,
  footer,
  className,
}: ConfigurationStepsProps) {
  return (
    <ConfigurationCard className={className}>
      <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
        {icon}
        {title}
      </h2>

      <div className="space-y-5 text-slate-700">
        {steps.map((step, index) => (
          <div className="flex gap-3" key={step.title}>
            <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center shrink-0 font-semibold text-sky-700 text-base">
              {index + 1}
            </div>
            <div>
              <p className="font-semibold text-slate-800 mb-1">{step.title}</p>
              <div className="text-base text-slate-700 leading-relaxed">
                {step.description}
              </div>
            </div>
          </div>
        ))}
      </div>

      {footer && <div className="mt-4">{footer}</div>}
    </ConfigurationCard>
  );
}

export function ConfigurationVideo({
  title,
  icon,
  description,
  helperText,
  videoUrl,
  videoTitle,
  className,
}: ConfigurationVideoProps) {
  return (
    <ConfigurationCard className={className}>
      <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
        {icon}
        {title}
      </h2>

      {description && <p className="text-base text-slate-600 mb-4">{description}</p>}

      <div className="aspect-video bg-slate-100 rounded-xl flex items-center justify-center border border-slate-200 overflow-hidden">
        {videoUrl ? (
          <iframe
            title={videoTitle || title}
            src={videoUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="text-center px-6">
            <p className="text-slate-600 text-sm">
              Agrega la URL del video para mostrar el tutorial aqui.
            </p>
          </div>
        )}
      </div>

      {helperText && (
        <p className="text-xs text-slate-500 mt-3 text-center">{helperText}</p>
      )}
    </ConfigurationCard>
  );
}
