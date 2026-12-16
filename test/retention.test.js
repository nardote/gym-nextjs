import { test } from 'node:test'
import assert from 'node:assert/strict'
import { evaluateRisk, exposedFees, loadSummary } from '../retention.js'

const date = '2026-12-16'
const ago = n => new Date(Date.parse(date) - n * 86400000).toISOString().slice(0,10)
const risk = (days, client = {}, extra = {}) => evaluateRisk(client, { days: days.map(ago), ...extra }, date)

test('inactividad excluyente, altas recientes y ausencia de historial', () => {
  assert.deepEqual([7,8,14,15,21,22].map(n => risk([n]).score), [0,15,15,30,30,45])
  assert.equal(risk([]).score, null)
  assert.equal(risk([0], { linkedAt: ago(2) + 'T15:00:00Z' }).score, null)
  assert.equal(risk([20], { lastCheckIn: date + 'T01:00:00Z' }).idle, 1)
})

test('compara quincenas, deduplica y descarta el día en curso para rachas', () => {
  const runs = [0,1,2,3].map(n => ({ _id: ago(n), finished: false }))
  assert.equal(risk([0,0,14,27,28]).score, 25)
  assert.equal(risk([0], {}, { runs }).score, 15)
  runs[3].finished = true
  assert.equal(risk([0], {}, { runs }).score, 0)
  const client = { periods: [{ kind: 'membresia', expiry: date }] }
  assert.equal(risk([22,23], client, { lastWeek: ago(61) }).level, 4)
  client.periods[0].upcoming = '2026-12-17'
  assert.equal(risk([22], client).score, 45)
})

test('montos vigentes separados por moneda', () => {
  const fee = { coverage_kind: 'membresia', start: ago(10), end: date, amount_minor: 300, currency: 'ARS' }
  const client = { payments: [fee, { ...fee, end: ago(1) }, { ...fee, currency: 'USD' }] }
  assert.deepEqual(exposedFees([{ level: 3, client }, { level: 2, client }], date),
    [{ currency: 'ARS', amount_minor: 300 }, { currency: 'USD', amount_minor: 300 }])
})

test('caché por cuenta y centro, caducidad, actualización y almacenamiento bloqueado', async () => {
  let calls = 0
  const cache = new Map()
  const store = async (k,v) => v ? cache.set(k,v) : cache.get(k)
  const load = (key, force = false, storage = store) => loadSummary(key, date, async () => ({ date, n: ++calls }), force, storage)
  assert.equal((await load('a:1')).n, 1)
  assert.equal((await load('a:1')).n, 1)
  assert.equal((await load('a:2')).n, 2)
  assert.equal((await load('b:1')).n, 3)
  cache.get('a:1').savedAt -= 21600000
  assert.equal((await load('a:1')).n, 4)
  assert.equal((await load('a:1', true)).n, 5)
  assert.equal((await load('a:1', false, async () => { throw Error() })).n, 6)
})
