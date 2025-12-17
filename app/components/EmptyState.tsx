'use client';

import { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Action {
  label: string;
  onClick: () => void;
  variant?: 'default' | 'outline' | 'ghost';
  icon?: LucideIcon;
}

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  steps?: string[];
  primaryAction?: Action;
  secondaryAction?: Action;
  className?: string;
  illustration?: 'catalog' | 'search' | 'upload' | 'custom';
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  steps,
  primaryAction,
  secondaryAction,
  className,
  illustration,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-16 px-4',
        className
      )}
    >
      {/* Icon o Illustration */}
      <div className="mb-6">
        {Icon && !illustration && (
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-sky-100 to-blue-100 rounded-full flex items-center justify-center shadow-md shadow-blue-100/60">
            <Icon className="w-12 h-12 text-sky-600" />
          </div>
        )}

        {illustration === 'catalog' && <CatalogIllustration />}
        {illustration === 'search' && <SearchIllustration />}
        {illustration === 'upload' && <UploadIllustration />}
      </div>

      {/* Content */}
      <div className="max-w-md space-y-4">
        <h3 className="text-2xl font-semibold text-slate-900">{title}</h3>

        {description && (
          <p className="text-slate-600 text-lg leading-relaxed">{description}</p>
        )}

        {/* Steps list */}
        {steps && steps.length > 0 && (
          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
            <ol className="text-left space-y-3">
              {steps.map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-sky-500 text-white text-sm font-semibold flex items-center justify-center">
                    {index + 1}
                  </span>
                  <span className="text-slate-700 pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Actions */}
        {(primaryAction || secondaryAction) && (
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
            {primaryAction && (
              <Button
                onClick={primaryAction.onClick}
                variant={primaryAction.variant || 'default'}
                size="lg"
                className={cn(
                  !primaryAction.variant &&
                    'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white shadow-md'
                )}
              >
                {primaryAction.icon && (
                  <primaryAction.icon className="mr-2" size={20} />
                )}
                {primaryAction.label}
              </Button>
            )}

            {secondaryAction && (
              <Button
                onClick={secondaryAction.onClick}
                variant={secondaryAction.variant || 'outline'}
                size="lg"
              >
                {secondaryAction.icon && (
                  <secondaryAction.icon className="mr-2" size={20} />
                )}
                {secondaryAction.label}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Ilustraciones SVG simples y modernas

function CatalogIllustration() {
  return (
    <svg
      className="w-32 h-32 mx-auto"
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background circle */}
      <circle cx="100" cy="100" r="90" fill="#E0F2FE" opacity="0.5" />

      {/* Document stack */}
      <rect
        x="60"
        y="70"
        width="80"
        height="90"
        rx="8"
        fill="white"
        stroke="#0EA5E9"
        strokeWidth="3"
      />
      <rect
        x="55"
        y="75"
        width="80"
        height="90"
        rx="8"
        fill="white"
        stroke="#38BDF8"
        strokeWidth="2"
      />
      <rect
        x="50"
        y="80"
        width="80"
        height="90"
        rx="8"
        fill="white"
        stroke="#0EA5E9"
        strokeWidth="3"
      />

      {/* Lines on document */}
      <line x1="65" y1="95" x2="105" y2="95" stroke="#CBD5E1" strokeWidth="2" />
      <line x1="65" y1="105" x2="115" y2="105" stroke="#CBD5E1" strokeWidth="2" />
      <line x1="65" y1="115" x2="95" y2="115" stroke="#CBD5E1" strokeWidth="2" />

      {/* Image placeholder */}
      <rect x="65" y="125" width="30" height="30" rx="4" fill="#E0F2FE" />
      <circle cx="75" cy="135" r="3" fill="#0EA5E9" />
      <path d="M 65 150 L 75 140 L 85 145 L 95 135" stroke="#0EA5E9" strokeWidth="2" fill="none" />
    </svg>
  );
}

function SearchIllustration() {
  return (
    <svg
      className="w-32 h-32 mx-auto"
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="100" cy="100" r="90" fill="#E0F2FE" opacity="0.5" />
      <circle
        cx="90"
        cy="85"
        r="35"
        fill="white"
        stroke="#0EA5E9"
        strokeWidth="4"
      />
      <line
        x1="115"
        y1="110"
        x2="140"
        y2="135"
        stroke="#0EA5E9"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function UploadIllustration() {
  return (
    <svg
      className="w-32 h-32 mx-auto"
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="100" cy="100" r="90" fill="#E0F2FE" opacity="0.5" />
      <path
        d="M 100 60 L 100 120 M 100 60 L 80 80 M 100 60 L 120 80"
        stroke="#0EA5E9"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="60"
        y="120"
        width="80"
        height="30"
        rx="6"
        fill="white"
        stroke="#0EA5E9"
        strokeWidth="3"
      />
    </svg>
  );
}
