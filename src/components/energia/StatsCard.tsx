import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  color?: 'green' | 'cyan' | 'yellow' | 'orange' | 'red' | 'purple';
}

const colorClasses = {
  green: {
    wrapper: 'border-primary/30 bg-primary/5',
    icon: 'text-primary bg-primary/20',
    value: 'text-primary',
    glow: 'bg-primary/20',
  },
  cyan: {
    wrapper: 'border-accent/30 bg-accent/5',
    icon: 'text-accent bg-accent/20',
    value: 'text-accent',
    glow: 'bg-accent/20',
  },
  yellow: {
    wrapper: 'border-warning/30 bg-warning/5',
    icon: 'text-warning bg-warning/20',
    value: 'text-warning',
    glow: 'bg-warning/20',
  },
  orange: {
    wrapper: 'border-warning/30 bg-warning/5',
    icon: 'text-warning bg-warning/20',
    value: 'text-warning',
    glow: 'bg-warning/20',
  },
  red: {
    wrapper: 'border-destructive/30 bg-destructive/5',
    icon: 'text-destructive bg-destructive/20',
    value: 'text-destructive',
    glow: 'bg-destructive/20',
  },
  purple: {
    wrapper: 'border-[hsl(270_70%_55%)]/30 bg-[hsl(270_70%_55%)]/5',
    icon: 'text-[hsl(270_70%_55%)] bg-[hsl(270_70%_55%)]/20',
    value: 'text-[hsl(270_70%_55%)]',
    glow: 'bg-[hsl(270_70%_55%)]/20',
  },
};

export function StatsCard({
  title,
  value,
  unit,
  icon,
  color = 'green',
}: StatsCardProps) {
  const colors = colorClasses[color];
  
  return (
    <div className={cn(
      'relative overflow-hidden rounded-xl border p-4 transition-all hover:shadow-card-hover',
      colors.wrapper
    )}>
      {/* Background glow */}
      <div className={cn(
        'absolute -right-4 -top-4 h-24 w-24 rounded-full blur-2xl',
        colors.glow
      )} />
      
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{title}</span>
          <div className={cn('rounded-lg p-2', colors.icon)}>
            {icon}
          </div>
        </div>
        
        <div className="mt-2 flex items-baseline gap-1">
          <span className={cn('font-display text-3xl font-bold', colors.value)}>{value}</span>
          {unit && (
            <span className="font-mono text-sm text-muted-foreground">{unit}</span>
          )}
        </div>
      </div>
    </div>
  );
}
