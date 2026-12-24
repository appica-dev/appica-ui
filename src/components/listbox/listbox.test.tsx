import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import {
  Listbox,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxLabel,
  ListboxList,
  type ListboxProps,
} from './listbox'

const LABELS = ['Bug', 'Design', 'Docs', 'Feature', 'Question']

function Labels<Multiple extends boolean | 'opt-in' | undefined = false>(
  props: Omit<ListboxProps<string, Multiple>, 'children'>,
) {
  return (
    <Listbox {...(props as ListboxProps<string, Multiple>)}>
      <ListboxLabel>Labels</ListboxLabel>
      <ListboxList>
        {LABELS.map((label) => (
          <ListboxItem key={label} value={label.toLowerCase()}>
            {label}
          </ListboxItem>
        ))}
      </ListboxList>
    </Listbox>
  )
}

const option = (name: string) => screen.getByRole('option', { name })
const selected = () => screen.getAllByRole('option', { selected: true }).map((item) => item.textContent)

describe('Listbox', () => {
  it('names the list from its label', () => {
    render(<Labels />)
    expect(screen.getByRole('listbox', { name: 'Labels' })).toBeInTheDocument()
    expect(screen.getAllByRole('option')).toHaveLength(5)
  })

  it('selects 1 item at a time by default', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Labels defaultValue="bug" onValueChange={onValueChange} />)
    expect(selected()).toEqual(['Bug'])
    await user.click(option('Docs'))
    expect(selected()).toEqual(['Docs'])
    expect(onValueChange).toHaveBeenCalledWith('docs', expect.objectContaining({ reason: 'item-press' }))
  })

  it('stays on a controlled value until it changes', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Labels value="bug" />)
    await user.click(option('Docs'))
    expect(selected()).toEqual(['Bug'])
    rerender(<Labels value="docs" />)
    expect(selected()).toEqual(['Docs'])
  })

  it('moves with the arrow keys and selects with Enter', async () => {
    const user = userEvent.setup()
    render(<Labels defaultValue="bug" />)
    await user.tab()
    expect(option('Bug')).toHaveFocus()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(option('Docs')).toHaveFocus()
    expect(option('Docs')).toHaveAttribute('data-highlighted')
    expect(selected()).toEqual(['Bug'])
    await user.keyboard('{Enter}')
    expect(selected()).toEqual(['Docs'])
  })

  it('selects as focus moves with activateOnFocus', async () => {
    const user = userEvent.setup()
    render(<Labels defaultValue="bug" activateOnFocus />)
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(selected()).toEqual(['Design'])
  })

  it('toggles items on their own with multiple, and selects a range with Shift', async () => {
    const user = userEvent.setup()
    render(<Labels multiple defaultValue={['question']} />)
    await user.click(option('Bug'))
    expect(selected()).toEqual(['Bug', 'Question'])
    await user.keyboard('{Shift>}')
    await user.click(option('Docs'))
    await user.keyboard('{/Shift}')
    expect(selected()).toEqual(['Bug', 'Design', 'Docs', 'Question'])
  })

  it('replaces the selection on a plain click with multiple="opt-in"', async () => {
    const user = userEvent.setup()
    render(<Labels multiple="opt-in" defaultValue={['bug', 'docs']} />)
    await user.click(option('Feature'))
    expect(selected()).toEqual(['Feature'])
  })

  it('ignores a disabled item and a disabled list', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { rerender } = render(
      <Listbox onValueChange={onValueChange}>
        <ListboxList aria-label="Plans">
          <ListboxItem value="free">Free</ListboxItem>
          <ListboxItem value="pro" disabled>
            Pro
          </ListboxItem>
        </ListboxList>
      </Listbox>,
    )
    await user.click(option('Pro'))
    expect(onValueChange).not.toHaveBeenCalled()
    rerender(
      <Listbox disabled onValueChange={onValueChange}>
        <ListboxList aria-label="Plans">
          <ListboxItem value="free">Free</ListboxItem>
        </ListboxList>
      </Listbox>,
    )
    await user.click(option('Free'))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByRole('listbox')).toHaveAttribute('data-disabled')
  })

  it('names groups from their labels', () => {
    render(
      <Listbox>
        <ListboxList aria-label="Assign to">
          <ListboxGroup>
            <ListboxGroupLabel>Design</ListboxGroupLabel>
            <ListboxItem value="robin">Robin</ListboxItem>
          </ListboxGroup>
        </ListboxList>
      </Listbox>,
    )
    expect(screen.getByRole('group', { name: 'Design' })).toContainElement(option('Robin'))
  })

  it('drops the check with indicator={false}', () => {
    const { rerender } = render(<Labels defaultValue="bug" />)
    expect(document.querySelectorAll('[data-slot="listbox-item-indicator"]')).toHaveLength(5)
    rerender(<Labels defaultValue="bug" indicator={false} />)
    expect(document.querySelectorAll('[data-slot="listbox-item-indicator"]')).toHaveLength(0)
    expect(selected()).toEqual(['Bug'])
  })

  it('throws when a part is rendered outside <Listbox>', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<ListboxList />)).toThrow('Listbox sub-components must be rendered inside <Listbox>')
    error.mockRestore()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Labels multiple defaultValue={['bug']} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
