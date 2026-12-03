import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 disabled:pointer-events-none disabled:opacity-40 cursor-pointer active:scale-[0.98]',
  {
    variants: {
      variant: {
        default: 'bg-white text-slate-950 hover:bg-amber-200 shadow-sm font-semibold',
        editorial:
          'border border-white/25 bg-white/[0.04] text-white hover:bg-white hover:text-slate-950 rounded-md px-4',
        amber:
          'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-semibold hover:brightness-110 shadow-[0_0_24px_rgba(251,191,36,0.28)]',
        outline:
          'border border-white/15 bg-white/[0.03] text-slate-200 hover:bg-white/10 hover:text-white',
        ghost: 'text-slate-300 hover:bg-white/10 hover:text-white',
        destructive: 'bg-rose-500/90 text-white hover:bg-rose-500',
      },
      size: {
        default: 'h-8 px-3.5 py-1.5',
        sm: 'h-7 px-2.5 text-[11px]',
        lg: 'h-10 px-5 text-xs',
        icon: 'h-8 w-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = 'Button';
