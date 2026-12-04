'use client'

import * as React from 'react'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cn, useComposedRefs } from '../../internal/utils'
import { useReducedMotion } from '../../hooks/use-reduced-motion'

type TimelineOrientation = 'vertical' | 'horizontal'
type TimelineSize = 'sm' | 'md' | 'lg'
type TimelineStatus = 'complete' | 'current' | 'pending' | 'error'
type TimelineIndicatorVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'

const TimelineContext = React.createContext<{ orientation: TimelineOrientation; numbered: boolean }>({
  orientation: 'vertical',
  numbered: false,
})

const TimelineItemContext = React.createContext<{ status: TimelineStatus | undefined }>({ status: undefined })

const sizeClasses: Record<TimelineSize, string> = {
  sm: 'text-xs [--timeline-gap:--spacing(2.5)] [--timeline-item-width:--spacing(24)] [--timeline-marker:--spacing(5)] [--timeline-space:--spacing(4)]',
  md: 'text-sm [--timeline-gap:--spacing(3)] [--timeline-item-width:--spacing(32)] [--timeline-marker:--spacing(6)] [--timeline-space:--spacing(6)]',
  lg: 'text-base [--timeline-gap:--spacing(4)] [--timeline-item-width:--spacing(40)] [--timeline-marker:--spacing(8)] [--timeline-space:--spacing(8)]',
}

const orientationClasses: Record<TimelineOrientation, string> = {
  vertical: 'grid-cols-[auto_1fr]',
  horizontal: cn(
    'w-full grid-flow-col auto-cols-[minmax(var(--timeline-item-width),1fr)] grid-rows-[auto_auto] [contain:inline-size]',
    'overflow-x-auto overscroll-x-contain scrollbar-none [&::-webkit-scrollbar]:hidden',
    'outline-ring focus-visible:outline-2 focus-visible:outline-offset-2',
    '[--timeline-fade-end:0px] [--timeline-fade-start:0px]',
    'data-overflow-start:[--timeline-fade-start:--spacing(10)] data-overflow-end:[--timeline-fade-end:--spacing(10)]',
    'data-overflowing:[mask-image:linear-gradient(to_right,transparent,black_var(--timeline-fade-start),black_calc(100%-var(--timeline-fade-end)),transparent)]',
    'rtl:data-overflowing:[mask-image:linear-gradient(to_left,transparent,black_var(--timeline-fade-start),black_calc(100%-var(--timeline-fade-end)),transparent)]',
    'focus-visible:data-overflowing:[mask-image:none]',
  ),
}

const toneClasses: Record<TimelineIndicatorVariant, string> = {
  primary:
    '[--timeline-tone:var(--primary)] [--timeline-tone-emphasis:var(--primary)] [--timeline-tone-foreground:var(--primary-foreground)] [--timeline-tone-subtle:var(--primary-subtle)]',
  secondary:
    '[--timeline-tone:var(--secondary)] [--timeline-tone-emphasis:var(--secondary-emphasis)] [--timeline-tone-foreground:var(--secondary-foreground)] [--timeline-tone-subtle:var(--secondary-subtle)]',
  success:
    '[--timeline-tone:var(--success)] [--timeline-tone-emphasis:var(--success-emphasis)] [--timeline-tone-foreground:var(--success-foreground)] [--timeline-tone-subtle:var(--success-subtle)]',
  warning:
    '[--timeline-tone:var(--warning)] [--timeline-tone-emphasis:var(--warning-emphasis)] [--timeline-tone-foreground:var(--warning-foreground)] [--timeline-tone-subtle:var(--warning-subtle)]',
  error:
    '[--timeline-tone:var(--error)] [--timeline-tone-emphasis:var(--error-emphasis)] [--timeline-tone-foreground:var(--error-foreground)] [--timeline-tone-subtle:var(--error-subtle)]',
  info: '[--timeline-tone:var(--info)] [--timeline-tone-emphasis:var(--info-emphasis)] [--timeline-tone-foreground:var(--info-foreground)] [--timeline-tone-subtle:var(--info-subtle)]',
}

type MarkerState = TimelineStatus | 'none'

// A filled bubble: custom content or a step number. The dot marker paints its own layer instead.
const bubbleClasses: Record<MarkerState, string> = {
  none: 'bg-background-muted text-foreground-emphasis',
  pending: 'bg-background text-foreground-muted outline-border-strong',
  current: 'bg-background text-(--timeline-tone-emphasis) outline-(--timeline-tone)',
  complete: 'bg-(--timeline-tone) text-(--timeline-tone-foreground) outline-(--timeline-tone)',
  error: 'bg-error text-error-foreground outline-error',
}

