import type { ReactNode } from 'react'
import styles from './ButtonLink.module.css'

interface ButtonLinkProps {
  href: string
  /** File name to save as. */
  download?: string
  variant: 'primary' | 'secondary'
  icon?: ReactNode
  children: ReactNode
}

/** A link that looks like a button. Full width on phones. */
export function ButtonLink({ href, download, variant, icon, children }: ButtonLinkProps) {
  return (
    <a className={`${styles.button} ${styles[variant]}`} href={href} download={download}>
      {icon}
      {children}
    </a>
  )
}
