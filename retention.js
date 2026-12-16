const day = 86400000
const localDay = timestamp => new Date(Date.parse(timestamp) - 3 * 3600000).toISOString().slice(0, 10)

export function evaluateRisk(client, summary, date) {
  const age = value => (Date.parse(date) - Date.parse(value)) / day
  const linked = client.linkedAt && localDay(client.linkedAt)
  const eligible = value => value <= date && (!linked || value >= linked)
  const days = new Set((summary?.days ?? []).filter(eligible))
  if (client.lastCheckIn) {
    const latest = localDay(client.lastCheckIn)
    if (eligible(latest)) days.add(latest)
  }
  const ages = [...days].map(age)
  if (!ages.length || (linked && age(linked) < 14)) return { score: null, level: 0, reasons: [] }

  const idle = Math.min(...ages)
  const recent = ages.filter(n => n < 14).length
  const previous = ages.filter(n => n >= 14 && n < 28).length
  const decline = previous >= 2 && recent <= previous / 2
  // Ignore today (a session can still be open) and group retries on the same day.
  const runs = (summary?.runs ?? []).filter(run => eligible(run._id) && run._id < date)
    .sort((a,b) => b._id.localeCompare(a._id))
  const incomplete = runs.length >= 3 && runs.slice(0,3).every(run => !run.finished)
  const expiring = client.periods?.some(p => p.kind === 'membresia' && !p.upcoming &&
    age(p.expiry) >= -7 && age(p.expiry) <= 0 && p.status !== 'Programado')
  const reasons = []
  let points = 0
  function add(value, reason) {
    points += value
    reasons.push(reason)
  }
  if (idle > 7) add(idle > 21 ? 45 : idle > 14 ? 30 : 15, 'Sin actividad registrada hace más de una semana')
  if (decline) add(25, 'La frecuencia bajó al menos un 50 %')
  if (incomplete) add(15, 'Tres días de rutina sin finalizar')
  if (expiring && (decline || idle > 7)) add(15, 'La membresía vence en los próximos 7 días')
  const oldPlan = summary?.lastWeek && age(summary.lastWeek) > 60
  if (oldPlan) add(10, 'Última semana del plan hace más de 60 días')
  const score = Math.min(100, points)
  return { score, level: score >= 70 ? 4 : score >= 50 ? 3 : score >= 30 ? 2 : 1,
    reasons, reviewPlan: incomplete || oldPlan, recent, previous, idle }
}

export function readLocal(key, value) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('gimancio-retention', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('summaries')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('summaries', value === undefined && key ? 'readonly' : 'readwrite')
      const store = tx.objectStore('summaries')
      const request = !key ? store.clear() : value === undefined ? store.get(key) : store.put(value, key)
      tx.oncomplete = () => resolve(request.result)
      tx.onabort = () => reject(tx.error)
      db.close()
    }
  })
}

let generation = 0
export function clearRetention() {
  generation++
  return readLocal(null).catch(() => {})
}

export async function loadSummary(key, date, fetchSummary, force = false, storage = readLocal) {
  const version = generation
  if (!force) {
    const saved = await storage(key).catch(() => null)
    const elapsed = Date.now() - saved?.savedAt
    if (saved?.date === date && elapsed >= 0 && elapsed < 6 * 3600000) return saved
  }
  const result = { ...await fetchSummary(), savedAt: Date.now() }
  if (version === generation) await storage(key, result).catch(() => {})
  return result
}

// Use recorded amounts only, keeping each currency separate.
export function exposedFees(rows, date) {
  const totals = new Map()
  for (const { client, level } of rows) {
    if (level < 3) continue
    for (const payment of client.payments ?? []) {
      if (payment.coverage_kind !== 'membresia' || payment.start > date || payment.end < date ||
          !payment.currency || !Number.isSafeInteger(payment.amount_minor)) continue
      if (client.periods?.some(p => p.kind === 'membresia' && p.upcoming)) continue
      totals.set(payment.currency, (totals.get(payment.currency) ?? 0) + payment.amount_minor)
    }
  }
  return [...totals].map(([currency, amount_minor]) => ({ currency, amount_minor }))
}
