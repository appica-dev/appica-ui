'use client'

import * as React from 'react'
import { ListboxPreview as BaseListbox } from '@base-ui/react/listbox'
import { cn } from '../../internal/utils'

type ListboxSize = 'sm' | 'md' | 'lg'
type ListboxVariant = 'outline' | 'soft' | 'plain'

interface ListboxContextValue {
  size: ListboxSize
  variant: ListboxVariant
  indicator: boolean
}

const ListboxContext = React.createContext<ListboxContextValue | null>(null)

function useListboxContext() {
  const ctx = React.useContext(ListboxContext)
  if (!ctx) {
    throw new Error('Listbox sub-components must be rendered inside <Listbox>')
  }
  return ctx
}

type ListboxProps<Value = unknown, Multiple extends boolean | 'opt-in' | undefined = false> = BaseListbox.Root.Props<
  Value,
  Multiple
> &
  ListboxOwnProps

interface ListboxOwnProps {
  /**
   * Scales the list radius, item padding, and text.
   * @default 'md'
   */
  size?: ListboxSize
  /**
   * List appearance - bordered, filled, or no frame at all for a list inside a Card or a Popover.
   * @default 'outline'
   */
  variant?: ListboxVariant
  /**
   * Mark selected items with a check. With `false`, a selected item is filled instead.
   * @default true
   */
  indicator?: boolean
}

function Listbox<Value, Multiple extends boolean | 'opt-in' | undefined = false>({
  size = 'md',
  variant = 'outline',
  indicator = true,
  children,
  ...rest
}: ListboxProps<Value, Multiple>) {
  const ctx = React.useMemo<ListboxContextValue>(() => ({ size, variant, indicator }), [size, variant, indicator])
  return (
    <ListboxContext value={ctx}>
      <BaseListbox.Root {...rest}>{children}</BaseListbox.Root>
    </ListboxContext>
  )
}

type ListboxLabelProps = React.ComponentProps<typeof BaseListbox.Label>

function ListboxLabel({ className, ...props }: ListboxLabelProps) {
  return (
    <BaseListbox.Label
      data-slot="listbox-label"
      className={cn('text-foreground-intense mb-1.5 w-fit cursor-default text-sm font-medium select-none', className)}
      {...props}
    />
  )
}

const LIST_VARIANT: Record<ListboxVariant, string> = {
  outline: 'bg-background border-border-strong border p-2',
  soft: 'bg-background-muted border border-transparent p-2',
  plain: '',
}

const LIST_DISABLED =
  'data-disabled:border-border-strong data-disabled:bg-background-subtle data-disabled:border-dashed data-disabled:backdrop-blur-md'

const LIST_RADIUS: Record<ListboxSize, string> = {
  sm: 'rounded-md',
  md: 'rounded-lg',
  lg: 'rounded-xl',
}

type ListboxListProps = React.ComponentProps<typeof BaseListbox.List>

function ListboxList({ className, ...props }: ListboxListProps) {
  const { size, variant } = useListboxContext()
  return (
    <BaseListbox.List
      data-slot="listbox-list"
      className={cn(
        'flex w-full scroll-py-2 gap-0.5 overscroll-contain outline-none',
        'data-[orientation=vertical]:flex-col data-[orientation=vertical]:overflow-y-auto',
        'data-[orientation=horizontal]:overflow-x-auto',
        LIST_VARIANT[variant],
        variant !== 'plain' && [LIST_RADIUS[size], LIST_DISABLED],
        'data-disabled:cursor-not-allowed',
        className,
      )}
      {...props}
    />
  )
}

type ListboxGroupProps = React.ComponentProps<typeof BaseListbox.Group>

function ListboxGroup({ className, ...props }: ListboxGroupProps) {
  return (
    <BaseListbox.Group
      data-slot="listbox-group"
      className={cn('flex flex-col gap-0.5 not-first:mt-1.5', className)}
      {...props}
    />
  )
}

const GROUP_LABEL_SIZE: Record<ListboxSize, string> = {
  sm: 'px-2.5 pt-1.5 pb-1 text-xs',
  md: 'px-3 pt-2 pb-1.25 text-sm',
  lg: 'px-3.5 pt-2.5 pb-1.5 text-base',
}

type ListboxGroupLabelProps = React.ComponentProps<typeof BaseListbox.GroupLabel>

function ListboxGroupLabel({ className, ...props }: ListboxGroupLabelProps) {
  const { size } = useListboxContext()
  return (
    <BaseListbox.GroupLabel
      data-slot="listbox-group-label"
      className={cn('text-foreground-subtle cursor-default select-none', GROUP_LABEL_SIZE[size], className)}
      {...props}
    />
  )
}

