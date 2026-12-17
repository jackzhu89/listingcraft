// ListingCraft — Cloudflare Workers entrypoint (single file, KV binding optional: variable name KV)
const PAGES = {
  "/": "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>ListingCraft — Rewrite your product listings in 10 seconds</title>\n<meta name=\"description\" content=\"Paste your product details and get an SEO-ready, native-sounding English listing — title, bullet points and description. Built for Amazon & Shopify sellers.\">\n<style>\n  :root {\n    --bg: #f6f7fb; --card: #fff; --ink: #17202e; --muted: #5b6675;\n    --line: #e3e7ef; --accent: #2f6df6; --accent-ink: #fff; --ok: #18794e;\n  }\n  * { box-sizing: border-box; }\n  html, body { margin: 0; padding: 0; }\n  body {\n    font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif;\n    background: var(--bg); color: var(--ink); line-height: 1.55;\n    -webkit-font-smoothing: antialiased;\n  }\n  a { color: inherit; }\n  .wrap { max-width: 980px; margin: 0 auto; padding: 0 20px; }\n  header.site {\n    display: flex; align-items: center; justify-content: space-between;\n    padding: 18px 0;\n  }\n  .logo { font-weight: 800; font-size: 18px; letter-spacing: -0.02em; }\n  .logo span { color: var(--accent); }\n  .nav a { text-decoration: none; color: var(--muted); font-size: 14px; margin-left: 18px; }\n  .hero { padding: 56px 0 40px; text-align: center; }\n  .hero h1 { font-size: clamp(30px, 5vw, 48px); line-height: 1.12; letter-spacing: -0.03em; margin: 0 0 16px; }\n  .hero p { color: var(--muted); font-size: 18px; max-width: 620px; margin: 0 auto 26px; }\n  .cta { display: inline-block; background: var(--accent); color: var(--accent-ink); text-decoration: none; font-weight: 700; padding: 13px 26px; border-radius: 10px; font-size: 16px; }\n  .cta:hover { filter: brightness(1.05); }\n  .badge { display: inline-block; background: #e8efff; color: var(--accent); border-radius: 999px; padding: 4px 12px; font-size: 13px; font-weight: 600; margin-bottom: 18px; }\n  .card { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 24px; }\n  section { padding: 30px 0; }\n  h2 { font-size: 24px; letter-spacing: -0.02em; margin: 0 0 18px; }\n  .grid3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }\n  .step { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 20px; }\n  .step .n { width: 28px; height: 28px; border-radius: 50%; background: var(--accent); color: #fff; display: grid; place-items: center; font-weight: 700; font-size: 14px; margin-bottom: 10px; }\n  .step h3 { margin: 0 0 6px; font-size: 16px; }\n  .step p { margin: 0; color: var(--muted); font-size: 14px; }\n  .tool { padding-top: 10px; }\n  label { display: block; font-weight: 600; font-size: 14px; margin: 14px 0 6px; }\n  textarea, select, input[type=\"email\"] {\n    width: 100%; font: inherit; padding: 12px; border-radius: 10px;\n    border: 1px solid var(--line); background: #fff; color: var(--ink);\n  }\n  textarea { min-height: 130px; resize: vertical; }\n  .row { display: grid; grid-template-columns: 1fr 180px; gap: 12px; }\n  @media (max-width: 600px) { .row { grid-template-columns: 1fr; } }\n  button.primary {\n    margin-top: 16px; width: 100%; background: var(--accent); color: #fff; border: 0;\n    border-radius: 10px; padding: 13px; font: inherit; font-weight: 700; cursor: pointer;\n  }\n  button.primary:disabled { opacity: 0.55; cursor: default; }\n  .meta { color: var(--muted); font-size: 13px; margin-top: 8px; min-height: 18px; }\n  .error { color: #b42318; }\n  .result { margin-top: 22px; display: none; }\n  .result h3 { margin: 18px 0 6px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }\n  .result .title-out { font-weight: 700; font-size: 17px; }\n  .result ul { margin: 0; padding-left: 20px; }\n  .result li { margin-bottom: 6px; }\n  .result p { margin: 0; white-space: pre-wrap; }\n  .copy { background: #eef1f7; border: 0; border-radius: 8px; padding: 6px 12px; font: inherit; font-size: 13px; cursor: pointer; margin-top: 6px; }\n  .pricing { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }\n  .plan { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 20px; }\n  .plan h3 { margin: 0 0 4px; font-size: 16px; }\n  .plan .price { font-size: 30px; font-weight: 800; letter-spacing: -0.02em; margin: 6px 0; }\n  .plan .price small { font-size: 14px; font-weight: 500; color: var(--muted); }\n  .plan ul { margin: 10px 0 0; padding-left: 18px; color: var(--muted); font-size: 14px; }\n  .plan.popular { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); position: relative; }\n  .popular .tag { position: absolute; top: -11px; left: 16px; background: var(--accent); color: #fff; font-size: 12px; font-weight: 700; padding: 2px 10px; border-radius: 999px; }\n  details { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 14px 18px; margin-bottom: 10px; }\n  details summary { cursor: pointer; font-weight: 600; }\n  details p { color: var(--muted); margin: 10px 0 4px; font-size: 15px; }\n  footer { border-top: 1px solid var(--line); margin-top: 30px; padding: 22px 0 40px; color: var(--muted); font-size: 13px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }\n  footer a { text-decoration: none; margin-right: 14px; }\n  .ok { color: var(--ok); }\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <header class=\"site\">\n    <div class=\"logo\">Listing<span>Craft</span></div>\n    <nav class=\"nav\">\n      <a href=\"#tool\">Try it</a>\n      <a href=\"#pricing\">Pricing</a>\n      <a href=\"#faq\">FAQ</a>\n    </nav>\n  </header>\n\n  <section class=\"hero\">\n    <div class=\"badge\">Built for Amazon &amp; Shopify sellers</div>\n    <h1>Rewrite your product listings in 10 seconds.<br>Rank higher, convert better.</h1>\n    <p>Paste your product details and get an SEO-ready, native-sounding English listing — title, bullet points and description included.</p>\n    <a class=\"cta\" href=\"#tool\">Try 5 rewrites free — no credit card</a>\n  </section>\n\n  <section>\n    <h2>How it works</h2>\n    <div class=\"grid3\">\n      <div class=\"step\"><div class=\"n\">1</div><h3>Paste your details</h3><p>Drop in your current listing or a rough description of the product.</p></div>\n      <div class=\"step\"><div class=\"n\">2</div><h3>Pick your marketplace</h3><p>Amazon, Shopify or Etsy — the rules adapt automatically.</p></div>\n      <div class=\"step\"><div class=\"n\">3</div><h3>Publish instantly</h3><p>Copy a keyword-aware title, five bullets and a clean description.</p></div>\n    </div>\n  </section>\n\n  <section id=\"tool\" class=\"tool\">\n    <h2>Try it now</h2>\n    <div class=\"card\">\n      <label for=\"product\">Product info</label>\n      <textarea id=\"product\" placeholder=\"e.g. Stainless steel insulated water bottle, 32 oz, keeps drinks cold 24h / hot 12h, leak-proof lid, fits car cup holders...\"></textarea>\n      <div class=\"row\">\n        <div>\n          <label for=\"marketplace\">Marketplace</label>\n          <select id=\"marketplace\">\n            <option>Amazon</option>\n            <option>Shopify</option>\n            <option>Etsy</option>\n          </select>\n        </div>\n      </div>\n      <button class=\"primary\" id=\"go\">Rewrite my listing</button>\n      <div class=\"meta\" id=\"meta\">Loading free quota…</div>\n      <div class=\"result\" id=\"result\">\n        <h3>Title <button class=\"copy\" data-copy=\"title\">Copy</button></h3>\n        <div class=\"title-out\" id=\"out-title\"></div>\n        <h3>Bullet points <button class=\"copy\" data-copy=\"bullets\">Copy</button></h3>\n        <ul id=\"out-bullets\"></ul>\n        <h3>Description <button class=\"copy\" data-copy=\"description\">Copy</button></h3>\n        <p id=\"out-description\"></p>\n      </div>\n    </div>\n  </section>\n\n  <section id=\"pricing\">\n    <h2>Simple pricing</h2>\n    <div class=\"pricing\">\n      <div class=\"plan\">\n        <h3>Free</h3>\n        <div class=\"price\">$0</div>\n        <ul><li>5 rewrites / month</li><li>All marketplaces</li></ul>\n      </div>\n      <div class=\"plan popular\">\n        <span class=\"tag\">Most popular</span>\n        <h3>Pro</h3>\n        <div class=\"price\">$19<small>/mo</small></div>\n        <ul><li>200 rewrites / month</li><li>All marketplaces</li><li>Priority processing</li></ul>\n        <a class=\"cta\" style=\"margin-top:14px; padding:10px 18px; font-size:14px\" href=\"https://zhiverse314.gumroad.com/l/lbwjax\" target=\"_blank\" rel=\"noopener\">Subscribe — $19/month</a>\n      </div>\n    </div>\n  </section>\n\n  <section id=\"unlock\">\n    <h2>Already subscribed?</h2>\n    <div class=\"card\">\n      <p style=\"margin:0;color:var(--muted);font-size:14px\">Enter the email you used at Gumroad checkout to unlock 200 rewrites per month.</p>\n      <div class=\"row\">\n        <div>\n          <label for=\"pro-email\">Purchase email</label>\n          <input id=\"pro-email\" type=\"email\" placeholder=\"you@example.com\" autocomplete=\"email\">\n        </div>\n        <div>\n          <label>&nbsp;</label>\n          <button class=\"primary\" id=\"unlock\" type=\"button\" style=\"margin-top:0\">Unlock Pro</button>\n        </div>\n      </div>\n      <div class=\"meta\" id=\"unlock-meta\"></div>\n    </div>\n  </section>\n\n  <section id=\"faq\">\n    <h2>FAQ</h2>\n    <details><summary>Is it optimized for Amazon?</summary><p>Yes — titles follow Amazon character limits and bullets follow best-practice length.</p></details>\n    <details><summary>Can I cancel anytime?</summary><p>Yes, monthly, no lock-in.</p></details>\n    <details><summary>Who owns the copy?</summary><p>You do. The output is yours to publish without restriction.</p></details>\n  </section>\n\n  <footer>\n    <div>\n      <a href=\"/static/terms.html\">Terms</a><a href=\"/static/privacy.html\">Privacy</a><a href=\"/static/refund.html\">Refund policy</a><a href=\"mailto:support@listingcraft.app\">Contact</a>\n    </div>\n    <div>© ListingCraft</div>\n  </footer>\n</div>\n\n<script>\nconst FREE_LIMIT = 5\nconst $ = (id) => document.getElementById(id)\nlet remaining = FREE_LIMIT\nlet lastResult = null\n\nfunction setMeta(text, isError) {\n  const el = $('meta')\n  el.textContent = text\n  el.className = 'meta' + (isError ? ' error' : '')\n}\n\nasync function loadUsage() {\n  try {\n    const r = await fetch('/api/usage')\n    if (r.ok) {\n      const d = await r.json()\n      remaining = d.remaining\n      const label = d.pro ? 'Pro quota' : 'Free quota'\n      setMeta(`${label}: ${d.remaining} / ${d.limit} rewrites left this month.`)\n    }\n  } catch {}\n}\n\n$('go').addEventListener('click', async () => {\n  const product = $('product').value.trim()\n  if (product.length < 10) {\n    setMeta('Please describe your product first (at least 10 characters).', true)\n    return\n  }\n  if (remaining <= 0) {\n    setMeta('Quota reached. Subscribe to Pro or unlock your Pro email to continue.', true)\n    return\n  }\n  $('go').disabled = true\n  setMeta('Rewriting your listing…')\n  try {\n    const r = await fetch('/api/rewrite', {\n      method: 'POST',\n      headers: { 'content-type': 'application/json' },\n      body: JSON.stringify({ product, marketplace: $('marketplace').value })\n    })\n    const d = await r.json()\n    if (!r.ok) {\n      setMeta(d.error || 'Something went wrong.', true)\n      return\n    }\n    lastResult = d\n    remaining = d.remaining\n    $('out-title').textContent = d.title || ''\n    $('out-bullets').innerHTML = ''\n    ;(d.bullets || []).forEach((b) => {\n      const li = document.createElement('li')\n      li.textContent = b\n      $('out-bullets').appendChild(li)\n    })\n    $('out-description').textContent = d.description || ''\n    $('result').style.display = 'block'\n    setMeta(`Done. ${d.pro ? 'Pro quota' : 'Free quota'}: ${d.remaining} left this month.`)\n    $('result').scrollIntoView({ behavior: 'smooth', block: 'start' })\n  } catch {\n    setMeta('Network error — please try again.', true)\n  } finally {\n    $('go').disabled = false\n  }\n})\n\ndocument.querySelectorAll('.copy').forEach((btn) => {\n  btn.addEventListener('click', () => {\n    if (!lastResult) return\n    const key = btn.dataset.copy\n    const text = key === 'bullets'\n      ? (lastResult.bullets || []).map((b) => '• ' + b).join('\\n')\n      : (lastResult[key] || '')\n    navigator.clipboard?.writeText(text).catch(() => {})\n    const old = btn.textContent\n    btn.textContent = 'Copied'\n    setTimeout(() => { btn.textContent = old }, 1200)\n  })\n})\n\nfunction setUnlockMeta(text, isError) {\n  const el = $('unlock-meta')\n  el.textContent = text\n  el.className = 'meta' + (isError ? ' error' : '')\n}\n\n$('unlock').addEventListener('click', async () => {\n  const email = $('pro-email').value.trim()\n  if (!email) {\n    setUnlockMeta('Please enter the email you used at checkout.', true)\n    return\n  }\n  $('unlock').disabled = true\n  setUnlockMeta('Checking your subscription…')\n  try {\n    const r = await fetch('/api/pro/unlock', {\n      method: 'POST',\n      headers: { 'content-type': 'application/json' },\n      body: JSON.stringify({ email })\n    })\n    const d = await r.json()\n    if (!r.ok) {\n      setUnlockMeta(d.error || 'Unlock failed.', true)\n      return\n    }\n    setUnlockMeta(`Pro unlocked for ${d.email}. ${d.remaining} rewrites left this month.`)\n    await loadUsage()\n  } catch {\n    setUnlockMeta('Network error — please try again.', true)\n  } finally {\n    $('unlock').disabled = false\n  }\n})\n\nloadUsage()\n</script>\n</body>\n</html>\n",
  "/static/terms.html": "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Terms of Service — ListingCraft</title>\n<style>\n  body { font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif; color: #17202e; line-height: 1.6; max-width: 760px; margin: 0 auto; padding: 32px 20px 60px; background: #f6f7fb; }\n  h1 { font-size: 28px; letter-spacing: -0.02em; }\n  h2 { font-size: 18px; margin-top: 28px; }\n  p, li { color: #333c4a; }\n  .back { display: inline-block; margin-bottom: 20px; color: #2f6df6; text-decoration: none; }\n  .updated { color: #5b6675; font-size: 14px; }\n</style>\n</head>\n<body>\n<a class=\"back\" href=\"/\">← Back to ListingCraft</a>\n<h1>Terms of Service</h1>\n<p class=\"updated\">Last updated: December 17, 2026</p>\n\n<p>Welcome to ListingCraft (\"we\", \"us\", \"our\"). By using our website and services, you agree to these Terms of Service. If you do not agree, please do not use the service.</p>\n\n<h2>1. The Service</h2>\n<p>ListingCraft generates product listing copy — titles, bullet points, and descriptions — from the information you provide. Output is generated by automated AI systems and may contain inaccuracies. You are responsible for reviewing and editing any output before publishing it, and for ensuring your listing complies with the rules of your marketplace (e.g., Amazon, Shopify, Etsy).</p>\n\n<h2>2. Eligibility and Acceptable Use</h2>\n<p>You must be at least 18 years old or the age of majority in your jurisdiction. You agree not to misuse the service: no unlawful content, no attempts to interfere with or overload the service, no scraping or resale of the service itself, and no submitting content you do not have the right to use.</p>\n\n<h2>3. Free Allowance and Paid Plans</h2>\n<p>New users receive a limited free allowance (currently 5 rewrites per month). Paid plans, where offered, are billed monthly in advance and renew automatically until cancelled. Prices and allowances are shown on the pricing section of our website. Cancellation and refunds are governed by our Refund Policy.</p>\n\n<h2>4. Your Content and Results</h2>\n<p>You retain all rights to the product information you submit. You are solely responsible for your input. Subject to these Terms, you own the listing copy generated from your input and may use it commercially without restriction. We do not guarantee search rankings, sales, or traffic.</p>\n\n<h2>5. Third-Party Services</h2>\n<p>We use third-party providers (including an AI model provider and a payment processor) to operate the service. Their own terms and privacy practices apply to their handling of data.</p>\n\n<h2>6. Disclaimers</h2>\n<p>The service is provided \"as is\" and \"as available\" without warranties of any kind, express or implied, including fitness for a particular purpose and non-infringement. We do not warrant that the service will be uninterrupted or error-free.</p>\n\n<h2>7. Limitation of Liability</h2>\n<p>To the maximum extent permitted by law, ListingCraft and its operators will not be liable for any indirect, incidental, special, consequential, or punitive damages, or for any loss of profits, revenue, or data, arising from your use of the service. Our total liability for any claim will not exceed the amount you paid us in the twelve months before the claim.</p>\n\n<h2>8. Changes to These Terms</h2>\n<p>We may update these Terms from time to time. Continued use of the service after changes take effect constitutes acceptance of the revised Terms.</p>\n\n<h2>9. Contact</h2>\n<p>Questions about these Terms: <a href=\"mailto:support@listingcraft.app\">support@listingcraft.app</a></p>\n</body>\n</html>\n",
  "/static/privacy.html": "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Privacy Policy — ListingCraft</title>\n<style>\n  body { font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif; color: #17202e; line-height: 1.6; max-width: 760px; margin: 0 auto; padding: 32px 20px 60px; background: #f6f7fb; }\n  h1 { font-size: 28px; letter-spacing: -0.02em; }\n  h2 { font-size: 18px; margin-top: 28px; }\n  p, li { color: #333c4a; }\n  .back { display: inline-block; margin-bottom: 20px; color: #2f6df6; text-decoration: none; }\n  .updated { color: #5b6675; font-size: 14px; }\n</style>\n</head>\n<body>\n<a class=\"back\" href=\"/\">← Back to ListingCraft</a>\n<h1>Privacy Policy</h1>\n<p class=\"updated\">Last updated: December 17, 2026</p>\n\n<p>This policy explains what information ListingCraft (\"we\", \"us\") collects when you use our service, how we use it, and your rights.</p>\n\n<h2>1. Information We Collect</h2>\n<ul>\n  <li><strong>Product information you submit</strong> — the text you paste into the rewrite form, used solely to generate your listing copy.</li>\n  <li><strong>Usage and technical data</strong> — your IP address (used to enforce the free allowance), request counts, and basic request metadata.</li>\n  <li><strong>Payment data</strong> — if you purchase a paid plan, payment details are collected and processed by our payment processor. We do not store full card details.</li>\n</ul>\n\n<h2>2. How We Use Information</h2>\n<p>We use information to provide and improve the service, enforce usage limits, prevent abuse, process payments, and respond to support requests. We do not sell your personal information.</p>\n\n<h2>3. Third-Party Processors</h2>\n<p>We share submitted product text with an AI model provider (DeepSeek) solely to generate the requested listing copy. Payment processing is handled by a third-party merchant of record. Hosting providers process technical data on our behalf.</p>\n\n<h2>4. Data Retention</h2>\n<p>We retain usage counters (IP and monthly count) for service operation and abuse prevention. We do not maintain a long-term store of the product text you submit; it is transmitted to the AI provider for processing. Records required for payments or legal compliance may be retained as required by law.</p>\n\n<h2>5. Your Rights</h2>\n<p>Depending on where you live (including the EEA/UK under GDPR and California under CCPA), you may have the right to access, correct, delete, or restrict processing of your personal data, and to object to certain processing. To exercise these rights, contact us at the email below.</p>\n\n<h2>6. Cookies</h2>\n<p>The service currently does not set advertising or tracking cookies. Essential technical mechanisms may be used to operate the service.</p>\n\n<h2>7. Children</h2>\n<p>The service is not directed to children under 18, and we do not knowingly collect personal information from them.</p>\n\n<h2>8. Changes</h2>\n<p>We may update this policy. Material changes will be reflected by the \"Last updated\" date above.</p>\n\n<h2>9. Contact</h2>\n<p>Privacy questions: <a href=\"mailto:support@listingcraft.app\">support@listingcraft.app</a></p>\n</body>\n</html>\n",
  "/static/refund.html": "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Refund Policy — ListingCraft</title>\n<style>\n  body { font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif; color: #17202e; line-height: 1.6; max-width: 760px; margin: 0 auto; padding: 32px 20px 60px; background: #f6f7fb; }\n  h1 { font-size: 28px; letter-spacing: -0.02em; }\n  h2 { font-size: 18px; margin-top: 28px; }\n  p, li { color: #333c4a; }\n  .back { display: inline-block; margin-bottom: 20px; color: #2f6df6; text-decoration: none; }\n  .updated { color: #5b6675; font-size: 14px; }\n</style>\n</head>\n<body>\n<a class=\"back\" href=\"/\">← Back to ListingCraft</a>\n<h1>Refund Policy</h1>\n<p class=\"updated\">Last updated: December 17, 2026</p>\n\n<h2>1. Free Tier</h2>\n<p>You can try ListingCraft for free (currently 5 rewrites per month) before deciding whether to subscribe.</p>\n\n<h2>2. Paid Subscriptions</h2>\n<p>Paid plans are billed monthly in advance and renew automatically. You can cancel at any time; cancellation takes effect at the end of the current billing period, and you keep access until then.</p>\n\n<h2>3. Refunds</h2>\n<p>If you are not satisfied with your first paid subscription, you may request a full refund within 14 days of the initial purchase. Contact us at the email below and we will process it through the payment provider. Refunds for renewal periods are not provided, except where required by applicable law.</p>\n\n<h2>4. Payment Processor</h2>\n<p>Payments are processed by our merchant of record. Any refund we approve will be returned via the original payment method by that provider.</p>\n\n<h2>5. Contact</h2>\n<p>To request a refund or ask a question: <a href=\"mailto:support@listingcraft.app\">support@listingcraft.app</a></p>\n</body>\n</html>\n",
}

