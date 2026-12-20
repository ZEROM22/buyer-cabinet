import { useCallback, useEffect, useState } from 'react'
import { parseDemoState } from '../../data/scenarios'
import type { DemoState } from '../../data/types'

function readState(): DemoState {
  return parseDemoState(new URLSearchParams(window.location.search).get('state'))
}

/** The selected demo state lives in the URL (?state=…), so every state has its own shareable link. */
export function useDemoState(): [DemoState, (next: DemoState) => void] {
  const [state, setState] = useState<DemoState>(readState)

  useEffect(() => {
    const onPopState = () => setState(readState())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const select = useCallback((next: DemoState) => {
    const url = new URL(window.location.href)
    url.searchParams.set('state', next)
    window.history.pushState(null, '', url)
    setState(next)
  }, [])

  return [state, select]
}

export function demoStateHref(state: DemoState): string {
  return `?state=${state}`
}
