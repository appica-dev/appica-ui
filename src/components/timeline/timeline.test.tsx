import * as React from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { axe } from 'vitest-axe'
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineIndicator,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from './timeline'

const STEPS = ['Placed', 'Shipped', 'Out for delivery', 'Delivered']

function Steps({ current = 2, ...props }: React.ComponentProps<typeof Timeline> & { current?: number }) {
  return (
    <Timeline aria-label="Order progress" {...props}>
      {STEPS.map((title, index) => (
        <TimelineItem key={title} status={index < current ? 'complete' : index === current ? 'current' : 'pending'}>
          <TimelineIndicator />
          <TimelineContent>
            <TimelineTitle>{title}</TimelineTitle>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  )
}

function Feed() {
  return (
    <Timeline aria-label="Activity">
      <TimelineItem>
        <TimelineIndicator variant="success">
          <svg data-testid="icon" />
        </TimelineIndicator>
        <TimelineContent>
          <TimelineTitle render={<h3 />}>Payment captured</TimelineTitle>
          <TimelineDescription>Visa ending in 4242.</TimelineDescription>
          <TimelineTime dateTime="2026-12-04T10:41">10:41</TimelineTime>
        </TimelineContent>
      </TimelineItem>
      <TimelineItem>
        <TimelineIndicator />
        <TimelineContent>
          <TimelineTitle>Order placed</TimelineTitle>
        </TimelineContent>
      </TimelineItem>
    </Timeline>
  )
}

/** jsdom has no layout, so a horizontal list is given a width and a scroll width by hand. */
function stubLayout({ clientWidth, scrollWidth }: { clientWidth: number; scrollWidth: number }) {
  const restore = [
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(clientWidth),
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(scrollWidth),
  ]
  return () => restore.forEach((spy) => spy.mockRestore())
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Timeline', () => {
  it('renders an ordered list of items', () => {
    render(<Steps />)
    const list = screen.getByRole('list', { name: 'Order progress' })
    expect(list.tagName).toBe('OL')
    expect(list).toHaveAttribute('data-slot', 'timeline')
    expect(list).toHaveAttribute('data-orientation', 'vertical')
    expect(within(list).getAllByRole('listitem')).toHaveLength(4)
  })

  it('exposes each status and marks the current step for assistive tech', () => {
    render(<Steps />)
    const items = screen.getAllByRole('listitem')
    expect(items.map((item) => item.getAttribute('data-status'))).toEqual([
      'complete',
      'complete',
      'current',
      'pending',
    ])
    expect(items[2]).toHaveAttribute('aria-current', 'step')
    expect(items.filter((item) => item.hasAttribute('aria-current'))).toHaveLength(1)
  })

  it('leaves an event without a status unmarked', () => {
    render(<Feed />)
    for (const item of screen.getAllByRole('listitem')) {
      expect(item).not.toHaveAttribute('data-status')
      expect(item).not.toHaveAttribute('aria-current')
    }
  })

  it('keeps the indicator and its line out of the accessibility tree', () => {
    const { container } = render(<Feed />)
    const rails = container.querySelectorAll('[data-slot="timeline-rail"]')
    expect(rails).toHaveLength(2)
    for (const rail of rails) expect(rail).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByTestId('icon').closest('[data-slot="timeline-indicator"]')).toHaveAttribute(
      'data-variant',
      'success',
    )
  })

  it('numbers the steps with data-numbered', () => {
    render(<Steps numbered />)
    expect(screen.getByRole('list')).toHaveAttribute('data-numbered')
  })

  it('renders the title as another element and the time as <time>', () => {
    render(<Feed />)
    expect(screen.getByRole('heading', { level: 3, name: 'Payment captured' })).toHaveAttribute(
      'data-slot',
      'timeline-title',
    )
    expect(screen.getByText('10:41')).toHaveProperty('tagName', 'TIME')
    expect(screen.getByText('10:41')).toHaveAttribute('dateTime', '2026-12-04T10:41')
  })

  it('forwards a ref to the list', () => {
    const ref = React.createRef<HTMLOListElement>()
    render(<Steps ref={ref} />)
    expect(ref.current).toBe(screen.getByRole('list'))
  })

  it('does not scroll or take focus when vertical', () => {
    const restore = stubLayout({ clientWidth: 300, scrollWidth: 900 })
    render(<Steps />)
    const list = screen.getByRole('list')
    expect(list).not.toHaveAttribute('tabindex')
    expect(list).not.toHaveAttribute('data-overflowing')
    expect(list).not.toHaveAttribute('data-base-ui-swipe-ignore')
    restore()
  })

  describe('horizontal', () => {
    it('stays out of the tab order while everything fits', () => {
      const restore = stubLayout({ clientWidth: 900, scrollWidth: 900 })
      render(<Steps orientation="horizontal" />)
      const list = screen.getByRole('list')
      expect(list).toHaveAttribute('data-orientation', 'horizontal')
      expect(list).toHaveAttribute('data-base-ui-swipe-ignore', 'x')
      expect(list).not.toHaveAttribute('tabindex')
      expect(list).not.toHaveAttribute('data-overflowing')
      restore()
    })

    it('becomes a focusable scroll region that reports its hidden edges when it overflows', () => {
      const restore = stubLayout({ clientWidth: 300, scrollWidth: 900 })
      render(<Steps orientation="horizontal" />)
      const list = screen.getByRole('list')
      expect(list).toHaveAttribute('tabindex', '0')
      expect(list).toHaveAttribute('data-overflowing')
      expect(list).toHaveAttribute('data-overflow-end')

      act(() => {
        list.scrollLeft = 600
        fireEvent.scroll(list)
      })
      expect(list).toHaveAttribute('data-overflow-start')
      expect(list).not.toHaveAttribute('data-overflow-end')
      restore()
    })

    it('leaves a tabIndex you pass alone', () => {
      const restore = stubLayout({ clientWidth: 900, scrollWidth: 900 })
      render(<Steps orientation="horizontal" tabIndex={-1} />)
      expect(screen.getByRole('list')).toHaveAttribute('tabindex', '-1')
      restore()
    })

    it('scrolls the current step to the middle without animating the first time', () => {
      const restore = stubLayout({ clientWidth: 300, scrollWidth: 900 })
      const scrollBy = vi.fn()
      HTMLElement.prototype.scrollBy = scrollBy
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        const left = this.getAttribute('aria-current') === 'step' ? 500 : 0
        return { left, width: this.tagName === 'OL' ? 300 : 100, top: 0, height: 40 } as DOMRect
      })

      const { rerender } = render(<Steps orientation="horizontal" />)
      expect(scrollBy).toHaveBeenCalledWith({ left: 400, behavior: 'instant' })

      rerender(<Steps orientation="horizontal" current={3} />)
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 400, behavior: 'smooth' })
      restore()
      delete (HTMLElement.prototype as Partial<HTMLElement>).scrollBy
    })
  })

  it('has no accessibility violations', async () => {
    const { container, rerender } = render(<Feed />)
    expect(await axe(container)).toHaveNoViolations()
    rerender(<Steps orientation="horizontal" numbered />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
