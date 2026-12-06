import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { dict, locales } from './i18n.js'
import { recommendedTargetWeight, targets } from '../shared/nutrition.js'
export { targets } from '../shared/nutrition.js'

const store = {
  get: k => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} }
}
const adminStore = {
  get: () => { try { return sessionStorage.getItem('adminToken') } catch { return null } },
  set: v => { try { v == null ? sessionStorage.removeItem('adminToken') : sessionStorage.setItem('adminToken', v) } catch {} }
}
async function api(path, method = 'GET', data) {
  let r
  try {
    r = await fetch('/api' + path, { method, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (store.get('token') || '') }, body: data && JSON.stringify(data) })
  } catch {
    throw new Error('api_unavailable')
  }
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'server')
  return j
}
async function adminApi(path, method = 'GET', data, token = adminStore.get()) {
  let r
  try {
    r = await fetch('/api' + path, {
      method,
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (token || '') },
      body: data && JSON.stringify(data)
    })
  } catch {
    throw new Error('api_unavailable')
  }
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'server')
  return j
}
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) }
const Ctx = createContext()
const useApp = () => useContext(Ctx)

function Header({ onLogout }) {
  const { t, lang, setLang, dark, setDark } = useApp()
  return <header><a className="brand" href="/"><img src="/favicon.png" alt="" width="32" /> Caloriest AI</a><span className="row">
    <select aria-label={t('language')} value={lang} onChange={e => setLang(e.target.value)}>{locales.map(locale => <option key={locale.code} value={locale.code}>{locale.name}</option>)}</select>
    <button className="icon" aria-label={t('theme')} onClick={() => setDark(!dark)}>{dark ? '☀️' : '🌙'}</button>
    {onLogout && <button className="icon" aria-label={t('logout')} onClick={onLogout}>⎋</button>}
  </span></header>
}

function Landing({ onRegister, onLogin }) {
  const { t, lang, setLang, dark, setDark } = useApp()
  const [languageOpen, setLanguageOpen] = useState(false)
  return <main className="landing">
    <header className="landing-header">
      <a className="brand" href="/"><img src="/favicon.png" alt="" />Caloriest AI</a>
      <div className="landing-actions">
        <a className="apk-button" href="/caloriest-ai.apk" download="caloriest-ai.apk">↓ APK</a>
        <select aria-label={t('language')} value={lang} onChange={e => setLang(e.target.value)}>{locales.map(locale => <option key={locale.code} value={locale.code}>{locale.name}</option>)}</select>
        <button className="icon" aria-label={t('theme')} onClick={() => setDark(!dark)}>{dark ? '☀️' : '🌙'}</button>
      </div>
    </header>
    <section className="landing-hero">
      <span className="chip"><span className="sparkle">✧</span>{t('aiNutrition')}</span>
      <h1>{t('welcome')}</h1>
      <p className="landing-description">{t('tagline')}</p>
      <div className="feature-preview">
        <div className="scan-mark" aria-hidden="true">⌗</div>
        <div className="preview-content">
          <strong>{t('scanTrackAchieve')}</strong>
          <div className="preview-stats"><span><b>420</b><small>KCAL</small></span><span><b>32g</b><small>{t('protein').toUpperCase()}</small></span><span><b>12</b><small>{t('vitaminsShort').toUpperCase()}</small></span></div>
        </div>
      </div>
      <div className="landing-cta">
        <button className="btn landing-primary" onClick={() => setLanguageOpen(true)}>{t('start')} <span>→</span></button>
        <div className="or-divider"><span>{t('or')}</span></div>
        <button className="btn phone-login" onClick={onLogin}><span>☎</span>{t('loginPhone')}</button>
        <p className="terms-note">{t('termsNote')}</p>
      </div>
    </section>
    {languageOpen && <div className="language-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setLanguageOpen(false) }}>
      <section className="language-dialog" role="dialog" aria-modal="true" aria-labelledby="language-title">
        <h2 id="language-title">{t('languageTitle')}</h2>
        <p className="muted small">{t('languageHint')}</p>
        <div className="language-options">{locales.map(locale => <button type="button" key={locale.code} className={lang === locale.code ? 'selected' : ''} onClick={() => setLang(locale.code)}>{locale.name}</button>)}</div>
        <div className="language-actions">
          <button className="btn ghost" onClick={() => setLanguageOpen(false)}>{t('cancel')}</button>
          <button className="btn landing-primary" onClick={() => { setLanguageOpen(false); onRegister() }}>{t('languageContinue')} <span>→</span></button>
        </div>
      </section>
    </div>}
  </main>
}

