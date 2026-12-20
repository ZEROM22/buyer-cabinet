import { Badge } from '../../components/Badge'
import { ButtonLink } from '../../components/ButtonLink'
import { Icon } from '../../components/Icon'
import { Panel } from '../../components/Panel'
import { invoiceDownloadName, invoiceHref } from '../../data/assets'
import type { Order } from '../../data/types'
import { PAYMENT_LABELS, PAYMENT_TONES } from '../../domain/status'
import { getTotal } from '../../domain/totals'
import styles from './Totals.module.css'

export function Totals({ order }: { order: Order }) {
  const total = getTotal(order)
  // While payment is awaited, the first block already shows this note next to the main button.
  const showInvoiceNote = order.payment !== 'awaiting'

  return (
    <Panel labelledBy="total-title">
      <h2 id="total-title" className={styles.label}>
        {total.label}
        {total.amount && <span className={styles.scope}>{total.scope}</span>}
      </h2>
      {total.amount && <p className={`${styles.amount} num`}>{total.amount}</p>}
      <p className={styles.muted}>{total.note}</p>

      <dl className={styles.payment}>
        <dt>Оплата</dt>
        <dd>
          <Badge tone={PAYMENT_TONES[order.payment]}>{PAYMENT_LABELS[order.payment]}</Badge>
        </dd>
      </dl>

      {order.invoice ? (
        <div className={styles.invoice}>
          <ButtonLink
            variant="secondary"
            href={invoiceHref(order.invoice)}
            download={invoiceDownloadName(order.invoice)}
            icon={<Icon name="download" />}
          >
            Скачать счёт (PDF)
          </ButtonLink>
          {showInvoiceNote && <p className={styles.muted}>{order.invoice.note}</p>}
        </div>
      ) : (
        <p className={`${styles.muted} ${styles.invoice}`}>Счёт появится после подбора товаров.</p>
      )}
    </Panel>
  )
}
