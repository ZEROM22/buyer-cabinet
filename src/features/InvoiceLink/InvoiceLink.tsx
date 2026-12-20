import { ButtonLink } from '../../components/ButtonLink'
import { Icon } from '../../components/Icon'
import { invoiceDownloadName, invoiceHref } from '../../data/assets'
import type { Invoice, Order } from '../../data/types'

interface InvoiceLinkProps {
  order: Order
  invoice: Invoice
  variant: 'primary' | 'secondary'
}

/** «Скачать счёт (PDF)»: the main button while payment is due, an outlined one next to the sum. */
export function InvoiceLink({ order, invoice, variant }: InvoiceLinkProps) {
  return (
    <ButtonLink
      variant={variant}
      href={invoiceHref(order, invoice)}
      download={invoiceDownloadName(invoice)}
      icon={<Icon name="download" />}
    >
      Скачать счёт (PDF)
    </ButtonLink>
  )
}
