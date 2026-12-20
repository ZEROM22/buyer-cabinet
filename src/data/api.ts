import { parseApiOrder } from './parseOrder'
import type { Order, Stage } from './types'

/** The API address, set at build time with VITE_API_URL. Without it the page uses the bundled order.json. */
export const apiUrl = (): string | undefined => import.meta.env.VITE_API_URL || undefined

export async function fetchOrder(api: string, number: string, stage: Stage, signal: AbortSignal): Promise<Order> {
  const response = await fetch(`${api}/api/orders/${number}?state=${stage}`, { signal })
  if (!response.ok) throw new Error(`API answered ${response.status}`)
  return parseApiOrder(await response.json())
}
