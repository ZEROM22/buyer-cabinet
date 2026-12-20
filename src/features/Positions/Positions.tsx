import { Icon } from '../../components/Icon'
import { Panel } from '../../components/Panel'
import type { MatchedItem, Order, OrderItem } from '../../data/types'
import { formatEta } from '../../domain/eta'
import { formatMoney, formatQuantity } from '../../domain/money'
import { countOf, POSITION } from '../../domain/plural'
import { getTotal, splitItems } from '../../domain/totals'
import styles from './Positions.module.css'

export type ItemFilter = 'all' | 'matched' | 'pending'

interface PositionsProps {
  order: Order
  filter: ItemFilter
  onFilter: (filter: ItemFilter) => void
}

/** The matched product first, the buyer's wording under it. */
function Product({ item }: { item: OrderItem }) {
  return (
    <>
      {item.status === 'matched' ? (
        <p className={styles.name}>
          {item.supplierName} <span className={styles.sku}>арт.&nbsp;{item.supplierSku}</span>
        </p>
      ) : (
        <p className={`${styles.name} ${styles.searching}`}>
          <Icon name="clock" size={16} />
          Идёт подбор товара
        </p>
      )}
      <p className={styles.request}>В заявке: {item.clientName}</p>
    </>
  )
}

const eta = (item: MatchedItem) => (item.shippingEta ? formatEta(item.shippingEta) : 'Уточняется')

export function Positions({ order, filter, onFilter }: PositionsProps) {
  const total = getTotal(order)
  const { matched, pending } = splitItems(order.items)
  // The filter only makes sense when both kinds of items are present.
  const filters = matched.length > 0 && pending.length > 0
  const shown = filters ? { all: order.items, matched, pending }[filter] : order.items
  // Before the invoice a pending item simply has no price yet. After it, the item is left out of the invoice.
  const noPrice = order.invoice ? 'Не входит в счёт' : 'Цена уточняется'

  const options: { value: ItemFilter; label: string; count: number }[] = [
    { value: 'all', label: 'Все', count: order.items.length },
    { value: 'matched', label: 'Подобраны', count: matched.length },
    { value: 'pending', label: 'В подборе', count: pending.length },
  ]

  return (
    <Panel labelledBy="items-title" flush>
      <div className={styles.top}>
        <h2 id="items-title" className={styles.heading}>
          Товары <span className={styles.count}>{countOf(order.items.length, POSITION)}</span>
        </h2>
        {filters && (
          <div className={styles.filters} role="group" aria-label="Показать товары">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                className={styles.filter}
                aria-pressed={filter === option.value}
                onClick={() => onFilter(option.value)}
              >
                {option.label} <span className="num">{option.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Wide screens get the table, narrow ones the cards; CSS shows one of them. */}
      <table className={styles.table}>
        {/* Fixed widths: the columns stay in place when the filter changes the rows. */}
        <colgroup>
          <col className={styles.colIndex} />
          <col />
          <col className={styles.colQuantity} />
          <col className={styles.colPrice} />
          <col className={styles.colSum} />
          <col className={styles.colEta} />
        </colgroup>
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
          {shown.map((item) => (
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
                  <td className={styles.eta}>{eta(item)}</td>
                </>
              ) : (
                <>
                  <td colSpan={2} className={`${styles.number} ${styles.muted}`}>{noPrice}</td>
                  <td className={`${styles.eta} ${styles.muted}`}>Уточняется</td>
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
                <td />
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
        {shown.map((item) => (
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
