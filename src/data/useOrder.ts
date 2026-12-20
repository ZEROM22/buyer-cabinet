import { useEffect, useState } from 'react'
import { apiUrl, fetchOrder } from './api'
import { getOrder, SOURCE_ORDER } from './scenarios'
import type { Order, Stage } from './types'

export interface OrderState {
  /** The order to show. While the next state loads, the previous one stays on screen. */
  order: Order | null
  loading: boolean
  failed: boolean
  retry: () => void
}

/** The order for a demo state: from the API if the build has one, otherwise from order.json. */
export function useOrder(stage: Stage): OrderState {
  const api = apiUrl()
  const [loaded, setLoaded] = useState<Order | null>(null)
  const [failedStage, setFailedStage] = useState<Stage | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!api) return
    const controller = new AbortController()
    fetchOrder(api, SOURCE_ORDER.number, stage, controller.signal).then(setLoaded, () => {
      // Switching state cancels the old request: that is not a failure.
      if (!controller.signal.aborted) setFailedStage(stage)
    })
    return () => controller.abort()
  }, [api, stage, attempt])

  const retry = () => {
    setFailedStage(null)
    setAttempt((count) => count + 1)
  }

  if (!api) return { order: getOrder(stage), loading: false, failed: false, retry }
  const failed = failedStage === stage
  return { order: loaded, loading: !failed && loaded?.stage !== stage, failed, retry }
}