const ITEM_SIZE: Record<ListboxSize, string> = {
  sm: "gap-1 rounded-xs py-1.5 px-2.5 text-xs has-data-[icon=end]:pe-1.5 has-data-[icon=start]:ps-1.5 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='stroke-'])]:stroke-[1.75]",
  md: "gap-1.5 rounded-sm py-2 px-3 text-sm has-data-[icon=end]:pe-2 has-data-[icon=start]:ps-2 [&_svg:not([class*='size-'])]:size-4.5 [&_svg:not([class*='stroke-'])]:stroke-[1.65]",
  lg: "gap-1.5 rounded-md py-2.5 px-3.5 text-base has-data-[icon=end]:pe-2.5 has-data-[icon=start]:ps-2.5 [&_svg:not([class*='size-'])]:size-5 [&_svg:not([class*='stroke-'])]:stroke-[1.65]",
}

const ITEM_TEXT_SIZE: Record<ListboxSize, string> = {
  sm: 'gap-1',
  md: 'gap-1.5',
  lg: 'gap-1.5',
}

// On the filled `soft` list, `background-muted` would disappear into the frame.
const ITEM_LAYER: Record<ListboxVariant, string> = {
  outline: 'before:bg-background-muted',
  soft: 'before:bg-background',
  plain: 'before:bg-background-muted',
}

type ListboxItemProps = React.ComponentProps<typeof BaseListbox.Item>

function ListboxItem({ className, children, ...props }: ListboxItemProps) {
  const { size, variant, indicator } = useListboxContext()
  return (
    <BaseListbox.Item
      data-slot="listbox-item"
      className={cn(
        'text-foreground outline-ring relative isolate flex shrink-0 cursor-default items-center justify-between -outline-offset-3 select-none [&_svg]:pointer-events-none [&_svg]:shrink-0',
        'before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:opacity-0',
        ITEM_LAYER[variant],
        'hover:not-data-disabled:text-foreground-intense hover:not-data-disabled:before:opacity-100',
        'focus-visible:not-data-disabled:text-foreground-intense focus-visible:not-data-disabled:before:opacity-100',
        'data-selected:text-foreground-intense',
        !indicator && 'data-selected:before:opacity-100',
        'not-data-disabled:active:translate-y-px not-data-disabled:active:scale-[0.98]',
        'motion-safe:ease-spring motion-safe:transition motion-safe:duration-250',
        'motion-safe:active:duration-100 motion-safe:active:ease-in-out',
        'motion-safe:before:transition-opacity motion-safe:before:duration-200 motion-safe:before:ease-out',
        'data-disabled:opacity-disabled data-disabled:cursor-not-allowed',
        ITEM_SIZE[size],
        className,
      )}
      {...props}
    >
      <span className={cn('flex min-w-0 flex-1 items-center text-start', ITEM_TEXT_SIZE[size])}>{children}</span>
      {indicator ? (
        <BaseListbox.ItemIndicator
          data-slot="listbox-item-indicator"
          keepMounted
          className="group/check text-foreground-intense shrink-0"
        >
          <CheckIcon data-icon="end" className="me-0.5 size-[1.125em]" />
        </BaseListbox.ItemIndicator>
      ) : null}
    </BaseListbox.Item>
  )
}

function CheckIcon({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('stroke-2', className)}
      {...props}
    >
      <path
        d="M4.3 12.55 L9.25 17.5 L19.7 6.5"
        pathLength={1}
        strokeDasharray="1 2"
        className={cn(
          'opacity-0 [stroke-dashoffset:1.02]',
          'group-data-selected/check:opacity-100 group-data-selected/check:[stroke-dashoffset:0]',
          'motion-safe:transition-[opacity,stroke-dashoffset] motion-safe:ease-out',
          'motion-safe:delay-[0ms,150ms] motion-safe:duration-[150ms,0ms]',
          'motion-safe:group-data-selected/check:delay-[0ms] motion-safe:group-data-selected/check:duration-[0ms,300ms]',
        )}
      />
    </svg>
  )
}

export { Listbox, ListboxLabel, ListboxList, ListboxGroup, ListboxGroupLabel, ListboxItem }
export type {
  ListboxProps,
  ListboxLabelProps,
  ListboxListProps,
  ListboxGroupProps,
  ListboxGroupLabelProps,
  ListboxItemProps,
}
