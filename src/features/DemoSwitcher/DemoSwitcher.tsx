import { useEffect, useRef, type MouseEvent } from 'react'
import { DEMO_STATES } from '../../data/scenarios'
import type { DemoState } from '../../data/types'
import { demoStateHref } from './useDemoState'
import styles from './DemoSwitcher.module.css'

interface DemoSwitcherProps {
  current: DemoState
  onSelect: (state: DemoState) => void
}

/**
 * Not part of the product: lets a reviewer step through the order's states. Visually separated from the cabinet.
 * Plain links keep each state shareable and openable in a new tab; a normal click switches without reloading.
 */
export function DemoSwitcher({ current, onSelect }: DemoSwitcherProps) {
  const listRef = useRef<HTMLOListElement>(null)

  // On phones the list scrolls sideways; keep the current state in view without scrolling the page.
  useEffect(() => {
    const list = listRef.current
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!list || !active || list.scrollWidth <= list.clientWidth) return
    list.scrollLeft = active.offsetLeft - list.offsetLeft - (list.clientWidth - active.offsetWidth) / 2
  }, [current])

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, state: DemoState) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    onSelect(state)
  }

  return (
    <nav className={styles.demo} aria-labelledby="demo-title">
      <div className={styles.inner}>
        <p id="demo-title" className={styles.title}>
          Демо: состояние заявки
        </p>
        <ol ref={listRef} className={styles.list}>
          {DEMO_STATES.map(({ state, label }, index) => (
            <li key={state}>
              <a
                className={styles.link}
                href={demoStateHref(state)}
                aria-current={state === current ? 'page' : undefined}
                onClick={(event) => handleClick(event, state)}
              >
                <span className={styles.index} aria-hidden="true">
                  {index + 1}
                </span>
                {label}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}
