import { Panel } from '../../components/Panel'
import type { Buyer as BuyerData } from '../../data/types'
import styles from './Buyer.module.css'

export function Buyer({ buyer }: { buyer: BuyerData }) {
  return (
    <Panel labelledBy="buyer-title">
      <h2 id="buyer-title" className={styles.heading}>
        Покупатель
      </h2>
      <dl className={styles.list}>
        <dt>Организация</dt>
        <dd>{buyer.name}</dd>
        <dt>ИНН</dt>
        <dd className="num">{buyer.inn}</dd>
        <dt>КПП</dt>
        <dd className="num">{buyer.kpp}</dd>
        <dt>Адрес</dt>
        <dd>{buyer.address}</dd>
        <dt>E-mail</dt>
        <dd>
          <a href={`mailto:${buyer.email}`}>{buyer.email}</a>
        </dd>
      </dl>
    </Panel>
  )
}
