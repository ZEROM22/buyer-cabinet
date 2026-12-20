import { ButtonLink } from '../../components/ButtonLink'
import { Icon } from '../../components/Icon'
import { Panel } from '../../components/Panel'
import { invoiceDownloadName, invoiceHref } from '../../data/assets'
import type { Order } from '../../data/types'
import { getNextStep } from '../../domain/status'
import styles from './NextAction.module.css'

/** The first block: what happens now and what the buyer has to do. */
export function NextAction({ order }: { order: Order }) {
  const step = getNextStep(order)
  return (
    <Panel labelledBy="next-title" tone={step.needsPayment ? 'action' : 'plain'}>
      <h2 id="next-title" className={styles.title}>
        {step.title}
      </h2>
      <p className={styles.text}>{step.text}</p>
      {step.needsPayment && order.invoice && (
        <div className={styles.cta}>
          <ButtonLink
            variant="primary"
            href={invoiceHref(order.invoice)}
            download={invoiceDownloadName(order.invoice)}
            icon={<Icon name="download" />}
          >
            Скачать счёт (PDF)
          </ButtonLink>
          <p className={styles.muted}>{order.invoice.note}</p>
        </div>
      )}
      {step.note && <p className={styles.note}>{step.note}</p>}
    </Panel>
  )
}