const dotBoxClasses: Record<MarkerState, string> = {
  none: '',
  pending: '',
  current: bubbleClasses.current,
  complete: bubbleClasses.complete,
  error: bubbleClasses.error,
}

const dotClasses: Record<MarkerState, string> = {
  none: 'border-border-strong bg-border-strong',
  pending: 'border-border-strong bg-transparent',
  current: 'scale-80 border-(--timeline-tone) bg-(--timeline-tone)',
  complete: 'scale-50 border-transparent opacity-0',
  error: 'scale-50 border-transparent opacity-0',
}

const railClasses: Record<TimelineOrientation, string> = {
  vertical: 'col-start-1 row-start-1 flex-col',
  horizontal: 'row-start-1',
}

const connectorClasses: Record<TimelineOrientation, { track: string; fill: string; empty: string }> = {
  vertical: { track: 'my-1 min-h-3 w-0.5', fill: 'origin-top', empty: 'scale-y-0' },
  horizontal: { track: 'mx-1 h-0.5 min-w-3', fill: 'origin-left rtl:origin-right', empty: 'scale-x-0' },
}

interface TimelineProps extends React.ComponentProps<'ol'> {
  /**
   * Lay the items out top to bottom, or side by side. A horizontal timeline scrolls when its items don't fit.
   * @default 'vertical'
   */
  orientation?: TimelineOrientation
  /**
   * Scale of the text, the indicators and the spacing between items.
   * @default 'md'
   */
  size?: TimelineSize
  /**
   * Number the indicators that have no content of their own, for a list of steps.
   * @default false
   */
  numbered?: boolean
}

function Timeline({
  orientation = 'vertical',
  size = 'md',
  numbered = false,
  className,
  ref,
  children,
  ...props
}: TimelineProps) {
  const listRef = React.useRef<HTMLOListElement>(null)
  const composedRef = useComposedRefs(ref, listRef)
  useHorizontalScroll(listRef, orientation === 'horizontal', props.tabIndex === undefined)
  const context = React.useMemo(() => ({ orientation, numbered }), [orientation, numbered])

  return (
    <TimelineContext.Provider value={context}>
      <ol
        ref={composedRef}
        data-slot="timeline"
        data-orientation={orientation}
        data-size={size}
        {...(numbered ? { 'data-numbered': '' } : {})}
        {...(orientation === 'horizontal' ? { 'data-base-ui-swipe-ignore': 'x' } : {})}
        className={cn(
          'group/timeline grid [counter-reset:timeline-step]',
          sizeClasses[size],
          orientationClasses[orientation],
          className,
        )}
        {...props}
      >
        {children}
      </ol>
    </TimelineContext.Provider>
  )
}

/**
 * Overflow handling for the horizontal layout. The state lives in data attributes rather than React
 * state, so scrolling never re-renders the items.
 */
function useHorizontalScroll(
  listRef: React.RefObject<HTMLOListElement | null>,
  enabled: boolean,
  manageTabIndex: boolean,
) {
  const reducedMotion = useReducedMotion()
  const currentRef = React.useRef<Element | null>(null)
  const scrolledRef = React.useRef(false)

  React.useEffect(() => {
    const list = listRef.current
    if (!enabled || !list) return

    const update = () => {
      const max = list.scrollWidth - list.clientWidth
      const overflowing = max > 1
      const offset = Math.abs(list.scrollLeft)
      list.toggleAttribute('data-overflowing', overflowing)
      list.toggleAttribute('data-overflow-start', overflowing && offset > 1)
      list.toggleAttribute('data-overflow-end', overflowing && offset < max - 1)
      if (!manageTabIndex) return
      if (overflowing) list.setAttribute('tabindex', '0')
      else list.removeAttribute('tabindex')
    }

    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    const observeItems = () => {
      resizeObserver?.observe(list)
      for (const item of list.children) resizeObserver?.observe(item)
    }
    const mutationObserver =
      typeof MutationObserver === 'undefined'
        ? null
        : new MutationObserver(() => {
            observeItems()
            update()
          })

    observeItems()
    mutationObserver?.observe(list, { childList: true })
    list.addEventListener('scroll', update, { passive: true })
    update()

    return () => {
      list.removeEventListener('scroll', update)
      resizeObserver?.disconnect()
      mutationObserver?.disconnect()
      for (const name of ['data-overflowing', 'data-overflow-start', 'data-overflow-end']) list.removeAttribute(name)
      if (manageTabIndex) list.removeAttribute('tabindex')
    }
  }, [listRef, enabled, manageTabIndex])

  // Brings the current step into view whenever it moves, without scrolling the page around the list.
  React.useEffect(() => {
    const list = listRef.current
    if (!enabled || !list) return
    const current = list.querySelector(':scope > [data-status="current"]')
    if (current === currentRef.current) return
    currentRef.current = current
    if (!current || list.scrollWidth - list.clientWidth <= 1) return

    const listBox = list.getBoundingClientRect()
    const itemBox = current.getBoundingClientRect()
    const delta = itemBox.left + itemBox.width / 2 - (listBox.left + listBox.width / 2)
    list.scrollBy?.({ left: delta, behavior: scrolledRef.current && !reducedMotion ? 'smooth' : 'instant' })
    scrolledRef.current = true
  })
}

