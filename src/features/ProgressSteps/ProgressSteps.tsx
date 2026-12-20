import { Icon } from '../../components/Icon'
import { Panel, PanelTitle } from '../../components/Panel'
import type { Order } from '../../data/types'
import { getSteps, type StepState } from '../../domain/status'
import { splitItems } from '../../domain/totals'
import styles from './ProgressSteps.module.css'

/** Up to this many items get a segment each; more turn into one continuous bar. */
const MAX_SEGMENTS = 30

// Read by screen readers after the step title; sighted users see the marker.
const STATE_TEXT: Record<StepState, string> = { done: 'пройден', current: 'текущий этап', upcoming: 'впереди' }

export function ProgressSteps({ order }: { order: Order }) {
  const { matched } = splitItems(order.items)
  return (
    <Panel labelledBy="steps-title">
      <PanelTitle id="steps-title">Этапы</PanelTitle>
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
        <p className="muted">
          Подобрано <span className="num">{matched.length}&nbsp;из&nbsp;{order.items.length}</span>
        </p>
        {order.items.length <= MAX_SEGMENTS ? (
          <ol className={styles.segments} aria-hidden="true">
            {order.items.map((item) => (
              <li key={item.id} className={item.status === 'matched' ? styles.matched : styles.pending} />
            ))}
          </ol>
        ) : (
          <div className={`${styles.bar} ${styles.pending}`} aria-hidden="true">
            <div className={styles.matched} style={{ width: `${(matched.length / order.items.length) * 100}%` }} />
          </div>
        )}
      </div>
    </Panel>
  )
}
