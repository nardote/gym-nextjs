import test from 'node:test'
import assert from 'node:assert/strict'
import { demoSignupClick, recordDemoStep } from '../demo-usage.js'

test('demo counts each milestone once per page, with a separate event per signup click', async () => {
  const destinations = []
  global.window = {
    location: { origin: 'http://localhost', pathname: '/demo', search: '?secret=private', assign: url => destinations.push(url) },
    setTimeout, clearTimeout
  }
  global.document = { createElement: () => ({}), head: { appendChild() {} } }
  const link = { button: 0, preventDefault() { this.defaultPrevented = true }, currentTarget: { href: '/signup' } }
  recordDemoStep(new Set(), 0, 'coverage')
  demoSignupClick(link)
  assert.equal(window.gimancioUsageLayer, undefined)
  assert.equal(link.defaultPrevented, undefined)
  window.location.origin = 'https://www.gimancio.com'
  const reached = new Set()
  for (const [scene, steps] of [
    ['coverage', 'coverage', 'save', 'complete'],
    ['name','week','add','exercise','days','details','review','exercise','days','details','review','open','template','assign','complete'],
    ['slot','confirm','confirm','complete'], ['signup']
  ].entries()) {
    for (const step of steps) recordDemoStep(reached, scene, step)
  }
  recordDemoStep(reached, 0, 'coverage')
  recordDemoStep(reached, 2, 'private')
  const events = () => window.gimancioUsageLayer.filter(args => args[0] === 'event')
  assert.equal(events().length, 18)
  assert.equal(events()[0][1], 'demo_start')
  assert.equal(events().at(-1)[1], 'demo_signup_view')
  assert.equal(new Set(events().map(args => args[1])).size, 18)
  demoSignupClick({ ...link, button: 2 })
  assert.equal(events().length, 18)
  demoSignupClick({ ...link, ctrlKey: true })
  demoSignupClick(link)
  assert.equal(events().length, 20)
  assert.equal(events().at(-1)[1], 'demo_signup_click')
  assert.equal(link.defaultPrevented, true)
  events().at(-1)[2].event_callback()
  await Promise.resolve()
  assert.deepEqual(destinations, ['/signup'])
  assert.ok(events().every(args => args[2].page_location === 'https://www.gimancio.com/demo'))
  assert.doesNotMatch(JSON.stringify(events()), /private|secret|signup"\s*:/)
})
