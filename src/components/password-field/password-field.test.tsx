import * as React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Field, FieldLabel } from '../field/field'
import { PasswordField } from './password-field'

const getInput = () => document.querySelector<HTMLInputElement>('[data-slot="password-field-input"]')!
const getFrame = () => document.querySelector<HTMLElement>('[data-slot="password-field"]')!

describe('PasswordField', () => {
  it('hides the value until the toggle is pressed, and keeps the toggle name in both states', async () => {
    const user = userEvent.setup()
    render(<PasswordField aria-label="Password" defaultValue="secret" />)
    const toggle = screen.getByRole('button', { name: 'Show password' })
    expect(getInput()).toHaveAttribute('type', 'password')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await user.click(toggle)
    expect(getInput()).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Show password' })).toHaveAttribute('aria-pressed', 'true')

    await user.click(toggle)
    expect(getInput()).toHaveAttribute('type', 'password')
  })

  it('defaults autocomplete to current-password and turns it off while revealed', async () => {
    const user = userEvent.setup()
    render(<PasswordField aria-label="Password" />)
    expect(getInput()).toHaveAttribute('autocomplete', 'current-password')
    await user.click(screen.getByRole('button'))
    expect(getInput()).toHaveAttribute('autocomplete', 'off')
  })

  it('starts revealed with defaultRevealed', () => {
    render(<PasswordField aria-label="Password" defaultRevealed />)
    expect(getInput()).toHaveAttribute('type', 'text')
  })

  it('supports a controlled revealed state', async () => {
    const user = userEvent.setup()
    const onRevealedChange = vi.fn()
    const { rerender } = render(
      <PasswordField aria-label="Password" revealed={false} onRevealedChange={onRevealedChange} />,
    )
    await user.click(screen.getByRole('button'))
    expect(onRevealedChange).toHaveBeenCalledWith(true, expect.objectContaining({ reason: 'none' }))
    expect(getInput()).toHaveAttribute('type', 'password')
    rerender(<PasswordField aria-label="Password" revealed onRevealedChange={onRevealedChange} />)
    expect(getInput()).toHaveAttribute('type', 'text')
  })

  it('hides the password when the form is submitted', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form onSubmit={(event) => event.preventDefault()}>
        <PasswordField aria-label="Password" name="password" defaultValue="secret" />
      </form>,
    )
    await user.click(screen.getByRole('button'))
    expect(getInput()).toHaveAttribute('type', 'text')
    fireEvent.submit(container.querySelector('form')!)
    expect(getInput()).toHaveAttribute('type', 'password')
  })

  it('does not submit the form from the toggle', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <PasswordField aria-label="Password" />
      </form>,
    )
    await user.click(screen.getByRole('button'))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('reports typing through onValueChange and forwards the ref to the input', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const ref = React.createRef<HTMLInputElement>()
    render(<PasswordField ref={ref} aria-label="Password" onValueChange={onValueChange} />)
    await user.type(getInput(), 'ab')
    expect(onValueChange).toHaveBeenLastCalledWith('ab', expect.anything())
    expect(ref.current).toBe(getInput())
  })

  it('disables the input and the toggle together', () => {
    render(<PasswordField aria-label="Password" disabled />)
    expect(getInput()).toBeDisabled()
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('takes a translated toggle name, a start slot and props for the inner parts', () => {
    render(
      <PasswordField
        aria-label="Password"
        toggleAriaLabel="Afficher le mot de passe"
        startSlot={<span data-testid="lock" />}
        className="frame-class"
        inputProps={{ className: 'input-class', maxLength: 64 }}
        toggleProps={{ className: 'toggle-class' }}
      />,
    )
    expect(screen.getByRole('button', { name: 'Afficher le mot de passe' })).toHaveClass('toggle-class')
    expect(getFrame()).toContainElement(screen.getByTestId('lock'))
    expect(getFrame()).toHaveClass('frame-class')
    expect(getInput()).toHaveClass('input-class')
    expect(getInput()).toHaveAttribute('maxlength', '64')
  })

  it('points aria-controls and an external label at the input', () => {
    render(
      <>
        <label htmlFor="pw">Password</label>
        <PasswordField id="pw" />
      </>,
    )
    expect(screen.getByLabelText('Password')).toBe(getInput())
    expect(screen.getByRole('button')).toHaveAttribute('aria-controls', 'pw')
  })

  it('takes its label and its state from a Field', () => {
    render(
      <Field invalid disabled>
        <FieldLabel>Password</FieldLabel>
        <PasswordField />
      </Field>,
    )
    expect(screen.getByLabelText('Password')).toBe(getInput())
    expect(getFrame()).toHaveAttribute('data-invalid')
    expect(getInput()).toBeDisabled()
  })

  it('bridges aria-invalid to data-invalid on the frame', () => {
    const { rerender } = render(<PasswordField aria-label="Password" aria-invalid />)
    expect(getFrame()).toHaveAttribute('data-invalid')
    rerender(<PasswordField aria-label="Password" />)
    expect(getFrame()).not.toHaveAttribute('data-invalid')
  })

  it('has no accessibility violations, hidden or revealed', async () => {
    const user = userEvent.setup()
    const { container } = render(<PasswordField aria-label="Password" />)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(screen.getByRole('button'))
    expect(await axe(container)).toHaveNoViolations()
  })
})