const FREE_LIMIT = 5
const PRO_LIMIT = 200
const SESSION_DAYS = 30
const MARKETPLACES = new Set(['Amazon', 'Shopify', 'Etsy'])
const memUsage = new Map()
const memSessions = new Map()

function envGet(env, name) {
  return (env && env[name]) || ''
}

function cfg(env) {
  return {
    apiKey: envGet(env, 'DEEPSEEK_API_KEY'),
    baseUrl: (envGet(env, 'DEEPSEEK_BASE_URL') || 'https://api.deepseek.com').replace(/\/$/, ''),
    model: envGet(env, 'MODEL') || 'deepseek-chat',
    gumroadToken: envGet(env, 'GUMROAD_ACCESS_TOKEN'),
    gumroadProductId: envGet(env, 'GUMROAD_PRODUCT_ID'),
  }
}

function monthKey() {
  return new Date().toISOString().slice(0, 7)
}

async function getCount(kv, key) {
  const month = monthKey()
  if (kv) {
    const v = await kv.get(`usage:${month}:${key}`)
    if (!v) return 0
    try {
      return JSON.parse(v).count || 0
    } catch {
      return 0
    }
  }
  return memUsage.get(`${month}:${key}`) || 0
}

async function bumpCount(kv, key) {
  const month = monthKey()
  let count
  if (kv) {
    const k = `usage:${month}:${key}`
    const v = await kv.get(k)
    count = 1
    if (v) {
      try {
        count = (JSON.parse(v).count || 0) + 1
      } catch {
        count = 1
      }
    }
    await kv.put(k, JSON.stringify({ count }))
  } else {
    const k = `${month}:${key}`
    count = (memUsage.get(k) || 0) + 1
    memUsage.set(k, count)
  }
  return count
}

