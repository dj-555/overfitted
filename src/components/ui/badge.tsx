import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono-tech text-[10px] font-medium tracking-wide transition-colors',
  {
    variants: {
      variant: {
        default: 'border-white/15 bg-white/[0.06] text-slate-200',
        amber: 'border-amber-400/35 bg-amber-400/15 text-amber-200',
        cyan: 'border-cyan-400/35 bg-cyan-400/15 text-cyan-200',
        emerald: 'border-emerald-400/35 bg-emerald-400/15 text-emerald-200',
        rose: 'border-rose-400/35 bg-rose-400/15 text-rose-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
