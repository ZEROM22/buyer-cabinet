import type { ReactNode } from 'react'
import styles from './Panel.module.css'

interface PanelProps {
  /** Heading id, so the section is announced by its title. */
  labelledBy: string
  tone?: 'plain' | 'action'
  /** No inline padding: the content (a full-width table) handles its own edges. */
  flush?: boolean
  className?: string
  children: ReactNode
}

export function Panel({ labelledBy, tone = 'plain', flush, className, children }: PanelProps) {
  return (
    <section aria-labelledby={labelledBy} className={[styles.panel, styles[tone], flush ? styles.flush : '', className].filter(Boolean).join(' ')}>
      {children}
    </section>
  )
}
