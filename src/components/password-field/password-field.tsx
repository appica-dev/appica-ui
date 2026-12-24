'use client'

import * as React from 'react'
import { PasswordFieldPreview as BasePasswordField } from '@base-ui/react/password-field'
import { type VariantProps } from 'class-variance-authority'
import { cn } from '../../internal/utils'
import { buttonVariants } from '../button/button-variants'
import { inputVariants } from '../input/input-variants'

type PasswordFieldVariant = NonNullable<VariantProps<typeof inputVariants>['variant']>
type PasswordFieldSize = NonNullable<VariantProps<typeof inputVariants>['size']>

type BaseRootProps = React.ComponentProps<typeof BasePasswordField.Root>
type BaseInputProps = React.ComponentProps<typeof BasePasswordField.Input>

const TOGGLE_SIZE: Record<PasswordFieldSize, { size: 'icon-sm' | 'icon-md'; override: string }> = {
  sm: { size: 'icon-sm', override: '-me-2.25 size-6 rounded-xs' },
  md: { size: 'icon-sm', override: '-me-2.75' },
  lg: { size: 'icon-md', override: '-me-3.25' },
}

const TOGGLE_HOVER: Record<PasswordFieldVariant, string> = {
  outline: '',
  soft: 'hover:before:bg-background group-has-focus/password-field:hover:before:bg-background-muted',
}

interface PasswordFieldProps
  extends Omit<BaseInputProps, 'size' | 'type' | 'className'>, Omit<BaseRootProps, 'children' | 'id'> {
  /**
   * Field appearance - bordered or filled.
   * @default 'outline'
   */
  variant?: PasswordFieldVariant
  /**
   * Scales height, padding, text, and the toggle. Named `inputSize` to avoid the native `size` attribute.
   * @default 'md'
   */
  inputSize?: PasswordFieldSize
  /** Extra classes on the frame that holds the input and the toggle. */
  className?: string
  /** Adornment rendered before the field, inside the frame. */
  startSlot?: React.ReactNode
  /**
   * Accessible name of the toggle. Keep it the same in both states: screen readers announce whether it's pressed.
   * @default 'Show password'
   */
  toggleAriaLabel?: string
  /** Props for the inner `<input>` (its own `className`, handlers, …). */
  inputProps?: Omit<BaseInputProps, 'type'>
  /** Props for the toggle button (its own `className`, `disabled`, …). */
  toggleProps?: Omit<React.ComponentProps<typeof BasePasswordField.Toggle>, 'children'>
}

function PasswordField({
  className,
  variant = 'outline',
  inputSize = 'md',
  startSlot,
  toggleAriaLabel = 'Show password',
  inputProps,
  toggleProps,
  id,
  disabled,
  revealed,
  defaultRevealed,
  onRevealedChange,
  ...props
}: PasswordFieldProps) {
  const ariaInvalid = props['aria-invalid']
  const invalid = ariaInvalid === true || ariaInvalid === 'true'
  const toggle = TOGGLE_SIZE[inputSize]

  return (
    <BasePasswordField.Root
      id={id}
      disabled={disabled}
      revealed={revealed}
      defaultRevealed={defaultRevealed}
      onRevealedChange={onRevealedChange}
    >
      <BasePasswordField.Group
        data-slot="password-field"
        className={cn('group/password-field', inputVariants({ variant, size: inputSize, state: 'within' }), className)}
        {...(invalid ? { 'data-invalid': '' } : {})}
      >
        {startSlot ? (
          <div data-slot="password-field-start" className="-ms-1 flex shrink-0 items-center">
            {startSlot}
          </div>
        ) : null}
        <BasePasswordField.Input
          data-slot="password-field-input"
          {...inputProps}
          className={cn(
            'text-foreground placeholder:text-foreground-subtle h-full min-w-0 flex-1 bg-transparent outline-none disabled:cursor-not-allowed',
            inputProps?.className as string | undefined,
          )}
          {...props}
        />
        <BasePasswordField.Toggle
          data-slot="password-field-toggle"
          aria-label={toggleAriaLabel}
          {...toggleProps}
          className={cn(
            buttonVariants({ variant: 'ghost', size: toggle.size }),
            'text-foreground-muted',
            toggle.override,
            TOGGLE_HOVER[variant],
            toggleProps?.className as string | undefined,
          )}
        >
          <BasePasswordField.ToggleIndicator
            data-slot="password-field-toggle-indicator"
            className="group/indicator flex"
          >
            <EyeIcon />
          </BasePasswordField.ToggleIndicator>
        </BasePasswordField.Toggle>
      </BasePasswordField.Group>
    </BasePasswordField.Root>
  )
}

const SLASH_CLASSES = cn(
  '[stroke-dashoffset:1.02] group-data-revealed/indicator:[stroke-dashoffset:0]',
  'motion-safe:transition-[stroke-dashoffset] motion-safe:duration-200 motion-safe:ease-out',
)

function EyeIcon() {
  const maskId = React.useId()
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="white" stroke="none" />
        <path
          d="M4.4 1.6 22.4 19.6"
          stroke="black"
          strokeWidth="2.5"
          pathLength={1}
          strokeDasharray="1 2"
          className={SLASH_CLASSES}
        />
      </mask>
      <path mask={`url(#${maskId})`} d="M10 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0m11 0q-3.6 6-9 6t-9-6q3.6-6 9-6t9 6" />
      <path d="m3 3 18 18" pathLength={1} strokeDasharray="1 2" className={SLASH_CLASSES} />
    </svg>
  )
}

export { PasswordField }
export type { PasswordFieldProps }
