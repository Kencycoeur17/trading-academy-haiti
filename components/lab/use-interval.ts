'use client'

import { useEffect, useEffectEvent } from 'react'

export function useInterval(cb: () => void, ms: number | null) {
  const tick = useEffectEvent(cb)
  useEffect(() => {
    if (ms === null) return
    const id = setInterval(() => tick(), ms)
    return () => clearInterval(id)
  }, [ms])
}
