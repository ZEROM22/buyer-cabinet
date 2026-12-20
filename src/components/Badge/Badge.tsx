import type { ReactNode } from 'react'
import styles from './Badge.module.css'

export type BadgeTone = 'neutral' | 'action' | 'done' | 'pending' | 'onInk'

interface BadgeProps {
  tone: BadgeTone
  icon?: ReactNode
  children: ReactNode
}

/** A short status label. Status is never colour-only: the text always names it. */
export function Badge({ tone, icon, children }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
      {children}
    </span>
  )
}
