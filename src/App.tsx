import { useEffect } from 'react'
import { getOrder } from './data/scenarios'
import { getDocumentTitle } from './domain/status'
import { DemoSwitcher, useDemoState } from './features/DemoSwitcher'
import { NextAction } from './features/NextAction'
import { OrderHeader } from './features/OrderHeader'
import { Payer } from './features/Payer'
import { Positions } from './features/Positions'
import { ProgressSteps } from './features/ProgressSteps'
import { Totals } from './features/Totals'
import styles from './App.module.css'

const REPO_URL = 'https://github.com/ZEROM22/buyer-cabinet'

export function App() {
  const [state, selectState] = useDemoState()
  const order = getOrder(state)
  const title = getDocumentTitle(order)

  useEffect(() => {
    document.title = title
  }, [title])

  return (
    <>
      <a className={styles.skip} href="#main">
        Перейти к заявке
      </a>
      <DemoSwitcher current={state} onSelect={selectState} />
      <OrderHeader order={order} />

      <main id="main" className={styles.page} tabIndex={-1}>
        {/* Phones reorder these blocks by importance via `order` (wrappers use display: contents). */}
        <div className={styles.primary}>
          <div className={styles.action}>
            <NextAction order={order} />
          </div>
          <div className={styles.progress}>
            <ProgressSteps order={order} />
          </div>
        </div>
        <div className={styles.aside}>
          <div className={styles.totals}>
            <Totals order={order} />
          </div>
          <div className={styles.payer}>
            <Payer payer={order.payer} />
          </div>
        </div>
        <div className={styles.positions}>
          <Positions order={order} />
        </div>
      </main>

      <footer className={styles.footer}>
        <p>
          Прототип кабинета покупателя на учебных данных. <a href={REPO_URL}>Исходный код на GitHub</a>
        </p>
      </footer>
    </>
  )
}
