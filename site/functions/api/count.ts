// POST /api/count {"event":"link"|"paid"}: the Receive page reports that a payment link was made, the Pay page that
// one was paid (server/usage.ts). Signing and paying happen in the browser, so this is the only way /stats can count
// them. Nothing else is sent or kept: no address, amount, memo or reference. Only same-origin reports from the site
// are recorded; anything else gets the same empty answer and is dropped. The counts can still be faked by hand, and
// /stats says so.
import { RECEIVE_EVENTS, record, sourceOf, type ReceiveEvent, type UsageEnv } from '../../server/usage.ts'

type Ctx = { request: Request; env?: UsageEnv }

const MAX_BODY = 200
const done = (status: number) => new Response(null, { status, headers: { 'cache-control': 'no-store' } })

export async function onRequestPost(ctx: Ctx) {
  const text = await ctx.request.text()
  if (text.length > MAX_BODY) return done(413)
  let event: unknown
  try {
    event = (JSON.parse(text) as { event?: unknown })?.event
  } catch {
    return done(400)
  }
  if (!RECEIVE_EVENTS.includes(event as ReceiveEvent)) return done(400)
  const source = sourceOf(ctx.request)
  if (source === 'site') record(ctx.env, { kind: 'receive', name: event as ReceiveEvent, source })
  return done(204)
}
