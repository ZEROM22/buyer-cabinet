import { Check } from 'lucide-react'
import { Panel } from '../../components/Panel'
import type { Order } from '../../data/types'
import { getSteps, type StepState } from '../../domain/status'
import { getTotals } from '../../domain/totals'
import styles from './ProgressSteps.module.css'

const STATE_TEXT: Record<StepState, string> = {
  done: 'пройден',
  current: 'сейчас',
  upcoming: 'впереди',
}

export function ProgressSteps({ order }: { order: Order }) {
  const steps = getSteps(order)
  const { matched, totalCount } = getTotals(order)

  return (
    <Panel labelledBy="progress-title">
      <h2 id="progress-title" className={styles.heading}>
        Ход заявки
      </h2>
      <ol className={styles.steps}>
        {steps.map((step) => (
          <li
            key={step.stage}
            className={`${styles.step} ${styles[step.state]}`}
            aria-current={step.state === 'current' ? 'step' : undefined}
          >
            <span className={styles.track} aria-hidden="true">
              <span className={styles.marker}>{step.state === 'done' && <Check />}</span>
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
          Подобрано <span className="num">{matched.length} из {totalCount}</span>
        </p>
        <ol className={styles.segments} aria-hidden="true">
          {order.items.map((item) => (
            <li
              key={item.id}
              className={item.status === 'matched' ? styles.segMatched : styles.segPending}
              title={`Позиция ${item.id}: ${item.status === 'matched' ? 'подобрана' : 'в подборе'}`}
            />
          ))}
        </ol>
      </div>
    </Panel>
  )
}
