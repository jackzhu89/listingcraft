// ListingCraft — Deno Deploy entrypoint (Deno.serve + Deno KV, HTML embedded in pages.js)
import { PAGES } from './pages.js'

const FREE_LIMIT = 5
const PRO_LIMIT = 200
const SESSION_DAYS = 30
const MARKETPLACES = new Set(['Amazon', 'Shopify', 'Etsy'])

function env(name) {
  return Deno.env.get(name) || ''
}

function cfg() {
  return {
    apiKey: env('DEEPSEEK_API_KEY'),
    baseUrl: (env('DEEPSEEK_BASE_URL') || 'https://api.deepseek.com').replace(/\/$/, ''),
    model: env('MODEL') || 'deepseek-chat',
    gumroadToken: env('GUMROAD_ACCESS_TOKEN'),
    gumroadProductId: env('GUMROAD_PRODUCT_ID'),
  }
}

let kv = null
try {
  kv = await Deno.openKv()
} catch {
  kv = null
}
const memUsage = new Map()
const memSessions = new Map()

function monthKey() {
  return new Date().toISOString().slice(0, 7)
}

async function getCount(key) {
  const month = monthKey()
  if (kv) {
    const r = await kv.get(['usage', month, key])
    return (r.value && r.value.count) || 0
  }
  return memUsage.get(`${month}:${key}`) || 0
}

async function bumpCount(key) {
  const month = monthKey()
  if (kv) {
    const k = ['usage', month, key]
    const r = await kv.get(k)
    const count = ((r.value && r.value.count) || 0) + 1
    await kv.set(k, { count })
    return count
  }
  const k = `${month}:${key}`
  const count = (memUsage.get(k) || 0) + 1
  memUsage.set(k, count)
  return count
}

async function saveSession(sid, email) {
  const exp = Date.now() + SESSION_DAYS * 86400 * 1000
  if (kv) await kv.set(['session', sid], { email, exp })
  else memSessions.set(sid, { email, exp })
}

function getCookie(req, name) {
  const raw = req.headers.get('cookie') || ''
  for (const part of raw.split(';')) {
    const i = part.indexOf('=')
    if (i < 0) continue
    if (part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim())
  }
  return null
}

async function sessionEmail(req) {
  const sid = getCookie(req, 'lc_session')
  if (!sid) return null
  let s = null
  if (kv) {
    const r = await kv.get(['session', sid])
    s = r.value
  } else {
    s = memSessions.get(sid)
  }
  if (!s || s.exp < Date.now()) return null
  return s.email
}

function clientIp(req) {
  const fwd = req.headers.get('x-forwarded-for') || ''
  return fwd.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown'
}

async function identity(req) {
  const email = await sessionEmail(req)
  if (email) return { key: `pro:${email}`, email, pro: true, limit: PRO_LIMIT }
  return { key: clientIp(req), email: null, pro: false, limit: FREE_LIMIT }
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  })
}

function html(body) {
  return new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8' } })
}

const SYSTEM_PROMPT = `You are an expert e-commerce copywriter. Rewrite the seller's product information into a high-converting marketplace listing.
Rules:
- Write native-level English for US/UK buyers.
- Keep facts accurate; do not invent specs, certifications, or claims the seller did not provide.
- Respect platform limits: Amazon title <= 200 chars; bullets 5 items, each <= 250 chars.
- Output STRICT JSON only, with keys: title (string), bullets (array of 5 strings), description (string, 2 short paragraphs).
- No markdown, no code fences.`

