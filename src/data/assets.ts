import { apiUrl } from './api'
import type { Invoice, Order } from './types'

/** From the API if the build has one. Otherwise a static file: the site may live under a sub-path
 * (GitHub Pages: /buyer-cabinet/), so it uses Vite's BASE_URL. */
export function invoiceHref(order: Order, invoice: Invoice): string {
  const api = apiUrl()
  return api
    ? `${api}/api/orders/${order.number}/invoice.pdf?state=${order.stage}`
    : `${import.meta.env.BASE_URL}${invoice.filename}`
}

/** Saved as "DEMO-853933.pdf". */
export const invoiceDownloadName = (invoice: Invoice) => `${invoice.number}.pdf`
