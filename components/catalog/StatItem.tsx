import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatItemProps {
  icon: LucideIcon;
  value: number | string;
  label: string;
  variant?: 'default' | 'primary' | 'success';
  className?: string;
}

export function StatItem({
  icon: Icon,
  value,
  label,
  variant = 'default',
  className,
}: StatItemProps) {
  const variantStyles = {
    default: 'text-slate-400',
    primary: 'text-sky-500',
    success: 'text-emerald-500',
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Icon size={16} className={variantStyles[variant]} />
      <span className="font-semibold text-slate-900">{value}</span>
      <span className="text-sm text-slate-600">{label}</span>
    </div>
  );
}