async function saveSession(kv, sid, email) {
  const exp = Date.now() + SESSION_DAYS * 86400 * 1000
  if (kv) await kv.put(`session:${sid}`, JSON.stringify({ email, exp }), { expirationTtl: SESSION_DAYS * 86400 })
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

async function sessionEmail(kv, req) {
  const sid = getCookie(req, 'lc_session')
  if (!sid) return null
  let s = null
  if (kv) {
    const v = await kv.get(`session:${sid}`)
    if (v) {
      try {
        s = JSON.parse(v)
      } catch {}
    }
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

async function identity(kv, req) {
  const email = await sessionEmail(kv, req)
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

async function handler(req, env) {
  const kv = env && env.KV ? env.KV : null
  const url = new URL(req.url)
  const path = url.pathname

  if (req.method === 'GET') {
    if (Object.prototype.hasOwnProperty.call(PAGES, path)) return html(PAGES[path])
    if (path === '/healthz') return json({ ok: true })

    if (path === '/api/usage') {
      const ident = await identity(kv, req)
      const used = await getCount(kv, ident.key)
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
    const c = cfg(env)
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
    await saveSession(kv, sid, email)
    const used = await getCount(kv, `pro:${email}`)
    return json(
      { ok: true, email, pro: true, used, limit: PRO_LIMIT, remaining: Math.max(0, PRO_LIMIT - used) },
      200,
      { 'set-cookie': `lc_session=${encodeURIComponent(sid)}; HttpOnly; Path=/; Max-Age=${SESSION_DAYS * 86400}; SameSite=Lax` }
    )
  }

  if (req.method === 'POST' && path === '/api/rewrite') {
    const c = cfg(env)
    const ident = await identity(kv, req)
    const remaining = Math.max(0, ident.limit - (await getCount(kv, ident.key)))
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
      const used = await bumpCount(kv, ident.key)
      return json({ ...result, remaining: Math.max(0, ident.limit - used), pro: ident.pro, limit: ident.limit })
    } catch (err) {
      return json({ error: `Rewrite failed: ${err.message}` }, 502)
    }
  }

  return json({ error: 'not found' }, 404)
}

export default {
  async fetch(req, env) {
    try {
      return await handler(req, env)
    } catch {
      return json({ error: 'internal error' }, 500)
    }
  },
}
