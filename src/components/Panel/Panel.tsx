import type { ReactNode } from 'react'
import styles from './Panel.module.css'

interface PanelProps {
  /** Id of the heading inside, so screen readers announce the section by its title. */
  labelledBy: string
  tone?: 'plain' | 'action'
  /** No side padding: for a table that runs edge to edge. */
  flush?: boolean
  children: ReactNode
}

export function Panel({ labelledBy, tone = 'plain', flush = false, children }: PanelProps) {
  const className = `${styles.panel} ${styles[tone]} ${flush ? styles.flush : ''}`
  return (
    <section aria-labelledby={labelledBy} className={className}>
      {children}
    </section>
  )
}
