import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Button class-variance-authority recipe.
 *
 * Lives in its own module so `button.tsx` exports ONLY the React component —
 * required by the `react-refresh/only-export-components` rule for HMR.
 */
export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium',
    'transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-app',
    'disabled:pointer-events-none disabled:opacity-60',
  ].join(' '),
  {
    variants: {
      variant: {
        primary: 'bg-primary text-[var(--primary-foreground)] hover:bg-primary-hover',
        secondary: 'border border-border bg-card text-text-main hover:bg-hover',
        ghost: 'text-text-main hover:bg-hover',
        danger: 'bg-danger text-white hover:opacity-90',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-9 px-3',
        md: 'h-11 px-5',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
