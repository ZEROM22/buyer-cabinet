import { Icon } from '../../components/Icon'
import { Panel } from '../../components/Panel'
import type { MatchedItem, Order, OrderItem } from '../../data/types'
import { formatEta } from '../../domain/eta'
import { formatMoney, formatQuantity } from '../../domain/money'
import { countOf, POSITION } from '../../domain/plural'
import { getTotal } from '../../domain/totals'
import styles from './Positions.module.css'

/** The buyer's wording on top, the matched product below, joined by a line. */
function Product({ item }: { item: OrderItem }) {
  return (
    <>
      <p className={styles.request}>В заявке: {item.clientName}</p>
      {item.status === 'matched' ? (
        <p className={styles.offer}>
          {item.supplierName} <span className={styles.sku}>арт.&nbsp;{item.supplierSku}</span>
        </p>
      ) : (
        <p className={`${styles.offer} ${styles.searching}`}>
          <Icon name="clock" size={16} />
          Подбираем товар
        </p>
      )}
    </>
  )
}

const eta = (item: MatchedItem) => (item.shippingEta ? formatEta(item.shippingEta) : 'Уточняется')

export function Positions({ order }: { order: Order }) {
  const total = getTotal(order)
  // Before the invoice, a pending item simply has no price yet. After it, the item is left out of the invoice.
  const noPrice = order.invoice ? 'Не входит в счёт' : 'Цена после подбора'

  return (
    <Panel labelledBy="items-title" flush>
      <h2 id="items-title" className={styles.heading}>
        Товары <span className={styles.count}>{countOf(order.items.length, POSITION)}</span>
      </h2>

      {/* Wide screens get the table, narrow ones the cards; CSS shows one of them. */}
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">№</th>
            <th scope="col">Товар</th>
            <th scope="col" className={styles.number}>Кол-во</th>
            <th scope="col" className={styles.number}>Цена</th>
            <th scope="col" className={styles.number}>Сумма</th>
            <th scope="col">Срок отгрузки</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.id} className={item.status === 'pending' ? styles.pendingRow : undefined}>
              <td className={`${styles.index} num`}>{item.id}</td>
              <td>
                <Product item={item} />
              </td>
              <td className={`${styles.number} num`}>{formatQuantity(item.quantity, item.unit)}</td>
              {item.status === 'matched' ? (
                <>
                  <td className={`${styles.number} num`}>{formatMoney(item.unitPriceKopecks)}</td>
                  <td className={`${styles.number} ${styles.sum} num`}>{formatMoney(item.lineTotalKopecks)}</td>
                  <td className={styles.muted}>{eta(item)}</td>
                </>
              ) : (
                <>
                  <td colSpan={2} className={`${styles.number} ${styles.muted}`}>{noPrice}</td>
                  <td className={styles.muted}>Уточняется</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={4} className={styles.footLabel}>
              {total.amount ? `${total.label}, ${total.scope}` : total.label}
            </th>
            {total.amount ? (
              <>
                <td className={`${styles.number} ${styles.footSum} num`}>{total.amount}</td>
                <td className={styles.muted}>{total.canGrow ? 'Может вырасти' : null}</td>
              </>
            ) : (
              <td colSpan={2} className={styles.muted}>
                {total.note}
              </td>
            )}
          </tr>
        </tfoot>
      </table>

      <ol className={styles.cards}>
        {order.items.map((item) => (
          <li key={item.id} className={`${styles.card} ${item.status === 'pending' ? styles.pendingRow : ''}`}>
            <p className={styles.muted}>Позиция {item.id}</p>
            <Product item={item} />
            <p className={styles.calc}>
              <span className="num">
                {formatQuantity(item.quantity, item.unit)}
                {item.status === 'matched' && <> × {formatMoney(item.unitPriceKopecks)}</>}
              </span>
              {item.status === 'matched' ? (
                <strong className={`${styles.cardSum} num`}>{formatMoney(item.lineTotalKopecks)}</strong>
              ) : (
                <span className={styles.muted}>{noPrice}</span>
              )}
            </p>
            {item.status === 'matched' && <p className={styles.muted}>Срок отгрузки: {eta(item)}</p>}
          </li>
        ))}
      </ol>
    </Panel>
  )
}
