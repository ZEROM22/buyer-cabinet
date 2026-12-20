import { Badge } from '../../components/Badge'
import type { Order } from '../../data/types'
import { getOrderTitle, PAYMENT_LABELS, PAYMENT_TONES, STAGE_LABELS } from '../../domain/status'
import styles from './OrderHeader.module.css'

export function OrderHeader({ order }: { order: Order }) {
  const paymentTone = PAYMENT_TONES[order.payment]
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div>
          <h1 className={styles.number}>{getOrderTitle(order)}</h1>
          <p className={styles.buyer}>{order.buyer.name}</p>
        </div>
        <dl className={styles.statuses}>
          <dt className="visually-hidden">Статус</dt>
          <dd>
            <Badge tone="onInk">{STAGE_LABELS[order.stage]}</Badge>
          </dd>
          <dt className="visually-hidden">Оплата</dt>
          <dd>
            <Badge tone={paymentTone === 'neutral' ? 'onInk' : paymentTone}>{PAYMENT_LABELS[order.payment]}</Badge>
          </dd>
        </dl>
      </div>
    </header>
  )
}
