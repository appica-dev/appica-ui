'use client'

import * as React from 'react'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn, focusableProps } from '../../internal/utils'

const backgroundLayer = [
  'before:pointer-events-none',
  'before:absolute',
  'before:inset-0',
  'before:-z-1',
  'before:rounded-[inherit]',
  '[a,button]:before:transition-[opacity,background-color,border-color,backdrop-filter]',
  '[a,button]:before:duration-250',
  'motion-reduce:[a,button]:before:transition-none',
]

const badgeVariants = cva(
  'relative isolate inline-flex shrink-0 items-center justify-center rounded-full whitespace-nowrap outline-offset-1 select-none [&_svg]:shrink-0 [a,button]:transform-gpu [a,button]:cursor-pointer [a,button]:transition [a,button]:duration-250 [a,button]:ease-spring [a,button]:not-data-popup-open:active:translate-y-px [a,button]:not-data-popup-open:active:scale-[0.97] [a,button]:not-data-popup-open:active:duration-100 [a,button]:not-data-popup-open:active:ease-in-out motion-reduce:[a,button]:transition-none',
  {
    variants: {
      variant: {
        primary: cn(
          backgroundLayer,
          'bg-primary text-primary-foreground outline-ring-primary [a,button]:before:bg-[radial-gradient(138.15%_78.13%_at_52.05%_50%,var(--primary)_0%,var(--primary-muted)_75%)] [a,button]:before:opacity-0',
          '[a,button]:hover:before:opacity-100',
          '[a,button]:data-pressed:before:opacity-100',
          '[a,button]:data-popup-open:before:opacity-100',
        ),
        'primary-outline': cn(
          backgroundLayer,
          'text-primary before:border before:border-primary outline-ring-primary',
          '[a,button]:hover:before:bg-primary [a,button]:hover:text-primary-foreground',
          '[a,button]:data-pressed:before:bg-primary [a,button]:data-pressed:text-primary-foreground',
          '[a,button]:data-popup-open:before:bg-primary [a,button]:data-popup-open:text-primary-foreground',
        ),
        secondary: cn(
          backgroundLayer,
          'bg-secondary-muted text-secondary-foreground outline-ring-secondary [a,button]:before:bg-[radial-gradient(138.15%_78.13%_at_52.05%_50%,var(--secondary)_0%,var(--secondary-muted)_95%)] [a,button]:before:opacity-0',
          '[a,button]:hover:before:opacity-100',
          '[a,button]:data-pressed:before:opacity-100',
          '[a,button]:data-popup-open:before:opacity-100',
        ),
        soft: cn(
          backgroundLayer,
          'text-foreground-intense before:bg-background-muted [a,button]:before:border [a,button]:before:border-transparent outline-ring',
          'data-[slot=breadcrumb-link]:not-data-active:text-foreground-muted data-[slot=breadcrumb-link]:hover:text-foreground-intense',
          '[a,button]:hover:before:bg-background-subtle [a,button]:hover:before:border-border [a,button]:hover:before:backdrop-blur-md',
          '[a,button]:data-pressed:before:bg-background-subtle [a,button]:data-pressed:before:border-border [a,button]:data-pressed:before:backdrop-blur-md',
          '[a,button]:data-popup-open:before:bg-background-subtle [a,button]:data-popup-open:before:border-border [a,button]:data-popup-open:before:backdrop-blur-md',
          'data-active:before:bg-background-subtle data-active:border data-active:before:border-border data-active:before:backdrop-blur-md',
        ),
        outline: cn(
          backgroundLayer,
          'bg-background text-foreground-intense before:bg-background before:border-border before:border outline-ring',
          'data-[slot=breadcrumb-link]:not-data-active:text-foreground-muted data-[slot=breadcrumb-link]:hover:text-foreground-intense',
          '[a,button]:hover:before:bg-background-subtle [a,button]:hover:before:border-border-strong',
          '[a,button]:data-pressed:before:bg-background-subtle [a,button]:data-pressed:before:border-border-strong',
          '[a,button]:data-popup-open:before:bg-background-subtle [a,button]:data-popup-open:before:border-border-strong',
          'data-active:before:bg-background-subtle data-active:before:border-border-strong',
        ),
        error: cn(
          backgroundLayer,
          'bg-error-muted text-error-foreground outline-ring-error [a,button]:before:bg-[radial-gradient(138.15%_78.13%_at_52.05%_50%,var(--error-muted)_0%,rgba(255,255,255,.5)_95%)] [a,button]:before:opacity-0',
          '[a,button]:hover:before:opacity-100',
          '[a,button]:data-pressed:before:opacity-100',
          '[a,button]:data-popup-open:before:opacity-100',
        ),
        success: cn(
          backgroundLayer,
          'bg-success-muted text-success-foreground outline-ring-success [a,button]:before:bg-[radial-gradient(138.15%_78.13%_at_52.05%_50%,var(--success-muted)_0%,rgba(255,255,255,.5)_95%)] [a,button]:before:opacity-0',
          '[a,button]:hover:before:opacity-100',
          '[a,button]:data-pressed:before:opacity-100',
          '[a,button]:data-popup-open:before:opacity-100',
        ),
        warning: cn(
          backgroundLayer,
          'bg-warning-muted text-warning-foreground outline-ring-warning [a,button]:before:bg-[radial-gradient(138.15%_78.13%_at_52.05%_50%,var(--warning-muted)_0%,rgba(255,255,255,.5)_95%)] [a,button]:before:opacity-0',
          '[a,button]:hover:before:opacity-100',
          '[a,button]:data-pressed:before:opacity-100',
          '[a,button]:data-popup-open:before:opacity-100',
        ),
        info: cn(
          backgroundLayer,
          'bg-info-muted text-info-foreground outline-ring-info [a,button]:before:bg-[radial-gradient(138.15%_78.13%_at_52.05%_50%,var(--info-muted)_0%,rgba(255,255,255,.5)_95%)] [a,button]:before:opacity-0',
          '[a,button]:hover:before:opacity-100',
          '[a,button]:data-pressed:before:opacity-100',
          '[a,button]:data-popup-open:before:opacity-100',
        ),
        light: cn(
          backgroundLayer,
          'text-white before:bg-white/10 before:border-white/10 before:border before:backdrop-blur-md outline-ring-light',
          '[a,button]:hover:before:bg-white/15 [a,button]:hover:before:border-white/15',
          '[a,button]:data-pressed:before:bg-white/15 [a,button]:data-pressed:before:border-white/15',
          '[a,button]:data-popup-open:before:bg-white/15 [a,button]:data-popup-open:before:border-white/15',
          'data-active:before:bg-white/15 data-active:before:border-white/15',
        ),
      },
      size: {
        xs: "h-4 w-fit gap-0.5 px-1.5 text-[.625rem] has-data-[icon=end]:pe-1.25 has-data-[icon=start]:ps-1.25 [&_svg:not([class*='size-'])]:size-2.5 [&_svg:not([class*='stroke-'])]:stroke-2",
        sm: "h-5 w-fit gap-0.5 px-2 text-xs has-data-[icon=end]:pe-1.5 has-data-[icon=start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3 [&_svg:not([class*='stroke-'])]:stroke-[1.85]",
        md: "h-6 w-fit gap-0.75 px-2.5 text-xs has-data-[icon=end]:pe-1.75 has-data-[icon=start]:ps-1.75 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='stroke-'])]:stroke-[1.75]",
        lg: "h-7 w-fit gap-1 px-3 text-sm has-data-[icon=end]:pe-2.25 has-data-[icon=start]:ps-2.25 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='stroke-'])]:stroke-[1.75]",
        'icon-sm': "h-5 w-5 [&_svg:not([class*='size-'])]:size-3 [&_svg:not([class*='stroke-'])]:stroke-[1.85]",
        'icon-md': "h-6 w-6 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='stroke-'])]:stroke-[1.75]",
        'icon-lg': "h-7 w-7 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='stroke-'])]:stroke-[1.75]",
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

type BadgeState = {
  variant: VariantProps<typeof badgeVariants>['variant']
  size: VariantProps<typeof badgeVariants>['size']
}

interface BadgeProps
  extends useRender.ComponentProps<'span', BadgeState>, Omit<VariantProps<typeof badgeVariants>, 'variant' | 'size'> {
  /**
   * Color scheme.
   * @default 'primary'
   */
  variant?: VariantProps<typeof badgeVariants>['variant']
  /**
   * Scale. The `icon-*` sizes render a square badge for a lone icon.
   * @default 'md'
   */
  size?: VariantProps<typeof badgeVariants>['size']
}

function Badge({ className, variant, size, render, ...props }: BadgeProps) {
  const renderedProps = React.isValidElement<Record<string, unknown>>(render) ? render.props : undefined
  const interactive =
    (React.isValidElement(render) && (render.type === 'a' || render.type === 'button')) ||
    props.onClick != null ||
    renderedProps?.href != null ||
    renderedProps?.onClick != null ||
    renderedProps?.tabIndex != null
  return useRender({
    defaultTagName: 'span',
    render,
    state: { variant, size } satisfies BadgeState,
    props: mergeProps<'span'>(
      {
        'data-slot': 'badge',
        ...(interactive ? focusableProps() : {}),
        className: cn(badgeVariants({ variant, size }), className),
      } as unknown as React.HTMLAttributes<HTMLSpanElement>,
      props,
    ),
  })
}

export { Badge }
export type { BadgeProps }
