import { Clock } from 'lucide-react'
import { Panel } from '../../components/Panel'
import type { MatchedItem, Order, OrderItem, PendingItem } from '../../data/types'
import { formatEta } from '../../domain/eta'
import { formatMoney, formatQuantity } from '../../domain/money'
import { countOf, POSITION } from '../../domain/plural'
import { getTotalsView } from '../../domain/totals'
import styles from './Positions.module.css'

const PENDING_TEXT = 'Подбираем товар'
const NO_ETA = 'Срок уточняется'

/** Before the invoice exists a pending item will simply be priced; after it, the item is explicitly left out. */
function pendingSumText(order: Order): string {
  return order.invoice ? 'Не входит в итог и счёт' : 'Цена появится после подбора'
}

/** The buyer's request on top, the matched supplier product below, joined by the elbow connector. */
function Match({ item }: { item: OrderItem }) {
  return (
    <div className={styles.match}>
      <p className={styles.ask}>
        <span className="visually-hidden">Вы просили: </span>
        {item.clientName}
      </p>
      {item.status === 'matched' ? (
        <p className={styles.offer}>
          <span className="visually-hidden">Мы предлагаем: </span>
          <span className={styles.offerName}>{item.supplierName}</span>{' '}
          <span className={styles.sku}>
            арт.&nbsp;<span className="num">{item.supplierSku}</span>
          </span>
        </p>
      ) : (
        <p className={`${styles.offer} ${styles.offerPending}`}>
          <Clock aria-hidden="true" className={styles.clock} />
          {PENDING_TEXT}
        </p>
      )}
    </div>
  )
}

function eta(item: MatchedItem): string {
  return item.shippingEta ? formatEta(item.shippingEta) : NO_ETA
}

function TableRow({ item, pendingSum }: { item: OrderItem; pendingSum: string }) {
  if (item.status === 'pending') return <PendingRow item={item} pendingSum={pendingSum} />
  return (
    <tr>
      <td className={`${styles.index} num`}>{item.id}</td>
      <td>
        <Match item={item} />
      </td>
      <td className={`${styles.number} num`}>{formatQuantity(item.quantity, item.unit)}</td>
      <td className={`${styles.number} num`}>{formatMoney(item.unitPriceKopecks)}</td>
      <td className={`${styles.number} ${styles.sum} num`}>{formatMoney(item.lineTotalKopecks)}</td>
      <td className={styles.eta}>{eta(item)}</td>
    </tr>
  )
}

function PendingRow({ item, pendingSum }: { item: PendingItem; pendingSum: string }) {
  return (
    <tr className={styles.pendingRow}>
      <td className={`${styles.index} num`}>{item.id}</td>
      <td>
        <Match item={item} />
      </td>
      <td className={`${styles.number} num`}>{formatQuantity(item.quantity, item.unit)}</td>
      <td colSpan={2} className={`${styles.number} ${styles.muted}`}>
        {pendingSum}
      </td>
      <td className={styles.muted}>После подбора</td>
    </tr>
  )
}

function Card({ item, pendingSum }: { item: OrderItem; pendingSum: string }) {
  return (
    <li className={`${styles.card} ${item.status === 'pending' ? styles.pendingCard : ''}`}>
      <p className={styles.cardIndex}>
        Позиция <span className="num">{item.id}</span>
      </p>
      <Match item={item} />
      {item.status === 'matched' ? (
        <>
          <p className={styles.calc}>
            <span className="num">
              {formatQuantity(item.quantity, item.unit)} × {formatMoney(item.unitPriceKopecks)}
            </span>
            <strong className={`${styles.cardSum} num`}>{formatMoney(item.lineTotalKopecks)}</strong>
          </p>
          <p className={styles.cardEta}>Отгрузка: {eta(item)}</p>
        </>
      ) : (
        <p className={styles.calc}>
          <span className="num">{formatQuantity(item.quantity, item.unit)}</span>
          <span className={styles.muted}>{pendingSum}</span>
        </p>
      )}
    </li>
  )
}

export function Positions({ order }: { order: Order }) {
  const totals = getTotalsView(order)
  const count = countOf(order.items.length, POSITION)
  const pendingSum = pendingSumText(order)

  return (
    <Panel labelledBy="positions-title" flush>
      <div className={styles.head}>
        <h2 id="positions-title" className={styles.heading}>
          Позиции заявки <span className={`${styles.count} num`}>{count}</span>
        </h2>
        <p className={styles.legend}>
          Серым — позиция из вашей заявки, под ней — товар поставщика, который мы подобрали.
        </p>
      </div>

      {/* Wide screens: a real table. Narrower screens get the card list below; CSS shows one of the two. */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <caption className="visually-hidden">Позиции заявки № {order.number}: что вы просили и что мы предлагаем</caption>
          <thead>
            <tr>
              <th scope="col" className={styles.index}>
                №
              </th>
              <th scope="col">Вы просили / мы предлагаем</th>
              <th scope="col" className={styles.number}>
                Кол-во
              </th>
              <th scope="col" className={styles.number}>
                Цена
              </th>
              <th scope="col" className={styles.number}>
                Сумма
              </th>
              <th scope="col">Отгрузка</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <TableRow key={item.id} item={item} pendingSum={pendingSum} />
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={4} className={styles.footLabel}>
                {totals.label}
              </th>
              {totals.amount ? (
                <>
                  <td className={`${styles.number} ${styles.footSum} num`}>{totals.amount}</td>
                  <td className={styles.footNote}>{totals.isFinal ? null : 'Может вырасти'}</td>
                </>
              ) : (
                <td colSpan={2} className={styles.footNote}>
                  Появится после подбора
                </td>
              )}
            </tr>
          </tfoot>
        </table>
      </div>

      <ol className={styles.cards} aria-label={`Позиции заявки № ${order.number}`}>
        {order.items.map((item) => (
          <Card key={item.id} item={item} pendingSum={pendingSum} />
        ))}
      </ol>
    </Panel>
  )
}
