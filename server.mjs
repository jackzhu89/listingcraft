// ListingCraft — zero-dependency MVP server (Node 20+)
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT || 8787)
const PUBLIC_DIR = path.join(__dirname, 'public')
const DATA_DIR = path.join(__dirname, 'data')
const USAGE_FILE = path.join(DATA_DIR, 'usage.json')
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json')
const CONFIG_FILE = path.join(__dirname, 'config.json')

const FREE_LIMIT = 5
const PRO_LIMIT = 200
const SESSION_DAYS = 30
const MARKETPLACES = new Set(['Amazon', 'Shopify', 'Etsy'])

fs.mkdirSync(DATA_DIR, { recursive: true })

function loadConfig() {
  let cfg = {}
  try {
    cfg = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
  } catch {}
  return {
    apiKey: process.env.DEEPSEEK_API_KEY || cfg.apiKey || '',
    baseUrl: (process.env.DEEPSEEK_BASE_URL || cfg.baseUrl || 'https://api.deepseek.com').replace(/\/$/, ''),
    model: process.env.MODEL || cfg.model || 'deepseek-chat',
    gumroadToken: process.env.GUMROAD_ACCESS_TOKEN || cfg.gumroadToken || '',
    gumroadProductId: process.env.GUMROAD_PRODUCT_ID || cfg.gumroadProductId || '',
  }
}

function monthKey() {
  return new Date().toISOString().slice(0, 7)
}

function loadUsage() {
  try {
    return JSON.parse(fs.readFileSync(USAGE_FILE, 'utf8'))
  } catch {
    return {}
  }
}

function saveUsage(usage) {
  fs.writeFileSync(USAGE_FILE, JSON.stringify(usage, null, 2))
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.length) return fwd.split(',')[0].trim()
  return req.socket.remoteAddress || 'unknown'
}

function getCount(usage, key) {
  const entry = usage[key]
  if (!entry || entry.month !== monthKey()) return 0
  return entry.count || 0
}

function bumpCount(usage, key) {
  const count = getCount(usage, key) + 1
  usage[key] = { month: monthKey(), count }
  saveUsage(usage)
  return count
}

function parseCookies(req) {
  const out = {}
  const raw = req.headers.cookie || ''
  for (const part of raw.split(';')) {
    const i = part.indexOf('=')
    if (i < 0) continue
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim())
  }
  return out
}

function loadSessions() {
  try {
    return JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf8'))
  } catch {
    return {}
  }
}

function saveSessions(sessions) {
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2))
}

function sessionEmail(req) {
  const sid = parseCookies(req)['lc_session']
  if (!sid) return null
  const sessions = loadSessions()
  const s = sessions[sid]
  if (!s || s.exp < Date.now()) return null
  return s.email
}

// Returns the quota identity for this request: a paid user (by verified email) or a free IP.
function getIdentity(req) {
  const email = sessionEmail(req)
  if (email) return { key: `pro:${email}`, email, pro: true, limit: PRO_LIMIT }
  return { key: clientIp(req), email: null, pro: false, limit: FREE_LIMIT }
}

function readBody(req, limit = 20 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > limit) {
        reject(new Error('Request too large'))
        req.destroy()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function sendJson(res, status, data, headers = {}) {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
    ...headers,
  })
  res.end(body)
}

const SYSTEM_PROMPT = `You are an expert e-commerce copywriter. Rewrite the seller's product information into a high-converting marketplace listing.
Rules:
- Write native-level English for US/UK buyers.
- Keep facts accurate; do not invent specs, certifications, or claims the seller did not provide.
- Respect platform limits: Amazon title <= 200 chars; bullets 5 items, each <= 250 chars.
- Output STRICT JSON only, with keys: title (string), bullets (array of 5 strings), description (string, 2 short paragraphs).
- No markdown, no code fences.`

async function rewrite(cfg, { product, marketplace }) {
  const resp = await fetch(`${cfg.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      response_format: { type: 'json_object' },
      temperature: 0.7,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Marketplace: ${marketplace}\n\nProduct info:\n${product}`,
        },
      ],
    }),
  })
  const text = await resp.text()
  if (!resp.ok) {
    throw new Error(`upstream ${resp.status}: ${text.slice(0, 300)}`)
  }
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

