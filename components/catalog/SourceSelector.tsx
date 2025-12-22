'use client';

import Image from 'next/image';
import { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface SourceOption {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
  status?: 'connected' | 'syncing';
  description: string;
  setupTime?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  isPremium?: boolean;
  disabled?: boolean;
  imagePath?: string;
}

interface SourceSelectorProps {
  title?: string;
  subtitle?: string;
  options: SourceOption[];
  onSelect: (sourceId: string) => void;
  selectedId?: string;
  className?: string;
}

export function SourceSelector({
  title = '¿De dónde vienen tus productos?',
  subtitle,
  options,
  onSelect,
  selectedId,
  className,
}: SourceSelectorProps) {
  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="text-center space-y-2 mb-10">
        <h2 className="text-3xl md:text-4xl font-semibold text-slate-900">
          {title}
        </h2>
        {subtitle && (
          <p className="text-slate-600 text-lg">{subtitle}</p>
        )}
      </div>

      {/* Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {options.map((option) => (
          <SourceCard
            key={option.id}
            option={option}
            isSelected={selectedId === option.id}
            onSelect={() => onSelect(option.id)}
          />
        ))}
      </div>
    </div>
  );
}

interface SourceCardProps {
  option: SourceOption;
  isSelected: boolean;
  onSelect: () => void;
}

function SourceCard({ option, isSelected, onSelect }: SourceCardProps) {
  const Icon = option.icon;
  const isConnected = option.status === 'connected';
  const isSyncing = option.status === 'syncing';

  const difficultyColors = {
    easy: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    medium: 'text-amber-600 bg-amber-50 border-amber-200',
    hard: 'text-red-600 bg-red-50 border-red-200',
  };

  const difficultyLabels = {
    easy: 'Fácil',
    medium: 'Medio',
    hard: 'Avanzado',
  };

  return (
    <button
      onClick={onSelect}
      disabled={option.disabled}
      className={cn(
        'relative group rounded-3xl p-7 md:p-9 border-2 transition-all duration-300 text-left',
        'hover:shadow-[0_26px_60px_rgba(15,23,42,0.12)] hover:-translate-y-2',
        'focus:outline-none focus:ring-4 focus:ring-sky-100',
        'disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:transform-none',
        isSelected
          ? 'border-sky-500 bg-linear-to-br from-sky-50 via-white to-white shadow-[0_24px_70px_rgba(59,130,246,0.18)] ring-1 ring-sky-500'
          : isConnected
            ? 'border-emerald-300 bg-linear-to-br from-emerald-50 via-white to-white hover:border-emerald-500 shadow-[0_18px_50px_rgba(16,185,129,0.2)]'
            : isSyncing
              ? 'border-sky-300 bg-linear-to-br from-sky-50 via-white to-white hover:border-sky-500 shadow-[0_18px_50px_rgba(59,130,246,0.2)]'
              : 'border-sky-200 bg-linear-to-br from-white via-white to-slate-50 hover:border-sky-400 shadow-[0_18px_50px_rgba(15,23,42,0.08)]'
      )}
    >
      {/* Badge de estado */}
      {option.badge && (
        <div className="absolute top-4 right-4">
          <Badge
            variant="secondary"
            className={cn(
              'text-xs font-semibold',
              option.badge === 'Más popular' && 'bg-sky-600 text-white',
              option.badge === 'Beta' && 'bg-amber-500 text-white',
              option.badge === 'Nuevo' && 'bg-emerald-500 text-white',
              option.badge?.startsWith('Sincronizando') &&
                'bg-sky-100 text-sky-800 border border-sky-500',
              option.badge === 'Conectado' &&
                'bg-emerald-100 text-emerald-800 border border-emerald-500'
            )}
          >
            {option.badge}
          </Badge>
        </div>
      )}

      {/* Premium badge */}
      {option.isPremium && (
        <div className="absolute top-4 right-4">
          <Badge className="bg-linear-to-r from-amber-500 to-orange-500 text-white text-xs font-semibold">
            Premium
          </Badge>
        </div>
      )}

      {/* Icon or Image */}
      <div
        className={cn(
          'w-16 h-16 rounded-2xl flex items-center justify-center mb-5 transition-colors overflow-hidden',
          isSelected
            ? 'bg-sky-500 text-white'
            : 'bg-slate-100/80 text-slate-700 group-hover:bg-sky-100 group-hover:text-sky-600'
        )}
      >
        {option.imagePath ? (
          <div className="relative w-full h-full p-3">
            <Image
              src={option.imagePath}
              alt={option.label}
              fill
              className="object-contain"
            />
          </div>
        ) : (
          <Icon size={28} />
        )}
      </div>

      {/* Content */}
      <div className="space-y-3">
        <h3
          className={cn(
            'text-xl font-bold text-slate-900 transition-colors',
            isConnected
              ? 'group-hover:text-emerald-600'
              : isSyncing
                ? 'group-hover:text-sky-600'
                : 'group-hover:text-sky-600'
          )}
        >
          {option.label}
        </h3>
        <p className="text-base text-slate-700 leading-relaxed font-medium min-h-13">
          {option.description}
        </p>

        {/* Metadata */}
        <div className="flex flex-wrap gap-2 pt-2">
          {option.setupTime && (
            <span className="inline-flex items-center text-xs text-slate-600 bg-slate-100/80 rounded-full px-2.5 py-1">
              ⏱️ {option.setupTime}
            </span>
          )}
          {option.difficulty && (
            <span
              className={cn(
                'inline-flex items-center text-xs rounded-full px-2.5 py-1 border',
                difficultyColors[option.difficulty]
              )}
            >
              {difficultyLabels[option.difficulty]}
            </span>
          )}
        </div>
      </div>

      {/* Selected indicator */}
      {isSelected && (
        <div className="absolute top-0 right-0 w-6 h-6 bg-sky-500 rounded-bl-lg rounded-tr-xl flex items-center justify-center">
          <svg
            className="w-4 h-4 text-white"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
      )}

      {/* Disabled overlay */}
      {option.disabled && (
        <div className="absolute inset-0 bg-white/70 rounded-2xl flex items-center justify-center">
          <span className="text-sm font-medium text-slate-600">Próximamente</span>
        </div>
      )}
    </button>
  );
}
