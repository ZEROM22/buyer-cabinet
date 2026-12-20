import { Panel } from '../../components/Panel'
import type { Payer as PayerData } from '../../data/types'
import styles from './Payer.module.css'

export function Payer({ payer }: { payer: PayerData }) {
  return (
    <Panel labelledBy="payer-title">
      <h2 id="payer-title" className={styles.heading}>
        Покупатель и плательщик
      </h2>
      <dl className={styles.list}>
        <dt>Организация</dt>
        <dd>{payer.name}</dd>
        <dt>ИНН</dt>
        <dd className="num">{payer.inn}</dd>
        <dt>КПП</dt>
        <dd className="num">{payer.kpp}</dd>
        <dt>Адрес</dt>
        <dd>{payer.address}</dd>
        <dt>Эл. почта</dt>
        <dd>
          <a href={`mailto:${payer.email}`}>{payer.email}</a>
        </dd>
      </dl>
      {payer.isFictional && <p className={styles.note}>{payer.note}</p>}
    </Panel>
  )
}