function Auth({ onDone }) {
  const { t } = useApp()
  const [mode, setMode] = useState(null), [firstName, setFirstName] = useState(''), [lastName, setLastName] = useState(''), [city, setCity] = useState(''), [otherCity, setOtherCity] = useState(''), [phone, setPhone] = useState(''), [password, setPassword] = useState(''), [confirmPassword, setConfirmPassword] = useState(''), [identifier, setIdentifier] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr('')
    try {
      const payload = mode === 'register'
        ? { firstName, lastName, city: city === 'other' ? otherCity : city, phone, password, confirmPassword }
        : { identifier, password }
      const r = await api('/' + mode, 'POST', payload)
      store.set('token', r.token)
      await onDone()
    } catch (x) { setErr(t(x.message)) }
    finally { setBusy(false) }
  }
  if (!mode) return <Landing onRegister={() => setMode('register')} onLogin={() => setMode('login')} />
  return <main className="auth-page">
    <header className="landing-header"><a className="brand" href="/"><img src="/favicon.png" alt="" />Caloriest AI</a><button type="button" className="link" onClick={() => setMode(null)}>← {t('back')}</button></header>
    <section className="auth-card">
      <span className="section-icon">{mode === 'register' ? '✦' : '✉'}</span>
      <h1>{t(mode)}</h1><p className="muted">{t(mode === 'register' ? 'registerHint' : 'loginHint')}</p>
      <form onSubmit={submit}>
        {mode === 'register' ? <>
          <label>{t('firstName')}<input name="given-name" autoComplete="given-name" required maxLength="80" value={firstName} onChange={e => setFirstName(e.target.value)} /></label>
          <label>{t('lastName')}<input name="family-name" autoComplete="family-name" required maxLength="80" value={lastName} onChange={e => setLastName(e.target.value)} /></label>
          <label>{t('cityLabel')}<select required value={city} onChange={e => setCity(e.target.value)}>
            <option value="">{t('selectCity')}</option>
            {['Toshkent', 'Samarqand', 'Buxoro', 'Andijon', "Farg'ona", 'Namangan', 'Qarshi', 'Termiz', 'Nukus', 'Urganch', 'Jizzax', 'Guliston', 'Navoiy', "Qo'qon", "Marg'ilon"].map(name => <option key={name}>{name}</option>)}
            <option value="other">{t('otherCity')}</option>
          </select></label>
          {city === 'other' && <label>{t('otherCity')}<input name="city" required maxLength="100" value={otherCity} onChange={e => setOtherCity(e.target.value)} /></label>}
          <label>{t('phoneLabel')}<input type="tel" name="tel" autoComplete="tel" inputMode="tel" required maxLength="24" placeholder="+998 90 123 45 67" value={phone} onChange={e => setPhone(e.target.value)} /></label>
        </> : <label>{t('phoneLoginLabel')}<input name="username" autoComplete="username" required maxLength="200" value={identifier} onChange={e => setIdentifier(e.target.value)} /></label>}
        <label>{t('passwordLabel')}<input type="password" name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'register' ? 8 : 1} maxLength="200" placeholder={t(mode === 'register' ? 'passwordMin' : 'password')} value={password} onChange={e => setPassword(e.target.value)} /></label>
        {mode === 'register' && <label>{t('confirmPassword')}<input type="password" name="confirm-password" autoComplete="new-password" required minLength="8" maxLength="200" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /></label>}
        {mode === 'register' && <p className="terms-note">{t('registrationDataNote')}</p>}
        {err && <p className="error">{err}</p>}
        <button className="btn landing-primary" disabled={busy}>{busy ? t('loading') : t(mode)} <span>→</span></button>
      </form>
      <p className="auth-switch">{t(mode === 'register' ? 'alreadyAccount' : 'noAccount')} <button type="button" className="link" onClick={() => { setMode(mode === 'register' ? 'login' : 'register'); setErr('') }}>{t(mode === 'register' ? 'login' : 'register')}</button></p>
      {mode === 'login' && <p className="terms-note">{t('legacyEmailHint')}</p>}
    </section>
  </main>
}

