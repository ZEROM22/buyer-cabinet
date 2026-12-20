import type { ReactNode } from 'react'
import styles from './ButtonLink.module.css'

interface ButtonLinkProps {
  href: string
  /** File name for the browser's download; omit for plain navigation. */
  download?: string
  variant: 'primary' | 'secondary'
  icon?: ReactNode
  /** Stretch to the container width on phones. */
  block?: boolean
  children: ReactNode
}

/** A link styled as a button: downloads and navigation are links, not <button>s. */
export function ButtonLink({ href, download, variant, icon, block, children }: ButtonLinkProps) {
  const className = [styles.button, styles[variant], block ? styles.block : ''].filter(Boolean).join(' ')
  return (
    <a className={className} href={href} download={download}>
      {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
      {children}
    </a>
  )
}
