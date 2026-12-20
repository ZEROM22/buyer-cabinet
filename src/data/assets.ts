import type { Invoice } from './types'

/**
 * The invoice PDF is a static file in public/. Its URL is built from Vite's BASE_URL because GitHub Pages serves the
 * site under /<repo>/; the root-absolute `invoice.url` from order.json would miss it (docs/DECISIONS.md, D-06).
 */
export function invoiceHref(invoice: Invoice): string {
  return `${import.meta.env.BASE_URL}${invoice.filename}`
}

/** Saved file name, e.g. "DEMO-853933.pdf". */
export function invoiceDownloadName(invoice: Invoice): string {
  return `${invoice.number}.pdf`
}