interface TimelineItemProps extends React.ComponentProps<'li'> {
  /**
   * Progress state of a step. Leave it unset for an event in an activity feed. `current` marks the item with `aria-current="step"`.
   */
  status?: TimelineStatus | undefined
}

function TimelineItem({ status, className, children, ...props }: TimelineItemProps) {
  const context = React.useMemo(() => ({ status }), [status])

  return (
    <TimelineItemContext.Provider value={context}>
      <li
        data-slot="timeline-item"
        {...(status ? { 'data-status': status } : {})}
        {...(status === 'current' ? { 'aria-current': 'step' as const } : {})}
        className={cn(
          'group/timeline-item relative grid [counter-increment:timeline-step]',
          'group-data-[orientation=vertical]/timeline:col-span-2 group-data-[orientation=vertical]/timeline:grid-cols-subgrid',
          'group-data-[orientation=horizontal]/timeline:row-span-2 group-data-[orientation=horizontal]/timeline:grid-rows-subgrid',
          className,
        )}
        {...props}
      >
        {children}
      </li>
    </TimelineItemContext.Provider>
  )
}

interface TimelineIndicatorProps extends React.ComponentProps<'span'> {
  /**
   * Color of the indicator and of the line after it once the step is complete. Without it, steps use `primary` and events stay neutral.
   */
  variant?: TimelineIndicatorVariant | undefined
}

function TimelineIndicator({ variant, className, children, ...props }: TimelineIndicatorProps) {
  const { orientation, numbered } = React.useContext(TimelineContext)
  const { status } = React.useContext(TimelineItemContext)
  const state: MarkerState = status ?? 'none'
  const custom = children != null && children !== false
  const connector = connectorClasses[orientation]

  let surface = bubbleClasses[state]
  if (!custom && !numbered) surface = dotBoxClasses[state]
  else if (state === 'none' && variant) surface = 'bg-(--timeline-tone-subtle) text-(--timeline-tone-emphasis)'

  return (
    <span
      data-slot="timeline-rail"
      aria-hidden="true"
      className={cn('flex items-center', railClasses[orientation], toneClasses[variant ?? 'primary'])}
    >
      <span
        data-slot="timeline-indicator"
        {...(variant ? { 'data-variant': variant } : {})}
        className={cn(
          'relative grid size-(--timeline-marker) shrink-0 place-items-center rounded-full outline-2 -outline-offset-2 outline-transparent *:[grid-area:1/1]',
          'text-[calc(var(--timeline-marker)*0.5)] leading-none font-medium tabular-nums select-none',
          "[&_svg:not([class*='size-'])]:size-[calc(var(--timeline-marker)*0.55)] [&_svg:not([class*='stroke-'])]:stroke-[1.75]",
          'motion-safe:transition-[background-color,outline-color,color] motion-safe:duration-300 motion-safe:ease-out',
          surface,
          className,
        )}
        {...props}
      >
        {custom ? children : <DefaultMarker state={state} numbered={numbered} tinted={variant != null} />}
      </span>
      <span
        data-slot="timeline-connector"
        className={cn(
          'bg-border relative flex-1 overflow-hidden rounded-full group-last/timeline-item:hidden',
          connector.track,
        )}
      >
        <span
          className={cn(
            'absolute inset-0 rounded-full bg-(--timeline-tone)',
            'motion-safe:transition-[scale] motion-safe:duration-500 motion-safe:ease-out',
            connector.fill,
            status === 'complete' ? 'scale-100' : connector.empty,
          )}
        />
      </span>
    </span>
  )
}