// Ask Gumroad whether this email has an active (not ended, not refunded) subscription to our product.
async function findActivePurchase(cfg, email) {
  const url = new URL('https://api.gumroad.com/v2/sales')
  url.searchParams.set('access_token', cfg.gumroadToken)
  url.searchParams.set('email', email)
  url.searchParams.set('product_id', cfg.gumroadProductId)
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
        s.product_id === cfg.gumroadProductId &&
        s.paid !== false &&
        s.ended !== true &&
        !s.partially_refunded &&
        !s.chargedback &&
        !s.disputed
    ) || null
  )
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost')

    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      const html = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'))
      res.writeHead(200, { 'content-type': MIME['.html'], 'content-length': html.length })
      res.end(html)
      return
    }

    if (req.method === 'GET' && url.pathname.startsWith('/static/')) {
      const rel = path.normalize(url.pathname.slice('/static/'.length))
      if (rel.includes('..')) return sendJson(res, 400, { error: 'bad path' })
      const file = path.join(PUBLIC_DIR, rel)
      if (!fs.existsSync(file)) return sendJson(res, 404, { error: 'not found' })
      const data = fs.readFileSync(file)
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'content-length': data.length })
      res.end(data)
      return
    }

    if (req.method === 'GET' && url.pathname === '/api/usage') {
      const ident = getIdentity(req)
      const usage = loadUsage()
      const used = getCount(usage, ident.key)
      return sendJson(res, 200, {
        used,
        limit: ident.limit,
        remaining: Math.max(0, ident.limit - used),
        pro: ident.pro,
        email: ident.email,
      })
    }

    if (req.method === 'POST' && url.pathname === '/api/pro/unlock') {
      const cfg = loadConfig()
      if (!cfg.gumroadToken || !cfg.gumroadProductId) {
        return sendJson(res, 503, { error: 'Unlock is not configured yet.' })
      }
      let body
      try {
        body = JSON.parse(await readBody(req))
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON body.' })
      }
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        return sendJson(res, 400, { error: 'Please enter a valid email address.' })
      }
      let sale
      try {
        sale = await findActivePurchase(cfg, email)
      } catch (err) {
        return sendJson(res, 502, { error: `Verification failed: ${err.message}` })
      }
      if (!sale) {
        return sendJson(res, 403, { error: 'No active Pro subscription found for that email.' })
      }
      const sessions = loadSessions()
      const now = Date.now()
      for (const [k, v] of Object.entries(sessions)) if (v.exp < now) delete sessions[k]
      const sid = crypto.randomUUID()
      sessions[sid] = { email, exp: now + SESSION_DAYS * 86400 * 1000 }
      saveSessions(sessions)
      const usage = loadUsage()
      const used = getCount(usage, `pro:${email}`)
      return sendJson(
        res,
        200,
        { ok: true, email, pro: true, used, limit: PRO_LIMIT, remaining: Math.max(0, PRO_LIMIT - used) },
        { 'set-cookie': `lc_session=${encodeURIComponent(sid)}; HttpOnly; Path=/; Max-Age=${SESSION_DAYS * 86400}; SameSite=Lax` }
      )
    }

    if (req.method === 'POST' && url.pathname === '/api/rewrite') {
      const cfg = loadConfig()
      const usage = loadUsage()
      const ident = getIdentity(req)
      const remaining = Math.max(0, ident.limit - getCount(usage, ident.key))

      if (!cfg.apiKey) {
        return sendJson(res, 503, { error: 'Service not configured: missing API key.' })
      }
      if (remaining <= 0) {
        return sendJson(res, 402, {
          error: ident.pro
            ? 'Monthly Pro quota reached. It resets next month.'
            : 'Free limit reached. Subscribe to Pro for 200 rewrites/month.',
        })
      }

      let body
      try {
        body = JSON.parse(await readBody(req))
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON body.' })
      }
      const product = typeof body.product === 'string' ? body.product.trim() : ''
      const marketplace = MARKETPLACES.has(body.marketplace) ? body.marketplace : 'Amazon'
      if (product.length < 10 || product.length > 4000) {
        return sendJson(res, 400, { error: 'Product info must be 10–4000 characters.' })
      }

      try {
        const result = await rewrite(cfg, { product, marketplace })
        const used = bumpCount(usage, ident.key)
        return sendJson(res, 200, {
          ...result,
          remaining: Math.max(0, ident.limit - used),
          pro: ident.pro,
          limit: ident.limit,
        })
      } catch (err) {
        return sendJson(res, 502, { error: `Rewrite failed: ${err.message}` })
      }
    }

    sendJson(res, 404, { error: 'not found' })
  } catch (err) {
    sendJson(res, 500, { error: 'internal error' })
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`ListingCraft listening on http://127.0.0.1:${PORT}`)
})
