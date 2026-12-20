import { Panel, PanelTitle } from '../../components/Panel'
import type { Order } from '../../data/types'
import { getNextStep } from '../../domain/status'
import { InvoiceLink } from '../InvoiceLink'
import styles from './NextAction.module.css'

/** The first block: what happens now and what the buyer has to do. */
export function NextAction({ order }: { order: Order }) {
  const step = getNextStep(order)
  return (
    <Panel labelledBy="next-title" tone={step.needsPayment ? 'action' : 'plain'}>
      <PanelTitle id="next-title">{step.title}</PanelTitle>
      <p className={styles.text}>{step.text}</p>
      {step.needsPayment && order.invoice && (
        <div className={styles.cta}>
          <InvoiceLink order={order} invoice={order.invoice} variant="primary" />
        </div>
      )}
    </Panel>
  )
}
