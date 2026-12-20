import { Download } from 'lucide-react'
import { Badge } from '../../components/Badge'
import { ButtonLink } from '../../components/ButtonLink'
import { Panel } from '../../components/Panel'
import { invoiceDownloadName, invoiceHref } from '../../data/assets'
import type { Order } from '../../data/types'
import { getNextAction, getPaymentView } from '../../domain/status'
import { getTotalsView } from '../../domain/totals'
import styles from './Totals.module.css'

export function Totals({ order }: { order: Order }) {
  const view = getTotalsView(order)
  const payment = getPaymentView(order)
  // While payment is awaited the action block already shows the training-invoice note next to the primary button.
  const showInvoiceNote = getNextAction(order).kind !== 'pay'

  return (
    <Panel labelledBy="totals-title">
      <h2 id="totals-title" className={styles.label}>
        {view.label}
      </h2>
      {view.amount ? (
        <p className={`${styles.amount} num`}>{view.amount}</p>
      ) : (
        <p className={styles.noAmount}>Сумма пока не известна</p>
      )}
      <p className={styles.caption}>{view.caption}</p>

      <dl className={styles.payment}>
        <dt>Оплата</dt>
        <dd>
          <Badge tone={payment.tone}>{payment.label}</Badge>
        </dd>
      </dl>

      {order.invoice ? (
        <div className={styles.invoice}>
          <ButtonLink
            variant="secondary"
            block
            href={invoiceHref(order.invoice)}
            download={invoiceDownloadName(order.invoice)}
            icon={<Download />}
          >
            Скачать счёт (PDF)
          </ButtonLink>
          {showInvoiceNote && <p className={styles.caption}>{order.invoice.note}</p>}
        </div>
      ) : (
        <p className={`${styles.caption} ${styles.invoice}`}>Счёт появится здесь, когда мы подберём товары.</p>
      )}
    </Panel>
  )
}
