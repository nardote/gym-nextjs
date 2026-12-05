import assert from 'node:assert/strict'
import { test } from 'node:test'
import { translate } from '../translate.js'

test('uses the training-center label in Spanish and English', () => {
  assert.equal(translate('Mis centros de entrenamiento', 'es'), 'Mis centros de entrenamiento')
  assert.equal(translate('Mis centros de entrenamiento', 'en'), 'My training centers')
})

test('localizes legacy API messages without changing their payloads', () => {
  const message = 'El gimnasio alcanzó el límite de socios de su plan.'
  assert.equal(translate(message, 'es'), 'El centro de entrenamiento alcanzó el límite de socios de su plan.')
  assert.equal(translate(message, 'en'), "The training center has reached its plan's member limit.")
  assert.equal(translate('Cobertura inexistente en este gimnasio.', 'en'), 'This payment option does not exist at this training center.')
})

test('does not globally replace the words in unknown messages or data', () => {
  assert.equal(translate('Gimnasio Tandil', 'es'), 'Gimnasio Tandil')
  assert.equal(translate('/gimnasios/123', 'en'), '/gimnasios/123')
})
