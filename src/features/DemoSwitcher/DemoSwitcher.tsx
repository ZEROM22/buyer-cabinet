import { useEffect, useRef, type MouseEvent } from 'react'
import { apiUrl } from '../../data/api'
import { DEMO_STATES } from '../../data/scenarios'
import type { Stage } from '../../data/types'
import styles from './DemoSwitcher.module.css'
import { stateHref } from './useDemoState'

interface DemoSwitcherProps {
  current: Stage
  onSelect: (stage: Stage) => void
}

/** Switches demo states. Kept apart from the cabinet: it is not part of the product. */
export function DemoSwitcher({ current, onSelect }: DemoSwitcherProps) {
  const listRef = useRef<HTMLOListElement>(null)

  // On phones the list scrolls sideways: keep the current state in view.
  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-current]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [current])

  const handleClick = (event: MouseEvent, stage: Stage) => {
    // Let Ctrl/Cmd+click open the link in a new tab as usual.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onSelect(stage)
  }

  return (
    <nav className={styles.demo} aria-labelledby="demo-title">
      <div className={styles.inner}>
        <p id="demo-title" className={styles.title}>
          Демо-состояние
        </p>
        <ol ref={listRef} className={styles.list}>
          {DEMO_STATES.map(({ stage, label }, index) => (
            <li key={stage}>
              <a
                className={styles.link}
                href={stateHref(stage)}
                aria-current={stage === current ? 'page' : undefined}
                onClick={(event) => handleClick(event, stage)}
              >
                <span className={styles.index} aria-hidden="true">
                  {index + 1}
                </span>
                {label}
              </a>
            </li>
          ))}
        </ol>
        <p className={styles.source}>Данные: {apiUrl() ? 'API' : 'order.json'}</p>
      </div>
    </nav>
  )
}