function Admin() {
  const { t, lang } = useApp()
  const [token, setToken] = useState(adminStore.get()), [password, setPassword] = useState(''), [data, setData] = useState(null), [query, setQuery] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const clearSession = () => { adminStore.set(null); setToken(null); setData(null) }
  const loadUsers = async currentToken => {
    try { setData(await adminApi('/admin/users', 'GET', undefined, currentToken)); setErr('') }
    catch (error) {
      if (error.message === 'unauthorized') clearSession()
      setErr(t(error.message))
    }
  }
  useEffect(() => { if (token) loadUsers(token) }, [])
  const login = async event => {
    event.preventDefault(); setBusy(true); setErr('')
    try {
      const result = await adminApi('/admin/login', 'POST', { password }, '')
      adminStore.set(result.token); setToken(result.token); setPassword('')
      await loadUsers(result.token)
    } catch (error) { setErr(t(error.message)) }
    finally { setBusy(false) }
  }
  const logout = async () => {
    try { await adminApi('/admin/logout', 'POST') }
    catch (error) { if (error.message !== 'unauthorized') setErr(t(error.message)) }
    clearSession()
  }
  const users = (data?.users || []).filter(user => [user.firstName, user.lastName, user.city, user.phone].join(' ').toLowerCase().includes(query.toLowerCase()))
  const date = timestamp => timestamp ? new Intl.DateTimeFormat(lang, { dateStyle: 'medium' }).format(new Date(timestamp)) : t('unknown')
  return <main className="admin-page">
    <header className="admin-header"><a className="brand" href="/"><img src="/favicon.png" alt="" />Caloriest AI <span>ADMIN</span></a>
      {token && <button className="btn ghost" onClick={logout}>{t('adminLogout')}</button>}
    </header>
    {!token ? <section className="admin-login auth-card">
      <span className="section-icon">⌘</span><h1>{t('adminTitle')}</h1><p className="muted">{t('adminHint')}</p>
      <form onSubmit={login}><label>{t('adminPassword')}<input type="password" autoComplete="current-password" required maxLength="200" value={password} onChange={e => setPassword(e.target.value)} /></label>
        {err && <p className="error">{t(err)}</p>}<button className="btn landing-primary" disabled={busy}>{busy ? t('loading') : t('adminLogin')}</button>
      </form>
    </section> : <>
      <div className="admin-title-row"><div><span className="eyebrow">{t('adminOverview')}</span><h1>{t('adminTitle')}</h1></div><button className="btn ghost" onClick={() => loadUsers(token)}>{t('refresh')}</button></div>
      {err && <p className="error">{t(err)}</p>}
      <section className="admin-stats">
        <article className="admin-stat"><span>♙</span><small>{t('registeredUsers')}</small><strong>{data?.total ?? '—'}</strong></article>
        <article className="admin-stat"><span>☎</span><small>{t('phoneAccounts')}</small><strong>{data?.phoneAccounts ?? '—'}</strong></article>
      </section>
      <section className="admin-users">
        <div className="admin-users-heading"><div><h2>{t('userDirectory')}</h2><p className="muted small">{t('userDirectoryHint')}</p></div><input aria-label={t('searchUsers')} placeholder={t('searchUsers')} value={query} onChange={e => setQuery(e.target.value)} /></div>
        <div className="admin-table-wrap"><table><thead><tr><th>{t('firstName')} / {t('lastName')}</th><th>{t('phoneLabel')}</th><th>{t('cityLabel')}</th><th>{t('registeredAt')}</th></tr></thead>
          <tbody>{users.map(user => <tr key={user.id}><td>{[user.firstName, user.lastName].filter(Boolean).join(' ') || '—'}</td><td dir="ltr">{user.phone || '—'}</td><td>{user.city || '—'}</td><td>{date(user.createdAt)}</td></tr>)}
            {!users.length && <tr><td className="admin-empty" colSpan="4">{t(query ? 'noSearchResults' : 'noUsers')}</td></tr>}</tbody>
        </table></div>
      </section>
    </>}
  </main>
}

function Range({ label, value, min, max, onChange }) {
  return <label>{label}: <b>{value}</b><input type="range" min={min} max={max} value={value} onChange={e => onChange(+e.target.value)} /></label>
}
function Choice({ options, value, onChange }) {
  const { t } = useApp()
  return <div className={`row choice choice-${options.length}`}>{options.map(o => <button type="button" key={o} className={'btn ' + (o === value ? '' : 'ghost')} onClick={() => onChange(o)}>{typeof o === 'number' ? o : t(o)}</button>)}</div>
}