async function rewrite(c, { product, marketplace }) {
  const resp = await fetch(`${c.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${c.apiKey}` },
    body: JSON.stringify({
      model: c.model,
      response_format: { type: 'json_object' },
      temperature: 0.7,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Marketplace: ${marketplace}\n\nProduct info:\n${product}` },
      ],
    }),
  })
  const text = await resp.text()
  if (!resp.ok) throw new Error(`upstream ${resp.status}: ${text.slice(0, 300)}`)
  let content
  try {
    content = JSON.parse(text).choices[0].message.content
  } catch {
    throw new Error('upstream returned unexpected payload')
  }
  const cleaned = String(content).replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim()
  let parsed
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    throw new Error('model output was not valid JSON')
  }
  return {
    title: String(parsed.title || '').slice(0, 500),
    bullets: Array.isArray(parsed.bullets) ? parsed.bullets.slice(0, 8).map((b) => String(b).slice(0, 400)) : [],
    description: String(parsed.description || '').slice(0, 3000),
  }
}

async function findActivePurchase(c, email) {
  const url = new URL('https://api.gumroad.com/v2/sales')
  url.searchParams.set('access_token', c.gumroadToken)
  url.searchParams.set('email', email)
  url.searchParams.set('product_id', c.gumroadProductId)
  const resp = await fetch(url, { headers: { accept: 'application/json' } })
  const text = await resp.text()
  if (!resp.ok) throw new Error(`Gumroad API ${resp.status}`)
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Gumroad API returned invalid JSON')
  }
  if (!data.success) throw new Error('Gumroad API rejected the request')
  const sales = Array.isArray(data.sales) ? data.sales : []
  return (
    sales.find(
      (s) =>
        s.product_id === c.gumroadProductId &&
        s.paid !== false &&
        s.ended !== true &&
        !s.partially_refunded &&
        !s.chargedback &&
        !s.disputed
    ) || null
  )
}

async function handler(req) {
  const url = new URL(req.url)
  const path = url.pathname

  if (req.method === 'GET') {
    if (Object.prototype.hasOwnProperty.call(PAGES, path)) return html(PAGES[path])
    if (path === '/healthz') return json({ ok: true })

    if (path === '/api/usage') {
      const ident = await identity(req)
      const used = await getCount(ident.key)
      return json({
        used,
        limit: ident.limit,
        remaining: Math.max(0, ident.limit - used),
        pro: ident.pro,
        email: ident.email,
      })
    }
  }

  if (req.method === 'POST' && path === '/api/pro/unlock') {
    const c = cfg()
    if (!c.gumroadToken || !c.gumroadProductId) return json({ error: 'Unlock is not configured yet.' }, 503)
    let body
    try {
      body = await req.json()
    } catch {
      return json({ error: 'Invalid JSON body.' }, 400)
    }
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'Please enter a valid email address.' }, 400)
    let sale
    try {
      sale = await findActivePurchase(c, email)
    } catch (err) {
      return json({ error: `Verification failed: ${err.message}` }, 502)
    }
    if (!sale) return json({ error: 'No active Pro subscription found for that email.' }, 403)
    const sid = crypto.randomUUID()
    await saveSession(sid, email)
    const used = await getCount(`pro:${email}`)
    return json(
      { ok: true, email, pro: true, used, limit: PRO_LIMIT, remaining: Math.max(0, PRO_LIMIT - used) },
      200,
      { 'set-cookie': `lc_session=${encodeURIComponent(sid)}; HttpOnly; Path=/; Max-Age=${SESSION_DAYS * 86400}; SameSite=Lax` }
    )
  }

  if (req.method === 'POST' && path === '/api/rewrite') {
    const c = cfg()
    const ident = await identity(req)
    const remaining = Math.max(0, ident.limit - (await getCount(ident.key)))
    if (!c.apiKey) return json({ error: 'Service not configured: missing API key.' }, 503)
    if (remaining <= 0) {
      return json(
        {
          error: ident.pro
            ? 'Monthly Pro quota reached. It resets next month.'
            : 'Free limit reached. Subscribe to Pro for 200 rewrites/month.',
        },
        402
      )
    }
    let body
    try {
      body = await req.json()
    } catch {
      return json({ error: 'Invalid JSON body.' }, 400)
    }
    const product = typeof body.product === 'string' ? body.product.trim() : ''
    const marketplace = MARKETPLACES.has(body.marketplace) ? body.marketplace : 'Amazon'
    if (product.length < 10 || product.length > 4000) {
      return json({ error: 'Product info must be 10–4000 characters.' }, 400)
    }
    try {
      const result = await rewrite(c, { product, marketplace })
      const used = await bumpCount(ident.key)
      return json({ ...result, remaining: Math.max(0, ident.limit - used), pro: ident.pro, limit: ident.limit })
    } catch (err) {
      return json({ error: `Rewrite failed: ${err.message}` }, 502)
    }
  }

  return json({ error: 'not found' }, 404)
}

Deno.serve(handler)
