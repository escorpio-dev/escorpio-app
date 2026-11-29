import type { ReceiveEvent } from '../../server/usage.ts'

/** Tells /api/count that a payment link was made or paid. Fire and forget: counting never blocks or breaks the page. */
export function countEvent(event: ReceiveEvent) {
  try {
    const body = JSON.stringify({ event })
    if (navigator.sendBeacon?.('/api/count', new Blob([body], { type: 'text/plain' }))) return
    void fetch('/api/count', { method: 'POST', body, keepalive: true }).catch(() => {})
  } catch {
    // Counting must never break the page.
  }
}
