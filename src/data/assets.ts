import type { Invoice } from './types'

// The site may live under a sub-path (GitHub Pages: /buyer-cabinet/), so static files use Vite's BASE_URL.
export const invoiceHref = (invoice: Invoice) => `${import.meta.env.BASE_URL}${invoice.filename}`

/** Saved as "DEMO-853933.pdf". */
export const invoiceDownloadName = (invoice: Invoice) => `${invoice.number}.pdf`
