import test from 'node:test'
import assert from 'node:assert/strict'
import { deflateRawSync } from 'node:zlib'
import { MAX_IMPORT_BYTES, MAX_IMPORT_EMAILS, readMemberImport, submitMemberImport } from '../member-import.js'

test('CSV validates paired rows with reversed headers and Argentine or ISO dates', async () => {
  const file = new File(['\ufeffVencimiento;Email\r\n',
    '"29/02/2028"; "A@Example.com" \r\n\r\n',
    '2028-03-01;a@example.com\r\n31/02/2028;b@example.com\r\n2028-04-01;mal@\r\n;b@example.com'], 'socios.CSV')
  assert.deepEqual(await readMemberImport(file), {
    members: [{ email: 'a@example.com', expiry: '2028-02-29' }], duplicates: 1, invalid: 3,
    omitted: [
      { email: 'a@example.com', reason: 'Correo repetido en el archivo.' },
      { email: 'b@example.com', reason: 'Ingresá un vencimiento válido.' },
      { email: 'mal@', reason: 'Ingresá un correo válido.' },
      { email: 'b@example.com', reason: 'Ingresá un vencimiento válido.' }
    ]
  })
})

test('TXT reads tab-separated pairs and rejects rows with extra columns', async () => {
  const file = new File(['Email\tVencimiento\nAna@Example.com\t1/3/2028\njuan@example.com\t2028-04-01\textra'], 'socios.txt')
  assert.deepEqual(await readMemberImport(file), {
    members: [{ email: 'ana@example.com', expiry: '2028-03-01' }], duplicates: 0, invalid: 1,
    omitted: [{ email: 'juan@example.com', reason: 'La fila debe tener dos columnas.' }]
  })
})

test('rejects unsupported, oversized, empty, binary, or malformed files', async () => {
  for (const [file, error] of [
    [new File(['no'], 'socios.xls'), /XLSX, CSV o TXT/],
    [new File([new Uint8Array(MAX_IMPORT_BYTES + 1)], 'socios.csv'), /2 MB/],
    [new File([], 'socios.txt'), /vacío/],
    [new File([new Uint8Array([0xd0, 0x00, 0xfe])], 'socios.txt'), /leer/],
    [new File(['correo\n"sin cierres@example.com'], 'socios.csv'), /leer/]
  ]) await assert.rejects(readMemberImport(file), error)
})

test('does not silently truncate a file with more valid emails than one import allows', async () => {
  const file = new File([Array.from({ length: MAX_IMPORT_EMAILS + 1 }, (_, i) => `user${i}@example.com,2028-01-01`).join('\n')], 'socios.txt')
  const preview = await readMemberImport(file)
  assert.equal(preview.members.length, MAX_IMPORT_EMAILS + 1)
})

// ZIP fixtures with bounded compressed data and a minimal DOM adapter. The
// adapter asserts exact XML delivered to the standard DOMParser interface.
function zip(entries) {
  const parts = [], directory = []
  let offset = 0
  for (const [name, xml, declaredSize] of entries) {
    const filename = Buffer.from(name)
    const data = deflateRawSync(xml)
    const size = declaredSize ?? Buffer.byteLength(xml)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(8, 8)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(size, 22)
    local.writeUInt16LE(filename.length, 26)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(8, 10)
    central.writeUInt32LE(data.length, 20)
    central.writeUInt32LE(size, 24)
    central.writeUInt16LE(filename.length, 28)
    central.writeUInt32LE(offset, 42)
    parts.push(local, filename, data)
    directory.push(central, filename)
    offset += local.length + filename.length + data.length
  }
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(Buffer.concat(directory).length, 12)
  end.writeUInt32LE(offset, 16)
  return new File([...parts, ...directory, end], 'socios.xlsx')
}

function element(localName, attr = {}, children = [], textContent = '') {
  const node = {
    localName, textContent,
    getAttribute: key => attr[key] ?? null,
    getElementsByTagNameNS: (_, name) => children.flatMap(child => [
      ...(child.localName === name ? [child] : []), ...child.getElementsByTagNameNS('*', name)
    ])
  }
  for (const child of children) child.parentNode = node
  return node
}

