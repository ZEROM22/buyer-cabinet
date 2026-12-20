import { Badge } from '../../components/Badge'
import { Panel } from '../../components/Panel'
import type { Order } from '../../data/types'
import { PAYMENT_LABELS, PAYMENT_TONES } from '../../domain/status'
import { getTotal } from '../../domain/totals'
import { InvoiceLink } from '../InvoiceLink'
import styles from './Totals.module.css'

interface TotalsProps {
  order: Order
  /** Shows only the items left out of the sum in the list. */
  onShowExcluded: () => void
}

export function Totals({ order, onShowExcluded }: TotalsProps) {
  const total = getTotal(order)

  return (
    <Panel labelledBy="total-title">
      <h2 id="total-title" className={styles.label}>
        {total.label}
        {total.amount && <span className={styles.scope}>{total.scope}</span>}
      </h2>
      {total.amount && <p className={`${styles.amount} num`}>{total.amount}</p>}
      {total.note && <p className={styles.muted}>{total.note}</p>}
      {total.excluded && (
        <p className={styles.muted}>
          {total.excluded}.{' '}
          <a href="#items-title" onClick={onShowExcluded}>
            Показать
          </a>
        </p>
      )}

      <dl className={styles.payment}>
        <dt>Оплата</dt>
        <dd>
          <Badge tone={PAYMENT_TONES[order.payment]}>{PAYMENT_LABELS[order.payment]}</Badge>
        </dd>
      </dl>

      {order.invoice ? (
        <div className={styles.invoice}>
          <InvoiceLink order={order} invoice={order.invoice} variant="secondary" />
        </div>
      ) : (
        <p className={`${styles.muted} ${styles.invoice}`}>Счёт появится после подбора товаров.</p>
      )}
    </Panel>
  )
}