function Onboarding({ onDone, logout }) {
  const { t } = useApp()
  const [step, setStep] = useState(0), [err, setErr] = useState(''), [saving, setSaving] = useState(false)
  const [p, setP] = useState({ age: 28, sex: 'f', height: 170, weight: 68, targetWeight: 68, goal: 'keep', activity: 'moderate', weeks: 12, mealsPerDay: 3, start: today() })
  const set = k => v => setP(current => ({ ...current, [k]: v }))
  const chooseGoal = goal => setP(current => ({ ...current, goal, targetWeight: recommendedTargetWeight(goal, current.weight), mealsPerDay: goal === 'gain' ? Math.max(4, current.mealsPerDay) : current.mealsPerDay }))
  const g = targets(p)
  const next = async () => {
    setErr('')
    if (step < 3) return setStep(step + 1)
    setSaving(true)
    try { await api('/profile', 'PUT', p); await onDone() }
    catch (e) { setErr(t(e.message)) }
    finally { setSaving(false) }
  }
  return <main className="onboarding">
    <Header onLogout={logout} />
    <div className="onboarding-progress"><div className="step-count">{t('step')} {step + 1} <span>/ 4</span></div><div className="bar"><i style={{ width: (step + 1) * 25 + '%' }} /></div></div>
    <section className="onboarding-card">
      <span className="onboarding-symbol">{['♧', '◎', '✦', '◷'][step]}</span>
      <span className="eyebrow">{t('personalSetup')}</span>
      <h1>{t(['about', 'body', 'goal', 'mealsday'][step])}</h1>
      <p className="muted">{t('onboardingHint' + step)}</p>
      {step === 0 && <div className="onboarding-fields"><Range label={t('age')} value={p.age} min={13} max={100} onChange={set('age')} /><div className="choice-field"><span>{t('sex')}</span><Choice options={['f', 'm', 'o']} value={p.sex} onChange={set('sex')} /></div></div>}
      {step === 1 && <div className="onboarding-fields"><Range label={t('height')} value={p.height} min={120} max={220} onChange={set('height')} /><Range label={t('weight')} value={p.weight} min={30} max={200} onChange={set('weight')} /></div>}
      {step === 2 && <div className="onboarding-fields">
        <div className="goal-choices">{['lose', 'keep', 'gain'].map(goal => <button type="button" className={`goal-choice ${goal === p.goal ? 'selected' : ''}`} key={goal} onClick={() => chooseGoal(goal)}><span>{goal === 'lose' ? '🔥' : goal === 'gain' ? '💪' : '⚖️'}</span><b>{t(goal)}</b><small>{t(p.age < 18 ? 'minorGoalOptionHint' : goal + 'Hint')}</small></button>)}</div>
        {p.age < 18 && <p className="safety-note">{t('minorGoalNotice')}</p>}
        {p.age >= 18 && p.goal !== 'keep' && <Range label={t('targetWeight')} value={p.targetWeight} min={p.goal === 'lose' ? 30 : p.weight} max={p.goal === 'lose' ? p.weight : 250} onChange={set('targetWeight')} />}
        {p.age >= 18 && <Range label={t('weeks')} value={p.weeks} min={4} max={52} onChange={set('weeks')} />}
        <div className="choice-field"><span>{t('activity')}</span><Choice options={['sedentary', 'light', 'moderate', 'active']} value={p.activity} onChange={set('activity')} /></div>
      </div>}
      {step === 3 && <div className="onboarding-fields">
        <div className="choice-field"><span>{t('mealsday')}</span><Choice options={[1, 2, 3, 4, 5]} value={p.mealsPerDay} onChange={set('mealsPerDay')} /></div>
        <div className="target-preview"><span className="eyebrow">{t('personalTarget')}</span><strong>{g.kcal}<small> kcal / {t('day').toLowerCase()}</small></strong><div className="target-macros"><span>{t('protein')} <b>{g.protein}g</b></span><span>{t('carbs')} <b>{g.carbs}g</b></span><span>{t('fat')} <b>{g.fat}g</b></span></div><p>{t('mealBudget')}</p><div className="meal-calorie-list">{g.mealCalories.map((kcal, i) => <div key={i}><span>{t('meal')} {i + 1}</span><b>{kcal} kcal</b></div>)}</div><p>{t('goalTimeline')}</p><p>{t('estimateSafety')}</p></div>
      </div>}
      {err && <p className="error">{err}</p>}
    </section>
    <div className="onboarding-actions">
      {step > 0 && <button className="btn ghost back-step" disabled={saving} onClick={() => setStep(step - 1)}>{t('back')}</button>}
      <button className="btn landing-primary" disabled={saving} onClick={next}>{saving ? t('loading') : t(step < 3 ? 'next' : 'start')} <span>→</span></button>
    </div>
  </main>
}

const TYPES = ['breakfast', 'lunch', 'dinner', 'snack']
const sum = (list, k) => list.reduce((a, x) => a + (x[k] || 0), 0)
function Meter({ label, value, max, unit = 'g' }) {
  return <div className="meter"><span>{label}</span><b>{value}/{max}{unit}</b><div className="bar"><i style={{ width: Math.min(100, value / max * 100) + '%' }} /></div></div>
}