test('XLSX reads shared/inline strings and sparse columns, skipping formula caches and unrelated ZIP entries', async () => {
  const t = value => element('t', {}, [], value)
  const v = value => element('v', {}, [], value)
  const c = (r, type, ...children) => element('c', { r, t: type }, children)
  const row = (...cells) => element('row', {}, cells)
  const sst = element('sst', {}, [
    element('si', {}, [t('Correo electrónico')]),
    element('si', {}, [element('r', {}, [t('Juan')]), element('r', {}, [t('@example.com')])])
  ])
  const sheet = element('worksheet', {}, [
    row(c('A1', 's', v('0')), c('B1', 'inlineStr', element('is', {}, [t('Vencimiento')]))),
    row(c('A2', 's', v('1')), c('B2', 'n', v('46023'))),
    row(c('A3', 'inlineStr', element('is', {}, [t('ANA@example.com')])), c('B3', 'd', v('2028-01-01T00:00:00Z'))),
    row(c('A4', 'str', element('f'), v('formula@example.com')), c('B4', 'n', v('46023'))),
    row(c('A5', 's', v('1')))
  ])
  const parser = { parseFromString: xml => {
    assert.ok(xml === '<sst/>' || xml === '<worksheet/>')
    return { documentElement: xml === '<sst/>' ? sst : sheet, getElementsByTagNameNS: () => [] }
  } }
  assert.deepEqual(await readMemberImport(zip([
    ['xl/sharedStrings.xml', '<sst/>'],
    ['xl/worksheets/sheet1.xml', '<worksheet/>'],
    ['xl/externalLinks/link.xml', '<DOCTYPE network-prohibited>']
  ]), parser), {
    members: [{ email: 'juan@example.com', expiry: '2026-01-01' },
      { email: 'ana@example.com', expiry: '2028-01-01' }], duplicates: 0, invalid: 2,
    omitted: [
      { email: '', reason: 'Ingresá un correo válido.' },
      { email: 'juan@example.com', reason: 'La fila debe tener dos columnas.' }
    ]
  })
})

test('XLSX rejects corrupted archives, excessive XML sizes, and DTD declarations before XML parsing', async () => {
  const parser = { parseFromString: () => assert.fail('Unexpected XML parsing') }
  for (const file of [
    new File(['not zip'], 'socios.xlsx'),
    zip([['xl/worksheets/sheet1.xml', '<worksheet/>', 9 * 1024 * 1024]]),
    zip([['xl/worksheets/sheet1.xml', '<worksheet/>', 1]]),
    zip([['xl/worksheets/sheet1.xml', '<!DOCTYPE x [<!ENTITY leak SYSTEM "https://example.invalid/">]><worksheet/>']])
  ]) await assert.rejects(readMemberImport(file, parser), /leer/)
})


test('sends group sizes 10, 10 and 3 in order', async () => {
  const members = Array.from({ length: 23 }, (_, i) => ({ email: 'test' + i + '@example.test', expiry: '2028-01-01' }))
  const sizes = []
  const response = await submitMemberImport(async (path, body) => {
    assert.equal(path, 'users/import')
    assert.equal(body.gymId, 'test-center')
    sizes.push(body.members.length)
    return { results: body.members.map(({ email }) => ({ email, status: 'linked' })) }
  }, 'test-center', members)
  assert.deepEqual(sizes, [10, 10, 3])
  assert.deepEqual(response.results.map(entry => entry.email), members.map(member => member.email))
  assert.equal(response.error, '')
})

test('stops on a failed request and preserves confirmed results', async () => {
  const members = Array.from({ length: 25 }, (_, i) => ({ email: 'test' + i + '@example.test', expiry: '2028-01-01' }))
  let requests = 0
  const response = await submitMemberImport(async (_, { members: batch }) => {
    if (++requests === 2) throw new Error('Sesión vencida')
    return { results: batch.map(({ email }) => ({ email, status: 'linked' })) }
  }, 'test-center', members)
  assert.equal(requests, 2)
  assert.deepEqual(response.results.map(entry => entry.email), members.map(member => member.email).slice(0, 10))
  assert.equal(response.error, 'Sesión vencida')
})
