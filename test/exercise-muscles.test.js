import { test } from 'node:test'
import assert from 'node:assert/strict'
import { muscleGroups, filterExercises, normalizeExercise } from '../exercise-muscles.js'

test('un ejercicio compuesto aparece en varias zonas y distingue movimientos similares', () => {
  assert.deepEqual(muscleGroups('Press de banca con barra'), ['chest', 'triceps'])
  assert.deepEqual(muscleGroups('Curl de bíceps al pecho'), ['biceps'])
  assert.deepEqual(muscleGroups('Curl femoral sentado'), ['hamstrings'])
  assert.deepEqual(muscleGroups('Press francés'), ['triceps'])
  assert.deepEqual(muscleGroups('Estiramiento del aductor'), ['adductors'])
  assert.deepEqual(muscleGroups('Abducción de cadera'), ['abductors'])
  assert.deepEqual(muscleGroups('Sentadilla con barra'), ['glutes','quads'])
})

test('combina nombre y zona, ignora acentos y conserva ejercicios sin clasificar', () => {
  const catalog = ['Curl de bíceps', 'Curl femoral', 'Equilibrio'].map(name =>
    ({ name, groups: muscleGroups(name), searchName: normalizeExercise(name) }))
  assert.deepEqual(filterExercises(catalog,'BICEPS curl','biceps'), [catalog[0]])
  assert.deepEqual(filterExercises(catalog,'curl','hamstrings'), [catalog[1]])
  assert.deepEqual(filterExercises(catalog,'femoral','biceps'), [])
  assert.deepEqual(filterExercises(catalog,'',''), catalog)
})
