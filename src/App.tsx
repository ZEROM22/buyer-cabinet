import { useEffect, useState } from 'react'
import { useOrder } from './data/useOrder'
import { getDocumentTitle } from './domain/status'
import { Buyer } from './features/Buyer'
import { DemoSwitcher, useDemoState } from './features/DemoSwitcher'
import { NextAction } from './features/NextAction'
import { OrderHeader } from './features/OrderHeader'
import { Positions, type ItemFilter } from './features/Positions'
import { ProgressSteps } from './features/ProgressSteps'
import { Totals } from './features/Totals'
import styles from './App.module.css'

export function App() {
  const [stage, selectStage] = useDemoState()
  const { order, loading, failed, retry } = useOrder(stage)
  const [itemFilter, setItemFilter] = useState<ItemFilter>('all')
  const title = order ? getDocumentTitle(order) : 'Кабинет покупателя'

  useEffect(() => {
    document.title = title
  }, [title])

  return (
    <>
      <a className={styles.skip} href="#main">
        К содержимому
      </a>
      <DemoSwitcher current={stage} onSelect={selectStage} />
      {order && <OrderHeader order={order} />}

      {failed ? (
        <main id="main" className={styles.message} tabIndex={-1}>
          <p role="alert">Не удалось загрузить заявку.</p>
          <button type="button" className={styles.retry} onClick={retry}>
            Повторить
          </button>
        </main>
      ) : !order ? (
        <main id="main" className={styles.message} tabIndex={-1} aria-busy="true">
          <p role="status">Загрузка заявки…</p>
        </main>
      ) : (
        <main id="main" className={styles.page} tabIndex={-1} aria-busy={loading}>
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
      )}
    </>
  )
}
