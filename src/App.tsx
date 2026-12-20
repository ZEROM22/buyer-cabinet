import { useEffect, useState } from 'react'
import { getOrder } from './data/scenarios'
import { getDocumentTitle } from './domain/status'
import { DemoSwitcher, useDemoState } from './features/DemoSwitcher'
import { NextAction } from './features/NextAction'
import { OrderHeader } from './features/OrderHeader'
import { Buyer } from './features/Buyer'
import { Positions, type ItemFilter } from './features/Positions'
import { ProgressSteps } from './features/ProgressSteps'
import { Totals } from './features/Totals'
import styles from './App.module.css'

export function App() {
  const [stage, selectStage] = useDemoState()
  const order = getOrder(stage)
  const title = getDocumentTitle(order)
  const [itemFilter, setItemFilter] = useState<ItemFilter>('all')

  useEffect(() => {
    document.title = title
  }, [title])

  return (
    <>
      <a className={styles.skip} href="#main">
        К содержимому
      </a>
      <DemoSwitcher current={stage} onSelect={selectStage} />
      <OrderHeader order={order} />

      <main id="main" className={styles.page} tabIndex={-1}>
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
            <Totals order={order} onShowExcluded={() => setItemFilter('pending')} />
          </div>
          <div className={styles.buyer}>
            <Buyer buyer={order.buyer} />
          </div>
        </div>
        <div className={styles.positions}>
          <Positions order={order} filter={itemFilter} onFilter={setItemFilter} />
        </div>
      </main>
    </>
  )
}
