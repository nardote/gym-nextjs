import assert from 'node:assert/strict'
import test from 'node:test'
import { centerSignupUrl, customerGymUrl, gymUrl, loginReturnPath, myCentersUrl } from '../center-routes.js'

const id = '000000000000000000000001'

test('center links use the new signup, management and member routes', () => {
  assert.equal(centerSignupUrl, '/crear-cuenta-centro-de-entrenamiento')
  assert.equal(myCentersUrl, '/mis-centros-de-entrenamiento')
  assert.equal(gymUrl(id), '/centros-de-entrenamiento/' + id)
  assert.equal(customerGymUrl(id), '/mis-centros-de-entrenamiento/' + id)
})

test('login return accepts canonical and legacy paths without losing query or fragment', () => {
  const checkout = '/planes?upgrade=1&preapproval_id=demo#opciones-de-pago'
  assert.equal(loginReturnPath('/gimnasios/' + id + checkout), gymUrl(id) + checkout)
  assert.equal(loginReturnPath('/mis-gimnasios'), myCentersUrl)
  assert.equal(loginReturnPath('/mis-gimnasios/' + id + '/rutina?dia=lunes'), customerGymUrl(id) + '/rutina?dia=lunes')
  assert.equal(loginReturnPath(gymUrl(id) + checkout), gymUrl(id) + checkout)
  assert.equal(loginReturnPath('/perfil?origen=panel'), '/perfil?origen=panel')
})

test('login return still rejects non-account paths and external destinations', () => {
  for (const path of [null, '/', '/login', centerSignupUrl, '/gimnasios-viejos', '/constructor',
    '//example.test', 'https://example.test', '/mis-gimnasios\\example.test', '/perfil\n']) {
    assert.equal(loginReturnPath(path), null)
  }
})

test('sign-in skips a management return URL after collaborator access is removed', () => {
  const member = { _id: id, role: 'cliente' }
  const collaborator = { _id: id, role: 'operador' }
  assert.equal(loginReturnPath(gymUrl(id), [member]), null)
  assert.equal(loginReturnPath(gymUrl(id), [member, collaborator]), gymUrl(id))
  assert.equal(loginReturnPath(customerGymUrl(id), [member]), customerGymUrl(id))
})