function DefaultMarker({ state, numbered, tinted }: { state: MarkerState; numbered: boolean; tinted: boolean }) {
  const settled = state === 'complete' || state === 'error'
  return (
    <>
      {numbered ? (
        <span
          className={cn(
            'before:content-[counter(timeline-step)]',
            'motion-safe:transition-[opacity,scale] motion-safe:duration-200',
            settled && 'scale-50 opacity-0',
          )}
        />
      ) : (
        <span
          className={cn(
            'size-2.5 rounded-full border-2',
            'motion-safe:transition-[background-color,border-color,opacity,scale] motion-safe:duration-300',
            state === 'none' && tinted ? 'border-(--timeline-tone) bg-(--timeline-tone)' : dotClasses[state],
          )}
        />
      )}
      <CheckIcon drawn={state === 'complete'} />
      <ErrorIcon shown={state === 'error'} />
    </>
  )
}

function CheckIcon({ drawn }: { drawn: boolean }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="stroke-3">
      <path
        d="M5 12.5 L9.75 17.25 L19 7"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 2"
        className={cn(
          'motion-safe:transition-[opacity,stroke-dashoffset] motion-safe:ease-out',
          drawn
            ? 'opacity-100 [stroke-dashoffset:0] motion-safe:delay-[0ms,100ms] motion-safe:duration-[0ms,300ms]'
            : 'opacity-0 [stroke-dashoffset:1.02] motion-safe:delay-[0ms,150ms] motion-safe:duration-[150ms,0ms]',
        )}
      />
    </svg>
  )
}

function ErrorIcon({ shown }: { shown: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      className={cn(
        'stroke-3 motion-safe:transition-[opacity,scale] motion-safe:duration-200 motion-safe:ease-out',
        shown ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
      )}
    >
      <path d="M7.5 7.5 L16.5 16.5 M16.5 7.5 L7.5 16.5" />
    </svg>
  )
}

interface TimelineContentProps extends React.ComponentProps<'div'> {}

function TimelineContent({ className, ...props }: TimelineContentProps) {
  return (
    <div
      data-slot="timeline-content"
      className={cn(
        'flex min-w-0 flex-col items-start gap-1',
        'group-data-[orientation=vertical]/timeline:col-start-2 group-data-[orientation=vertical]/timeline:row-start-1',
        'group-data-[orientation=vertical]/timeline:ps-(--timeline-gap) group-data-[orientation=vertical]/timeline:pb-(--timeline-space)',
        'group-data-[orientation=vertical]/timeline:pt-[max(0px,calc((var(--timeline-marker)-1lh)/2))]',
        'group-data-[orientation=vertical]/timeline:group-last/timeline-item:pb-0',
        'group-data-[orientation=horizontal]/timeline:row-start-2 group-data-[orientation=horizontal]/timeline:pe-(--timeline-gap) group-data-[orientation=horizontal]/timeline:pt-(--timeline-gap)',
        className,
      )}
      {...props}
    />
  )
}

interface TimelineTitleProps extends useRender.ComponentProps<'div'> {}

function TimelineTitle({ className, render, ...props }: TimelineTitleProps) {
  const { status } = React.useContext(TimelineItemContext)
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(
      {
        'data-slot': 'timeline-title',
        className: cn(
          'font-medium text-foreground-intense',
          status === 'pending' && 'text-foreground-muted',
          className,
        ),
      } as unknown as React.HTMLAttributes<HTMLDivElement>,
      props,
    ),
  })
}

interface TimelineDescriptionProps extends useRender.ComponentProps<'div'> {}

function TimelineDescription({ className, render, ...props }: TimelineDescriptionProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(
      {
        'data-slot': 'timeline-description',
        className: cn('text-foreground-muted', className),
      } as unknown as React.HTMLAttributes<HTMLDivElement>,
      props,
    ),
  })
}

interface TimelineTimeProps extends React.ComponentProps<'time'> {}

function TimelineTime({ className, ...props }: TimelineTimeProps) {
  return (
    <time
      data-slot="timeline-time"
      className={cn('text-foreground-muted text-[0.875em] tabular-nums', className)}
      {...props}
    />
  )
}

export { Timeline, TimelineItem, TimelineIndicator, TimelineContent, TimelineTitle, TimelineDescription, TimelineTime }
export type {
  TimelineProps,
  TimelineItemProps,
  TimelineIndicatorProps,
  TimelineContentProps,
  TimelineTitleProps,
  TimelineDescriptionProps,
  TimelineTimeProps,
}
