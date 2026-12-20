import { Icon } from '../../components/Icon'
import { Panel } from '../../components/Panel'
import type { Order } from '../../data/types'
import { getSteps, type StepState } from '../../domain/status'
import { splitItems } from '../../domain/totals'
import styles from './ProgressSteps.module.css'

// Read by screen readers after the step title; sighted users see the marker.
const STATE_TEXT: Record<StepState, string> = { done: 'пройден', current: 'текущий этап', upcoming: 'впереди' }

export function ProgressSteps({ order }: { order: Order }) {
  const { matched } = splitItems(order.items)
  return (
    <Panel labelledBy="steps-title">
      <h2 id="steps-title" className={styles.heading}>
        Этапы
      </h2>
      <ol className={styles.steps}>
        {getSteps(order).map((step) => (
          <li
            key={step.stage}
            className={`${styles.step} ${styles[step.state]}`}
            aria-current={step.state === 'current' ? 'step' : undefined}
          >
            <span className={styles.track}>
              <span className={styles.marker}>{step.state === 'done' && <Icon name="check" size={14} />}</span>
            </span>
            <span className={styles.body}>
              <span className={styles.title}>{step.title}</span>
              <span className="visually-hidden">, {STATE_TEXT[step.state]}</span>
              {step.detail && <span className={styles.detail}>{step.detail}</span>}
            </span>
          </li>
        ))}
      </ol>

      <div className={styles.matching}>
        <p className={styles.matchingText}>
          Подобрано <span className="num">{matched.length} из {order.items.length}</span>
        </p>
        <ol className={styles.segments} aria-hidden="true">
          {order.items.map((item) => (
            <li key={item.id} className={item.status === 'matched' ? styles.matched : styles.pending} />
          ))}
        </ol>
      </div>
    </Panel>
  )
}
