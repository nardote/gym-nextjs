import assert from 'node:assert/strict'
import { test } from 'node:test'
import { selectMemberList } from '../member-list.js'

const members = Array.from({ length: 12 }, (_, i) => ({
  name: 'Socio ' + (i + 1), email: 'socio' + (i + 1) + '@example.test',
  linkedAt: new Date(Date.UTC(2026, 0, i + 1)).toISOString(),
  status: i % 2 ? 'Vigente' : 'Sin pagos',
  periods: i % 2 ? [{ status: 'Por vencer' }] : []
}))

test('newest first, top ten, including only candidates from the supplied gym', () => {
  const firstTen = members.slice(2).reverse()
  for (const query of ['', '  ', ' s ']) {
    assert.deepEqual(selectMemberList(members, query), { isSearching: false, clients: firstTen })
  }
  assert.deepEqual(selectMemberList(members.slice(0, 2)).clients, members.slice(0, 2).reverse())
  const legacy = { name: 'A', email: 'a@example.test', linkedAt: null }
  assert.deepEqual(selectMemberList([legacy, members[1], members[0]]).clients, [members[1], members[0], legacy])
  assert.deepEqual(selectMemberList([]).clients, [])
  assert.equal(members[0].name, 'Socio 1')
})

test('search is not limited to the newest ten and retains alphabetical input order', () => {
  assert.deepEqual(selectMemberList(members, ' SOCIO '), { isSearching: true, clients: members })
  assert.deepEqual(selectMemberList(members, 'socio1@').clients, [members[0]])
  assert.deepEqual(selectMemberList(members, 'nobody').clients, [])
})

test('status works while browsing and searching, and the restricted view has no status filter', () => {
  const eligible = members.filter(m => m.status === 'Vigente')
  assert.deepEqual(selectMemberList(members, '', { status: 'Vigente' }).clients, eligible.slice().reverse())
  assert.deepEqual(selectMemberList(members, 'socio', { status: 'Por vencer' }).clients, eligible)
  assert.equal(selectMemberList(members, '', { status: 'Vigente', restricted: true }).clients.length, 10)
})

test('search matches identity documents with or without separators and respects status', () => {
  const member = { ...members[0], identityDocument: '01.234.567' }
  const passportHolder = { ...members[1], identityDocument: 'AB-012345' }
  const candidates = [member, passportHolder, members[2]]

  assert.deepEqual(selectMemberList(candidates, '01234567').clients, [member])
  assert.deepEqual(selectMemberList(candidates, '01.234.567', { restricted: true }).clients, [member])
  assert.deepEqual(selectMemberList(candidates, 'ab 012345').clients, [passportHolder])
  assert.deepEqual(selectMemberList(candidates, '01234567', { status: 'Vigente' }).clients, [])
  assert.deepEqual(selectMemberList(candidates, '..').clients, [])
})