function Home({ data, go, run }) {
  const { t } = useApp()
  const date = today(), g = targets(data.profile), meals = data.meals.filter(m => m.date === date), day = data.days.find(d => d.date === date) || { water: 0, steps: 0 }
  const eaten = sum(meals, 'kcal'), left = g.kcal - eaten
  const dayNumber = Math.min(data.profile.weeks * 7, Math.max(1, Math.floor((new Date(date + 'T00:00:00') - new Date((data.profile.start || date) + 'T00:00:00')) / 864e5) + 1))
  const vit = {}; meals.forEach(m => m.vitamins.forEach(v => vit[v.name] = Math.min(100, (vit[v.name] || 0) + v.percent)))
  const water = n => run(() => api('/day', 'PUT', { date, water: Math.max(0, n) }))
  const macroColors = { protein: 'macro-protein', carbs: 'macro-carbs', fat: 'macro-fat' }
  const mealIcons = { breakfast: '🥑', lunch: '🍲', dinner: '🍽️', snack: '🍓' }
  return <>
    {data.profile.age < 18 && <p className="safety-note">{t('minorGoalNotice')}</p>}
    <section className="welcome-row">
      <div><span className="eyebrow">{t('today')} · {date}</span><h1>{t('greeting')} 👋</h1><p>{t('day')} {dayNumber} / {data.profile.weeks * 7}</p></div>
      <button className="streak" aria-label={t('day')}>{dayNumber}<small>{t('day')}</small></button>
    </section>
    <section className="card calorie-card">
      <div className="card-heading"><div><span className="eyebrow">{t('dailyGoal')}</span><h2>{t('calories')}</h2></div><span className="goal-pill">{g.kcal} kcal</span></div>
      <div className="ring" style={{ '--p': Math.min(100, eaten / g.kcal * 100) }}>
        <div><strong className="big">{Math.abs(left)}</strong><small>{t(left < 0 ? 'over' : 'left')}</small></div>
      </div>
      <div className="calorie-stats">
        <div><span className="stat-dot eaten-dot" /><small>{t('eaten')}</small><b>{eaten}</b></div>
        <div><span className="stat-dot target-dot" /><small>{t('target')}</small><b>{g.kcal}</b></div>
        <div><span className="stat-dot burned-dot" /><small>{t('burned')}</small><b>{Math.round(day.steps * data.profile.weight * 0.0005)}</b></div>
      </div>
    </section>
    <section className="macro-grid" aria-label={t('nutrition')}>
      {['protein', 'carbs', 'fat'].map(k => {
        const amount = sum(meals, k), percent = Math.min(100, amount / g[k] * 100)
        return <article className={`macro-card ${macroColors[k]}`} key={k}>
          <div className="macro-icon">{k === 'protein' ? '🥚' : k === 'carbs' ? '🌾' : '🥑'}</div>
          <span>{t(k)}</span><b>{amount}<small>/{g[k]}g</small></b>
          <div className="bar"><i style={{ width: `${percent}%` }} /></div>
        </article>
      })}
    </section>
    <section className="card water-card">
      <div className="section-heading"><div><span className="section-icon">💧</span><div><h2>{t('water')}</h2><p>{day.water} / {g.water} {t('glasses')}</p></div></div><span className="water-total">{Math.round(day.water * 250)} ml</span></div>
      <div className="water-drops">{Array.from({ length: g.water }, (_, i) =>
        <button type="button" className={i < day.water ? 'filled' : ''} key={i} aria-label={`${i + 1} ${t('glasses')}`} onClick={() => water(i < day.water ? i : i + 1)}>●</button>
      )}</div>
      <button className="add-water" onClick={() => water(day.water + 1)}>＋ {t('glass')}</button>
    </section>
    {Object.keys(vit).length > 0 && <section className="card vitamins-card"><div className="section-heading"><div><span className="section-icon">🌱</span><div><h2>{t('vitamins')}</h2><p>{t('today')}</p></div></div></div>{Object.entries(vit).map(([n, v]) => <Meter key={n} label={n} value={v} max={100} unit="%" />)}</section>}
    <section className="meals-section">
      <div className="section-title"><div><span className="eyebrow">{t('today')}</span><h2>{t('meals')}</h2></div><button className="text-action" onClick={() => go('scan')}>{t('scan')} ＋</button></div>
      {TYPES.map(type => {
        const typeMeals = meals.filter(m => m.type === type)
        return <article className="meal-card" key={type}>
          <span className="meal-icon">{mealIcons[type]}</span>
          <div className="meal-content"><div className="meal-heading"><b>{t(type)}</b><span>{sum(typeMeals, 'kcal')} kcal</span></div>
            {typeMeals.length ? <MealList meals={typeMeals} run={run} /> : <button className="empty-meal" onClick={() => go('scan')}>{t('empty')} <span>＋</span></button>}
          </div>
        </article>
      })}
    </section>
    <section className="quick-links">
      {[['history', '▤', 'historyHint'], ['analysis', '◉', 'analysisHint'], ['steps', '👟', 'stepsHint']].map(([key, icon, hint]) =>
        <button className="quick-link" key={key} onClick={() => go(key)}><span className={`quick-icon quick-${key}`}>{icon}</span><span><b>{t(key)}</b><small>{t(hint)}</small></span><span className="quick-arrow">›</span></button>
      )}
    </section>
  </>
}
function MealList({ meals, run }) {
  const { t } = useApp()
  if (!meals.length) return <p className="muted small">{t('empty')}</p>
  return meals.map(m => <div className="row spread item" key={m.id}><span>{m.name} · {m.grams}g</span><span>{m.kcal} kcal <button className="link" aria-label="Delete" onClick={() => run(() => api('/meals/' + m.id, 'DELETE'))}>✕</button></span></div>)
}

