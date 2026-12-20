import type { Order } from '../../data/types'
import { Badge } from '../../components/Badge'
import { getPaymentView, STAGE_LABELS } from '../../domain/status'
import styles from './OrderHeader.module.css'

export function OrderHeader({ order }: { order: Order }) {
  const payment = getPaymentView(order)
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.title}>
          <h1 className={styles.number}>
            Заявка <span className="num">№&nbsp;{order.number}</span>
          </h1>
          <p className={styles.payer}>{order.payer.name}</p>
        </div>
        <dl className={styles.statuses}>
          <div className={styles.status}>
            <dt className="visually-hidden">Заявка</dt>
            <dd>
              <Badge tone="onInk">{STAGE_LABELS[order.stage]}</Badge>
            </dd>
          </div>
          <div className={styles.status}>
            <dt className="visually-hidden">Оплата</dt>
            <dd>
              <Badge tone={payment.tone === 'neutral' ? 'onInk' : payment.tone}>{payment.label}</Badge>
            </dd>
          </div>
        </dl>
      </div>
    </header>
  )
}
