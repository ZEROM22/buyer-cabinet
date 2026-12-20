import { useEffect, useState } from 'react'
import { parseStage } from '../../data/scenarios'
import type { Stage } from '../../data/types'

const readStage = () => parseStage(new URLSearchParams(window.location.search).get('state'))

/** The link to a state. Other query parameters, such as ?order=, are kept. */
export function stateHref(stage: Stage): string {
  const params = new URLSearchParams(window.location.search)
  params.set('state', stage)
  return `?${params}`
}

/** The demo state lives in the URL (?state=…): every state has its own link, and Back works. */
export function useDemoState(): [Stage, (stage: Stage) => void] {
  const [stage, setStage] = useState(readStage)

  useEffect(() => {
    const onPopState = () => setStage(readStage())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const select = (next: Stage) => {
    window.history.pushState(null, '', stateHref(next))
    setStage(next)
  }
  return [stage, select]
}