async function shrink(file) {
  if (!file.type.startsWith('image/')) throw new Error('bad_image')
  const url = URL.createObjectURL(file)
  let img
  try {
    img = new Image()
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = () => reject(new Error('image_read_error'))
      img.src = url
    })
  } finally { URL.revokeObjectURL(url) }
  const scale = Math.min(1, 1280 / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('image_read_error')
  context.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.82)
}
function Scanner({ run, go }) {
  const { t, lang } = useApp()
  const [image, setImage] = useState(null), [food, setFood] = useState(null), [grams, setGrams] = useState(0), [type, setType] = useState('lunch'), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  async function pick(e) {
    const file = e.target.files[0]; e.target.value = ''
    if (!file) return
    setErr(''); setFood(null); setBusy(true)
    try { const src = await shrink(file); setImage(src); const f = await api('/scan', 'POST', { image: src, lang }); setFood(f); setGrams(f.grams) }
    catch (x) { setErr(t(dict.en[x.message] ? x.message : 'server')) }
    setBusy(false)
  }
  const k = food ? (grams || 0) / food.grams : 1
  const scaled = food && { ...food, grams, ...Object.fromEntries(['kcal', 'protein', 'carbs', 'fat'].map(x => [x, Math.round(food[x] * k)])), vitamins: food.vitamins.map(v => ({ ...v, percent: Math.round(v.percent * k) })) }
  return <><h2>{t('scan')}</h2>
    {image ? <img className="photo" src={image} alt="" /> : <div className="card center drop"><span>🍽️</span><p>{t('scanPrompt')}</p></div>}
    {busy && <p className="center">✨ {t('analyzing')}</p>}
    {err && <p className="error">{err}</p>}
    {!busy && !food && <><label className="btn">📷 {t('camera')}<input hidden type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={pick} /></label><label className="btn ghost">🖼️ {t('gallery')}<input id="gallery" hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} /></label></>}
    {food && <><div className="card"><h2>{food.name}</h2><div className="big">{scaled.kcal} kcal</div><p>{t('protein')} {scaled.protein}g · {t('carbs')} {scaled.carbs}g · {t('fat')} {scaled.fat}g</p>
      <label>{t('portion')}<input type="number" min="1" max="5000" value={grams || ''} onChange={e => setGrams(Math.min(5000, +e.target.value))} /></label></div>
      {['pros', 'cons'].map(x => <div className={'card ' + x} key={x}><b>{t(x)}</b><ul>{food[x].map((s, i) => <li key={i}>{s}</li>)}</ul></div>)}
      <div className="card">{scaled.vitamins.map((v, i) => <Meter key={i} label={v.name} value={v.percent} max={100} unit="%" />)}</div>
      <Choice options={TYPES} value={type} onChange={setType} />
      <button className="btn" disabled={!grams} onClick={async () => { if (await run(() => api('/meals', 'POST', { date: today(), type, food: scaled }))) go('home') }}>✓ {t('add')}</button>
      <button className="btn ghost" onClick={() => { setFood(null); setImage(null) }}>↻ {t('again')}</button></>}
    <p className="muted small">{t('estimate')}</p>
  </>
}

function History({ data, run }) {
  const { t } = useApp()
  const dates = [...new Set([...data.meals.map(m => m.date), ...data.days.map(d => d.date)])].sort().reverse()
  return <><h2>{t('history')}</h2>{!dates.length && <p className="muted">{t('empty')}</p>}
    {dates.map(d => { const m = data.meals.filter(x => x.date === d), day = data.days.find(x => x.date === d); return <div className="card" key={d}><div className="row spread"><b>{d}</b><b>{sum(m, 'kcal')} kcal</b></div><p className="muted small">💧 {day?.water || 0} · 👣 {day?.steps || 0}</p><MealList meals={m} run={run} /></div> })}</>
}

