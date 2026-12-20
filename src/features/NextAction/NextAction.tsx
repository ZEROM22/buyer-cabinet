import { Download } from 'lucide-react'
import { ButtonLink } from '../../components/ButtonLink'
import { Panel } from '../../components/Panel'
import { invoiceDownloadName, invoiceHref } from '../../data/assets'
import type { Order } from '../../data/types'
import { getNextAction } from '../../domain/status'
import styles from './NextAction.module.css'

/** "What we need from you" — the first block on the page; its heading answers "do I need to act?". */
export function NextAction({ order }: { order: Order }) {
  const action = getNextAction(order)
  const mustAct = action.kind === 'pay'

  return (
    <Panel labelledBy="next-action-title" tone={mustAct ? 'action' : 'plain'}>
      <h2 id="next-action-title" className={styles.title}>
        {action.title}
      </h2>
      <p className={styles.text}>{action.text}</p>
      {mustAct && order.invoice && (
        <div className={styles.cta}>
          <ButtonLink
            variant="primary"
            block
            href={invoiceHref(order.invoice)}
            download={invoiceDownloadName(order.invoice)}
            icon={<Download />}
          >
            Скачать счёт (PDF)
          </ButtonLink>
          <p className={styles.training}>{order.invoice.note}</p>
        </div>
      )}
      {action.pendingNote && (
        <p className={`${styles.note} ${mustAct ? styles.noteOnAction : ''}`}>{action.pendingNote}</p>
      )}
    </Panel>
  )
}
