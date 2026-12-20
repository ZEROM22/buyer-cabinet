import type { MouseEvent } from 'react'
import { apiUrl } from '../../data/api'
import { DEMO_STATES } from '../../data/scenarios'
import type { Stage } from '../../data/types'
import styles from './DemoSwitcher.module.css'
import { stateHref } from './useDemoState'

interface DemoSwitcherProps {
  current: Stage
  onSelect: (stage: Stage) => void
}

/** The other build of the page (file ↔ API), set at build time. Without it the strip only names the source. */
const otherVersionUrl = (): string | undefined => import.meta.env.VITE_OTHER_VERSION_URL || undefined

/** Switches demo states and data sources. Kept apart from the cabinet: it is not part of the product. */
export function DemoSwitcher({ current, onSelect }: DemoSwitcherProps) {
  const handleClick = (event: MouseEvent, stage: Stage) => {
    // Let Ctrl/Cmd+click open the link in a new tab as usual.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onSelect(stage)
  }

  return (
    <nav className={styles.demo} aria-label="Демо-состояние">
      <div className={styles.inner}>
        <p className={styles.title} aria-hidden="true">
          Демо-состояние
        </p>

        {/* Wide screens: all states in a row. */}
        <ol className={styles.list}>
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

        {/* Phones: a native list, so every state is one tap away without scrolling sideways. */}
        <label className={styles.select}>
          <span className="visually-hidden">Демо-состояние</span>
          <select value={current} onChange={(event) => onSelect(event.target.value as Stage)}>
            {DEMO_STATES.map(({ stage, label }, index) => (
              <option key={stage} value={stage}>
                {index + 1}. {label}
              </option>
            ))}
          </select>
        </label>

        <DataSource current={current} />
      </div>
    </nav>
  )
}

const SOURCES = { file: 'Файл', api: 'API' } as const

/** «Данные: Файл | API». The other source is a link to the other build, in the same state. */
function DataSource({ current }: { current: Stage }) {
  const active = apiUrl() ? 'api' : 'file'
  const other = otherVersionUrl()
  return (
    <div className={styles.source} role="group" aria-label="Источник данных">
      <span className={styles.sourceTitle} aria-hidden="true">
        Данные
      </span>
      {(['file', 'api'] as const).map((source) =>
        source === active ? (
          <span key={source} className={styles.option} aria-current="true">
            {SOURCES[source]}
          </span>
        ) : (
          other && (
            <a key={source} className={styles.option} href={`${other}?state=${current}`}>
              {SOURCES[source]}
            </a>
          )
        ),
      )}
    </div>
  )
}