function Analysis({ data, run }) {
  const { t } = useApp()
  const [p, setP] = useState(data.profile)
  const bmi = p.weight / (p.height / 100) ** 2, h2 = (p.height / 100) ** 2
  const status = bmi < 18.5 ? 'under' : bmi < 25 ? 'normal' : bmi < 30 ? 'high' : 'obese'
  const pointer = Math.min(100, Math.max(0, (bmi - 14) / 26 * 100))
  return <>
    <div className="page-intro"><span className="eyebrow">{t('analysis')}</span><h2>{t('bodyAnalysis')}</h2><p>{t('analysisHint')}</p></div>
    <section className="card body-measurements">
      <div className="section-heading"><div><span className="section-icon">⚖️</span><div><h2>{t('measurements')}</h2><p>{t('editMeasurements')}</p></div></div></div>
      {[[ 'age', 13, 100 ], [ 'height', 120, 220 ], [ 'weight', 30, 200 ]].map(([k, a, b]) => <Range key={k} label={t(k)} value={p[k]} min={a} max={b} onChange={v => setP({ ...p, [k]: v })} />)}
    </section>
    <section className="bmi-result">
      <div className="bmi-result-top"><div><span className="eyebrow">{t('bodyIndex')}</span><div className="bmi-value">{bmi.toFixed(1)} <small>kg/m²</small></div><b>{t(p.age < 18 ? 'ageBased' : status)}</b></div><span className="bmi-stamp">BMI</span></div>
      <div className="bmi-scale"><span className="bmi-pointer" style={{ left: `${pointer}%` }} /></div>
      <div className="scale-labels"><span>14</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>
    </section>
    <section className="card bmi-advice">
      <div className="section-heading"><div><span className="section-icon">🌿</span><div><h2>{t('personalAdvice')}</h2><p>{t('basedOnProfile')}</p></div></div></div>
      {p.age < 18 ? <p>{t('minor')}</p> : <><p>{t(status === 'normal' ? 'bmiNormalTip' : 'bmiTip')}</p><div className="ideal-range"><span>{t('ideal')}</span><b>{Math.round(18.5 * h2)}–{Math.round(24.9 * h2)} kg</b></div></>}
    </section>
    <button className="btn save-profile" onClick={() => run(() => api('/profile', 'PUT', p))}>✓ {t('save')}</button>
  </>
}

function Steps({ data, run }) {
  const { t } = useApp()
  const date = today(), saved = data.days.find(d => d.date === date)?.steps || 0
  const [on, setOn] = useState(false), [fresh, setFresh] = useState(0), [manual, setManual] = useState(''), [err, setErr] = useState('')
  const count = useRef(0), base = useRef(saved)
  const save = n => run(() => api('/day', 'PUT', { date, steps: n }))
  useEffect(() => {
    if (!on) return
    let avg = 9.8, up = false, last = 0, got = false
    const move = e => {
      const a = e.accelerationIncludingGravity; if (a?.x == null) return
      got = true
      const v = Math.hypot(a.x, a.y, a.z); avg = avg * 0.9 + v * 0.1
      if (!up && v - avg > 1.2 && Date.now() - last > 300) { up = true; last = Date.now(); setFresh(++count.current) }
      else if (v - avg < 0) up = false
    }
    addEventListener('devicemotion', move)
    const check = setTimeout(() => { if (!got) { setErr(t('nosensor')); setOn(false) } }, 3000)
    const auto = setInterval(() => count.current && api('/day', 'PUT', { date, steps: base.current + count.current }).catch(() => {}), 10000)
    return () => { removeEventListener('devicemotion', move); clearTimeout(check); clearInterval(auto); if (count.current) { const n = base.current + count.current; count.current = 0; base.current = n; setFresh(0); save(n) } }
  }, [on])
  async function toggle() {
    setErr('')
    if (on) return setOn(false)
    if (!window.DeviceMotionEvent) return setErr(t('nosensor'))
    try { if (DeviceMotionEvent.requestPermission && await DeviceMotionEvent.requestPermission() !== 'granted') return setErr(t('nosensor')) } catch { return setErr(t('nosensor')) }
    base.current = saved; count.current = 0; setOn(true)
  }
  const total = on ? base.current + fresh : saved
  return <>
    <div className="page-intro"><span className="eyebrow">{t('today')}</span><h2>{t('steps')}</h2><p>{t('stepsHint')}</p></div>
    <section className="card step-progress">
      <div className="section-heading"><div><span className="section-icon">👟</span><div><h2>{t('dailySteps')}</h2><p>{t('moveGoal')}</p></div></div><span className="goal-pill">10,000</span></div>
      <div className="ring" style={{ '--p': Math.min(100, total / 100) }}><div><div className="big">{total.toLocaleString()}</div><small>{t('stepsCounted')}</small></div></div>
      <div className="step-stats"><div><span>↔</span><small>{t('distance')}</small><b>{(total * data.profile.height * 0.415 / 1e5).toFixed(2)} km</b></div><div><span>🔥</span><small>{t('burned')}</small><b>{Math.round(total * data.profile.weight * 0.0005)} kcal</b></div></div>
    </section>
    <section className="card step-controls"><h2>{t('automaticCount')}</h2><p className="muted small">{t('stepsnote')}</p>
      {err && <p className="error">{err}</p>}
      <button className="btn" onClick={toggle}>{on ? '■ ' : '▷ '}{t(on ? 'stop' : 'startcount')}</button>
    </section>
    {!on && <form className="card manual-entry" onSubmit={e => { e.preventDefault(); if (+manual > 0) { save(saved + +manual); setManual('') } }}>
      <h2>{t('manualEntry')}</h2><p className="muted small">{t('addSteps')}</p>
      <div className="row"><input type="number" min="1" placeholder="0" value={manual} onChange={e => setManual(e.target.value)} /><button className="btn narrow">{t('manual')}</button></div>
    </form>}
  </>
}

