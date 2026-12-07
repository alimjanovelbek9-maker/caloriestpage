import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, extname, resolve, sep } from 'node:path'
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { recommendedTargetWeight, targets } from '../shared/nutrition.js'

const { GEMINI_API_KEY = '', GEMINI_MODEL = 'gemini-3-flash-preview', PORT = 8787, DB_PATH = './data.db' } = process.env
const CORS_ORIGINS = (process.env.CORS_ORIGIN || '*').split(',').map(origin => origin.trim()).filter(Boolean)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || ''
const ADMIN_PASSWORD_SALT = randomBytes(16)
const ADMIN_PASSWORD_HASH = ADMIN_PASSWORD.length >= 8 ? scryptSync(ADMIN_PASSWORD, ADMIN_PASSWORD_SALT, 64) : null
const SITE = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, '')
const DIST = resolve('dist')

const db = new DatabaseSync(DB_PATH)
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE, salt TEXT, hash TEXT, profile TEXT, plan TEXT, verified INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER, expires INTEGER);
CREATE TABLE IF NOT EXISTS admin_sessions(token TEXT PRIMARY KEY, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS meals(id INTEGER PRIMARY KEY, user_id INTEGER, date TEXT, data TEXT);
CREATE TABLE IF NOT EXISTS days(user_id INTEGER, date TEXT, water INTEGER DEFAULT 0, steps INTEGER DEFAULT 0, PRIMARY KEY(user_id,date));`)
const userColumns = db.prepare('PRAGMA table_info(users)').all().map(column => column.name)
for (const [name, definition] of [
  ['verified', 'INTEGER NOT NULL DEFAULT 1'],
  ['display_name', 'TEXT'],
  ['first_name', 'TEXT'],
  ['last_name', 'TEXT'],
  ['city', 'TEXT'],
  ['country', 'TEXT'],
  ['phone', 'TEXT'],
  ['created_at', 'INTEGER']
]) {
  if (!userColumns.includes(name)) db.exec(`ALTER TABLE users ADD COLUMN ${name} ${definition}`)
}
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS users_phone_unique ON users(phone)')

const sha = s => createHash('sha256').update(s).digest('hex')
const fail = (status, code) => Object.assign(new Error(code), { status, code })
const hits = new Map()
function limit(key, max, ms) {
  const now = Date.now(), list = (hits.get(key) || []).filter(t => now - t < ms)
  if (list.length >= max) throw fail(429, 'too_many')
  list.push(now); hits.set(key, list)
}
async function body(req) {
  const chunks = []; let size = 0
  for await (const c of req) { size += c.length; if (size > 6e6) throw fail(413, 'too_large'); chunks.push(c) }
  try { return JSON.parse(Buffer.concat(chunks).toString() || '{}') || {} } catch { throw fail(400, 'bad_request') }
}
const num = (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0))
const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '')
function newSession(id) {
  const token = randomBytes(32).toString('hex')
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(sha(token), id, Date.now() + 30 * 864e5)
  return { token }
}
function auth(req) {
  const t = (req.headers.authorization || '').replace('Bearer ', '')
  const u = t && db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?').get(sha(t), Date.now())
  if (!u) throw fail(401, 'unauthorized')
  return { ...u, tokenHash: sha(t) }
}
function adminAuth(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  const session = token && db.prepare('SELECT token FROM admin_sessions WHERE token=? AND expires>?').get(sha(token), Date.now())
  if (!session) throw fail(401, 'unauthorized')
  return { tokenHash: sha(token) }
}

async function gemini(parts) {
  if (!GEMINI_API_KEY) throw fail(503, 'no_key')
  let r
  try {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: 'POST', signal: AbortSignal.timeout(60000),
      headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } })
    })
  } catch (error) {
    console.error('Gemini network request failed:', error.name)
    throw fail(502, error.name === 'TimeoutError' ? 'ai_timeout' : 'ai_unavailable')
  }
  if (!r.ok) {
    const error = await r.json().catch(() => ({})), status = error.error?.status || ''
    const details = `${status} ${error.error?.message || ''}`.toLowerCase()
    console.error('Gemini request failed:', r.status, status)
    if (r.status === 429) throw fail(502, 'ai_limit')
    if (r.status === 401 || r.status === 403) throw fail(502, 'ai_auth_error')
    if (r.status === 404) throw fail(502, 'ai_model_error')
    if (r.status === 400 && /api[_ ]key.{0,30}(invalid|not valid|missing|disabled)|(?:invalid|not valid).{0,30}api[_ ]key/.test(details)) throw fail(502, 'ai_auth_error')
    if (r.status === 400) throw fail(502, 'ai_request_error')
    throw fail(502, 'ai_error')
  }
  let j
  try { j = await r.json() } catch { console.error('Gemini returned an unreadable response'); throw fail(502, 'ai_error') }
  if (!j || typeof j !== 'object') throw fail(502, 'ai_error')
  if (j.promptFeedback?.blockReason) throw fail(422, 'ai_blocked')
  const candidate = j.candidates?.[0]
  if (candidate?.finishReason === 'SAFETY') throw fail(422, 'ai_blocked')
  const text = (candidate?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('')
  try { return JSON.parse(text.replace(/^```json\s*|```\s*$/g, '')) }
  catch { console.error('Gemini returned non-JSON content'); throw fail(502, 'ai_error') }
}
const LANG = {
  ru: 'Russian', uz: 'Uzbek (Latin script)', en: 'English', tr: 'Turkish', ar: 'Arabic',
  zh: 'Simplified Chinese', kk: 'Kazakh', fr: 'French', de: 'German', pt: 'European Portuguese',
  'pt-BR': 'Brazilian Portuguese', es: 'Spanish', it: 'Italian', ja: 'Japanese', hi: 'Hindi', ko: 'Korean'
}
const str = v => String(v ?? '').slice(0, 200)
const arr = v => (Array.isArray(v) ? v : [])
function normalizePhone(value) {
  let phone = String(value ?? '').trim().replace(/[^\d+]/g, '')
  if (phone.startsWith('00')) phone = '+' + phone.slice(2)
  if (/^\d{9}$/.test(phone)) phone = '+998' + phone
  else if (/^998\d{9}$/.test(phone)) phone = '+' + phone
  else if (/^\d{8,15}$/.test(phone)) phone = '+' + phone
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : ''
}
const isEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
function cleanFood(f) {
  return {
    name: str(f.name), grams: Math.round(num(f.grams, 1, 5000)), kcal: Math.round(num(f.kcal, 0, 10000)),
    protein: Math.round(num(f.protein, 0, 1000)), carbs: Math.round(num(f.carbs, 0, 1000)), fat: Math.round(num(f.fat, 0, 1000)),
    pros: arr(f.pros).slice(0, 5).map(str), cons: arr(f.cons).slice(0, 5).map(str),
    vitamins: arr(f.vitamins).slice(0, 8).map(v => ({ name: str(v?.name), percent: Math.round(num(v?.percent, 0, 100)) }))
  }
}

async function api(req, path, url) {
  const m = req.method, ip = req.socket.remoteAddress
  const b = m === 'GET' ? {} : await body(req)
  if (m === 'POST' && path === '/admin/login') {
    limit('admin-login:' + ip, 5, 15 * 60e3)
    if (!ADMIN_PASSWORD_HASH) throw fail(503, 'admin_not_configured')
    const password = typeof b.password === 'string' && b.password.length <= 200 ? b.password : ''
    const candidateHash = scryptSync(password, ADMIN_PASSWORD_SALT, 64)
    if (!timingSafeEqual(candidateHash, ADMIN_PASSWORD_HASH)) throw fail(401, 'wrong')
    db.prepare('DELETE FROM admin_sessions WHERE expires<=?').run(Date.now())
    const token = randomBytes(32).toString('hex')
    db.prepare('INSERT INTO admin_sessions VALUES(?,?)').run(sha(token), Date.now() + 8 * 60 * 60e3)
    return { token }
  }
  if (path === '/admin/logout' && m === 'POST') {
    const admin = adminAuth(req)
    db.prepare('DELETE FROM admin_sessions WHERE token=?').run(admin.tokenHash)
    return {}
  }
  if (path === '/admin/users' && m === 'GET') {
    adminAuth(req)
    const total = db.prepare('SELECT COUNT(*) AS count FROM users').get().count
    const phoneAccounts = db.prepare("SELECT COUNT(*) AS count FROM users WHERE phone IS NOT NULL AND phone != ''").get().count
    const users = db.prepare('SELECT id,email,first_name,last_name,city,country,phone,display_name,created_at FROM users ORDER BY id DESC').all()
    return {
      total,
      phoneAccounts,
      users: users.map(user => ({
        id: user.id,
        firstName: user.first_name || user.display_name || '',
        lastName: user.last_name || '',
        email: user.email || '',
        country: user.country || user.city || '',
        city: user.city || '',
        phone: user.phone || '',
        createdAt: user.created_at
      }))
    }
  }
  if (m === 'POST' && (path === '/register' || path === '/login')) {
    limit('auth' + ip, 20, 6e5)
    if (path === '/register') {
      const firstName = String(b.firstName || '').trim(), lastName = String(b.lastName || '').trim()
      const email = String(b.email || '').trim().toLowerCase(), country = String(b.country || '').trim()
      const phone = normalizePhone(b.phone)
      const pass = typeof b.password === 'string' ? b.password : ''
      if (!firstName || firstName.length > 80 || !lastName || lastName.length > 80 ||
        !isEmail(email) || email.length > 254 || !country || country.length > 80 ||
        !phone || pass.length < 8 || pass.length > 200) throw fail(400, 'invalid')
      const salt = randomBytes(16).toString('hex')
      const r = db.prepare(`INSERT INTO users(email,salt,hash,first_name,last_name,country,phone,created_at,verified)
        VALUES(?,?,?,?,?,?,?, ?,1) ON CONFLICT DO NOTHING RETURNING id`).get(
        email, salt, scryptSync(pass, salt, 64).toString('hex'), firstName, lastName, country, phone, Date.now()
      )
      if (!r) throw fail(409, 'exists')
      return newSession(Number(r.id))
    }
    const identifier = String(b.identifier || b.phone || b.email || '').trim()
    const email = identifier.includes('@') ? identifier.toLowerCase() : ''
    const phone = email ? '' : normalizePhone(identifier)
    const pass = typeof b.password === 'string' ? b.password : ''
    if ((!email && !phone) || (email && !isEmail(email)) || pass.length < 1 || pass.length > 200) throw fail(400, 'invalid')
    const u = email
      ? db.prepare('SELECT * FROM users WHERE email=?').get(email)
      : db.prepare('SELECT * FROM users WHERE phone=?').get(phone)
    limit('login:' + (email || phone), 10, 6e5)
    if (!u?.hash || !u.salt || !timingSafeEqual(Buffer.from(u.hash, 'hex'), scryptSync(pass, u.salt, 64))) throw fail(401, 'wrong')
    return newSession(u.id)
  }
  const u = auth(req)
  const profile = u.profile ? JSON.parse(u.profile) : null
  if (path === '/logout') { db.prepare('DELETE FROM sessions WHERE token=?').run(u.tokenHash); return {} }
  if (path === '/state') {
    const date = url.searchParams.get('date')
    if (!isDate(date)) throw fail(400, 'bad_request')
    const meals = db.prepare('SELECT * FROM meals WHERE user_id=? ORDER BY date DESC,id DESC LIMIT 500').all(u.id).map(r => ({ ...JSON.parse(r.data), id: r.id, date: r.date }))
    const days = db.prepare('SELECT date,water,steps FROM days WHERE user_id=? ORDER BY date DESC LIMIT 90').all(u.id)
    return {
      email: u.email,
      name: [u.first_name, u.last_name].filter(Boolean).join(' ') || u.display_name,
      phone: u.phone,
      country: u.country,
      city: u.city,
      profile,
      plan: u.plan ? JSON.parse(u.plan) : null,
      meals,
      days
    }
  }
  if (path === '/profile' && m === 'PUT') {
    const age = num(b.age, 13, 100), weight = num(b.weight, 30, 250)
    const goal = ['lose', 'keep', 'gain'].includes(b.goal) ? b.goal : 'keep'
    const requestedTarget = b.targetWeight == null ? recommendedTargetWeight(goal, weight) : num(b.targetWeight, 30, 250)
    const targetWeight = goal === 'lose' ? Math.min(weight, requestedTarget) : goal === 'gain' ? Math.max(weight, requestedTarget) : weight
    const p = {
      age, sex: ['f', 'm', 'o'].includes(b.sex) ? b.sex : 'o', height: num(b.height, 120, 230), weight, targetWeight,
      goal,
      activity: ['sedentary', 'light', 'moderate', 'active'].includes(b.activity) ? b.activity : 'moderate',
      weeks: Math.round(num(b.weeks, 4, 52)), mealsPerDay: Math.round(num(b.mealsPerDay, 1, 5)),
      start: isDate(b.start) ? b.start : new Date().toISOString().slice(0, 10)
    }
    db.prepare('UPDATE users SET profile=?, plan=NULL WHERE id=?').run(JSON.stringify(p), u.id); return {}
  }
  if (path === '/day' && m === 'PUT') {
    if (!isDate(b.date)) throw fail(400, 'bad_request')
    db.prepare('INSERT OR IGNORE INTO days(user_id,date) VALUES(?,?)').run(u.id, b.date)
    for (const [k, max] of [['water', 40], ['steps', 200000]])
      if (k in b) db.prepare(`UPDATE days SET ${k}=? WHERE user_id=? AND date=?`).run(Math.round(num(b[k], 0, max)), u.id, b.date)
    return {}
  }
  if (path === '/meals' && m === 'POST') {
    if (!isDate(b.date) || !b.food) throw fail(400, 'bad_request')
    const type = ['breakfast', 'lunch', 'dinner', 'snack'].includes(b.type) ? b.type : 'snack'
    db.prepare('INSERT INTO meals(user_id,date,data) VALUES(?,?,?)').run(u.id, b.date, JSON.stringify({ ...cleanFood(b.food), type })); return {}
  }
  if (path.startsWith('/meals/') && m === 'DELETE') { db.prepare('DELETE FROM meals WHERE id=? AND user_id=?').run(Number(path.slice(7)) || 0, u.id); return {} }
  const lang = LANG[b.lang] || 'English'
  if (path === '/scan' && m === 'POST') {
    limit('ai' + u.id, 15, 6e4)
    const img = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(b.image || '')
    if (!img) throw fail(400, 'bad_image')
    const f = await gemini([{ inlineData: { mimeType: img[1], data: img[2] } }, { text: `Analyze the visible food in this photo. Identify the dish and estimate the full visible serving in grams; use typical ingredients and preparation, and make calories and macronutrients internally consistent. Do not invent exact ingredient weights or micronutrients when they are not visually inferable. If a normal food serving is visible, set isFood true. Return only JSON: {"isFood":boolean,"name":string,"grams":number,"kcal":number,"protein":number,"carbs":number,"fat":number,"pros":[string],"cons":[string],"vitamins":[{"name":string,"percent":number}]}. Nutrition values must be for the whole visible serving; vitamin percent is an approximate adult daily value. Keep the estimates conservative and all text in ${lang}.` }])
    if (!f || typeof f !== 'object' || Array.isArray(f)) throw fail(502, 'ai_error')
    if (!f.isFood) throw fail(422, 'not_food')
    const food = cleanFood(f)
    if (!food.name || !food.grams || !food.kcal || !(food.protein + food.carbs + food.fat)) throw fail(502, 'ai_error')
    return food
  }
  if (path === '/plan' && m === 'POST') {
    limit('ai' + u.id, 15, 6e4)
    if (!profile) throw fail(400, 'bad_request')
    const planTargets = targets(profile), mealCount = planTargets.mealCalories.length
    const dailyKcal = planTargets.kcal
    const r = await gemini([{ text: `Create a safe 7-day meal and activity plan for this person: ${JSON.stringify(profile)}. Daily energy target: ${dailyKcal} kcal. Split it across exactly ${mealCount} eating occasions with these approximate meal budgets in order: ${planTargets.mealCalories.join(', ')} kcal. Include each meal's approximate serving size and kcal; the day's meals should sum close to the daily target. For an adult weight-loss goal, use filling balanced foods within the target; for adult weight gain, suggest nutritious energy-dense meals/snacks within the target; for maintenance, use balanced portions. If age is under 18, do not recommend intentional weight loss or gain, calorie deficits or surpluses; provide balanced age-appropriate meals and activity only. Return only JSON: {"days":[{"day":string,"meals":[string x ${mealCount}],"workout":string}],"advice":string}. Write all text in ${lang}.` }])
    if (!r || typeof r !== 'object' || Array.isArray(r)) throw fail(502, 'ai_error')
    const days = arr(r.days).slice(0, 7).map(d => {
      const meals = arr(d.meals).length ? arr(d.meals) : [d.breakfast, d.lunch, d.dinner].filter(Boolean)
      if (meals.length < mealCount) throw fail(502, 'ai_error')
      return { day: str(d.day), meals: meals.slice(0, mealCount).map(str), workout: str(d.workout) }
    })
    if (days.length !== 7) throw fail(502, 'ai_error')
    const plan = { advice: String(r.advice ?? '').slice(0, 1000), days }
    db.prepare('UPDATE users SET plan=? WHERE id=?').run(JSON.stringify(plan), u.id); return plan
  }
  throw fail(404, 'not_found')
}

const PAGES = {
  '/': ['Caloriest AI', 'Caloriest AI (caloriestai): snap your meal and get AI calorie, macro and vitamin estimates. Free BMI, calorie and step tracking.'],
  '/food-scanner': ['AI Food Scanner — Caloriest AI', 'Scan a meal photo with Caloriest AI and estimate calories, macros, portion size and vitamins.'],
  '/calorie-tracker': ['Daily Calorie Tracker — Caloriest AI', 'Keep your daily food, water and step history with Caloriest, with personal nutrition targets.'],
  '/bmi-calculator': ['BMI Calculator — Caloriest AI', 'Check your BMI from height and weight with the Caloriest AI calculator.']
}
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.apk': 'application/vnd.android.package-archive' }
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

http.createServer(async (req, res) => {
  const send = (status, type, data) => {
    const origin = req.headers.origin
    const headers = { 'content-type': type, 'x-content-type-options': 'nosniff', vary: 'Origin' }
    if (origin && (CORS_ORIGINS.includes('*') || CORS_ORIGINS.includes(origin))) {
      headers['access-control-allow-origin'] = CORS_ORIGINS.includes('*') ? '*' : origin
      if (req.method === 'OPTIONS') {
        headers['access-control-allow-methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
        headers['access-control-allow-headers'] = 'Authorization, Content-Type'
        headers['access-control-max-age'] = '86400'
      }
    }
    res.writeHead(status, headers)
    res.end(data)
  }
  try {
    const url = new URL(req.url, 'http://x'), p = url.pathname
    if (req.method === 'OPTIONS' && p.startsWith('/api/')) return send(204, 'text/plain', '')
    if (p.startsWith('/api/')) return send(200, 'application/json', JSON.stringify(await api(req, p.slice(4), url)))
    if (p === '/robots.txt') return send(200, 'text/plain', `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\nSitemap: ${SITE}/sitemap.xml\n`)
    if (p === '/sitemap.xml') return send(200, 'application/xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(PAGES).map(k => `<url><loc>${SITE}${k}</loc></url>`).join('')}</urlset>`)
    const file = resolve(join(DIST, p))
    if (extname(p) && file.startsWith(DIST + sep)) {
      try { return send(200, TYPES[extname(file)] || 'application/octet-stream', await readFile(file)) } catch { return send(404, 'text/plain', 'Not found') }
    }
    const [title, desc] = PAGES[p] || PAGES['/']
    const safeTitle = escapeHtml(title), safeDesc = escapeHtml(desc)
    const html = (await readFile(join(DIST, 'index.html'), 'utf8'))
      .replace(/<title>.*?<\/title>/, `<title>${safeTitle}</title>`)
      .replace(/(<meta name="description" content=")[^"]*(" \/>)/, (_, start, end) => start + safeDesc + end)
      .replace(/(<meta property="og:title" content=")[^"]*(" \/>)/, (_, start, end) => start + safeTitle + end)
      .replace(/(<meta property="og:description" content=")[^"]*(" \/>)/, (_, start, end) => start + safeDesc + end)
      .replaceAll('__TITLE__', safeTitle).replaceAll('__DESC__', safeDesc).replaceAll('__URL__', SITE + (PAGES[p] ? p : '/')).replaceAll('__SITE__', SITE)
    send(PAGES[p] || p === '/app' || p === '/admin' ? 200 : 404, TYPES['.html'], html)
  } catch (e) {
    if (!e.status) console.error(e)
    send(e.status || 500, 'application/json', JSON.stringify({ error: e.code && e.status ? e.code : 'server' }))
  }
}).listen(PORT, () => console.log(`Caloriest AI: http://localhost:${PORT}  Gemini model: ${GEMINI_MODEL}  API key: ${GEMINI_API_KEY ? 'set' : 'missing'}`))