function Plan({ data, run }) {
  const { t, lang } = useApp()
  const [busy, setBusy] = useState(false)
  const kcal = targets(data.profile).kcal
  return <>
    <div className="page-intro"><span className="eyebrow">{t('plan')}</span><h2>{t('weeklyPlan')}</h2><p>{t('planSubtitle')}</p></div>
    {data.profile.age < 18 && <p className="safety-note">{t('minorGoalNotice')}</p>}
    <section className="plan-hero"><div><span className="eyebrow">{t('yourDailyGoal')}</span><div className="plan-kcal">{kcal}<small> kcal</small></div><p>{data.profile.weeks} {t('weeks')} · {t(data.profile.goal)}</p></div><span className="plan-art">🥗</span></section>
    <button className="btn generate-plan" disabled={busy} onClick={async () => { setBusy(true); await run(() => api('/plan', 'POST', { lang })); setBusy(false) }}>{busy ? t('analyzing') : '✨ ' + t(data.plan ? 'regenerate' : 'generate')}</button>
    {data.plan?.days.length ? <section className="weekly-menu"><div className="section-title"><div><span className="eyebrow">{t('aiPlan')}</span><h2>{t('menuWeek')}</h2></div></div>
      {data.plan.days.map((d, i) => <article className="plan-day" key={i}>
        <div className="plan-day-name">{d.day}</div>
        <div className="plan-meals">{(Array.isArray(d.meals) ? d.meals : [d.breakfast, d.lunch, d.dinner].filter(Boolean)).map((meal, mealIndex) => {
          const label = ['breakfast', 'lunch', 'dinner', 'snack', 'snack'][mealIndex]
          return <p key={mealIndex}><span>{['🥑', '🍲', '🍽️', '🍎', '🥛'][mealIndex]} {t(label)}</span><b>{meal}</b></p>
        })}<p className="workout-line"><span>🏋️ {t('workout')}</span><b>{d.workout}</b></p></div>
      </article>)}
      {data.plan.advice && <p className="plan-advice">{data.plan.advice}</p>}
    </section> : <div className="card plan-empty"><span>🗓️</span><h2>{t('noPlanYet')}</h2><p>{t('planSubtitle')}</p></div>}
  </>
}

export default function App() {
  const [lang, setLang] = useState(store.get('lang') || 'ru'), [dark, setDark] = useState(store.get('dark') == null ? true : store.get('dark') === '1')
  const [data, setData] = useState(null), [logged, setLogged] = useState(!!store.get('token')), [page, setPage] = useState('home'), [err, setErr] = useState('')
  const t = k => dict[lang]?.[k] || dict.en[k] || k
  useEffect(() => { store.set('lang', lang); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr' }, [lang])
  useEffect(() => { store.set('dark', dark ? '1' : '0'); document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  const drop = () => { store.set('token', null); setLogged(false); setData(null); setPage('home') }
  const load = async () => { try { setData(await api('/state?date=' + today())); setLogged(true); setErr('') } catch (e) { e.message === 'unauthorized' ? drop() : setErr(dict.en[e.message] ? e.message : 'server') } }
  useEffect(() => { if (!store.get('token')) return; load(); const f = () => store.get('token') && load(); addEventListener('focus', f); return () => removeEventListener('focus', f) }, [])
  const run = async fn => { try { setErr(''); await fn(); await load(); return true } catch (e) { e.message === 'unauthorized' ? drop() : setErr(dict.en[e.message] ? e.message : 'server'); return false } }
  const logout = async () => { await api('/logout', 'POST', {}).catch(() => {}); drop() }
  let view
  if (window.location.pathname === '/admin') view = <Admin />
  else if (!logged) view = <Auth onDone={load} />
  else if (!data) view = <main>{err ? <button className="btn" onClick={load}>{t(err)} ↻</button> : <p className="center">…</p>}</main>
  else if (!data.profile) view = <Onboarding onDone={load} logout={logout} />
  else {
    const Page = { home: Home, scan: Scanner, history: History, analysis: Analysis, steps: Steps, plan: Plan }[page]
    view =     <main className={`app page-${page}`}><Header onLogout={logout} /><p className="account-line">{data.email || data.name}</p>{err && <p className="error">{t(err)}</p>}<Page data={data} run={run} go={setPage} />
      <nav aria-label="Main navigation">{[['home', '⌂'], ['scan', '📷'], ['plan', '▦']].map(([k, i]) => <button key={k} data-page={k} className={page === k ? 'active' : ''} onClick={() => { setErr(''); setPage(k) }}>{i}<small>{k === 'scan' ? t('camera') : t(k)}</small></button>)}</nav></main>
  }
  return <Ctx.Provider value={{ t, lang, setLang, dark, setDark }}>{view}</Ctx.Provider>
}
