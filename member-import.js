export const MAX_IMPORT_EMAILS = 100
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024
const ZIP_XML_BUDGET = 8 * 1024 * 1024
const EMAIL = /^[^\s@,;"<>]+@[^\s@,;"<>]+\.[^\s@,;"<>]+$/u
const HEADER = /^(?:e-?mail(?: address)?|correo(?: electrónico)?|dirección de correo(?: electrónico)?)$/iu
const ERROR = 'No pudimos leer el archivo. Revisá el formato y volvé a intentarlo.'
const unreadable = () => new Error(ERROR)

function decode(bytes) {
  const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' :
    bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8'
  const text = new TextDecoder(encoding, { fatal: true }).decode(bytes)
  if (text.includes('\0')) throw unreadable()
  return text
}

function csvDelimiter(text) {
  let quoted = false
  const counts = { ',': 0, ';': 0, '\t': 0 }
  for (const char of text.trimStart()) {
    if (char === '"') quoted = !quoted
    else if (!quoted && (char === '\r' || char === '\n')) break
    else if (!quoted && Object.hasOwn(counts, char)) counts[char]++
  }
  return ['\t', ';', ','].reduce((best, char) => counts[char] > counts[best] ? char : best, ',')
}

function* csvRows(text) {
  const delimiter = csvDelimiter(text)
  let row = [], cell = '', quoted = false, closed = false, onlyPadding = true
  const pushCell = () => { row.push(cell); cell = ''; closed = false; onlyPadding = true }
  const finishRow = () => { pushCell(); const previous = row; row = []; return previous }
  // Recognize common CSV separators outside quoted fields. Quoted newlines
  // and escaped quotes are preserved as one field.
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char !== '"') cell += char
      else if (text[i + 1] === '"') { cell += '"'; i++ }
      else { quoted = false; closed = true }
    } else if (char === '"' && onlyPadding && !closed) {
      cell = ''; quoted = true
    } else if (char === delimiter) pushCell()
    else if (char === '\r' || char === '\n') {
      if (char === '\r' && text[i + 1] === '\n') i++
      yield finishRow()
    } else if (!closed) {
      cell += char
      if (char !== ' ' && char !== '\t') onlyPadding = false
    } else if (char !== ' ') throw unreadable()
  }
  if (quoted) throw unreadable()
  if (cell || row.length || closed) yield finishRow()
}

function normalizeExpiry(value, date1904) {
  if (typeof value === 'number') {
    const offset = date1904 ? 24107 : value < 60 ? 25568 : 25569
    if (!Number.isInteger(value) || value < (date1904 ? 0 : 1) || value > 2958465 ||
        (!date1904 && value === 60)) return null
    value = new Date((value - offset) * 86400000).toISOString().slice(0, 10)
  }
  const local = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(value)
  if (local) {
    const [, day, month, year] = local
    value = [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-')
  }
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(value)
  return Number.isNaN(+date) || date.toISOString().slice(0, 10) !== value ? null : value
}

function scanRowSets(rowSets, date1904 = false) {
  const members = new Map()
  const omitted = []
  let duplicates = 0, invalid = 0
  for (const rows of rowSets) {
    let first = true, emailColumn = 0, expiryColumn = 1
    for (const row of rows) {
      const cells = row.map(value => typeof value === 'string' ? value.trim() : value)
      if (!cells.some(value => value !== undefined && value !== '')) continue
      if (first) {
        first = false
        const headerEmail = cells.findIndex(value => HEADER.test(value))
        const headerExpiry = cells.findIndex(value => /^vencimiento$/i.test(value))
        if (cells.length === 2 && headerEmail !== -1 && headerExpiry !== -1) {
          emailColumn = headerEmail
          expiryColumn = headerExpiry
          continue
        }
      }
      const email = typeof cells[emailColumn] === 'string' ? cells[emailColumn].toLowerCase() : ''
      const expiry = normalizeExpiry(cells[expiryColumn], date1904)
      const reason = cells.length !== 2 ? 'La fila debe tener dos columnas.'
        : email.length > 254 || !EMAIL.test(email) ? 'Ingresá un correo válido.'
        : !expiry ? 'Ingresá un vencimiento válido.'
        : members.has(email) ? 'Correo repetido en el archivo.'
        : null
      if (!reason) {
        members.set(email, { email, expiry })
      } else {
        if (reason === 'Correo repetido en el archivo.') duplicates++
        else invalid++
        if (omitted.length < MAX_IMPORT_EMAILS) omitted.push({ email: email.slice(0, 254), reason })
      }
    }
  }
  return { members: [...members.values()], duplicates, invalid, omitted }
}

// ZIP32 central directory. Extract only worksheet XML and shared strings;
// ignore macros, formulas, linked files, and every other archive entry.
function spreadsheetEntries(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const u16 = offset => view.getUint16(offset, true)
  const u32 = offset => view.getUint32(offset, true)
  let end = bytes.length - 22
  for (; end >= Math.max(0, bytes.length - 65557); end--) {
    if (u32(end) === 0x06054b50 && end + 22 + u16(end + 20) === bytes.length) break
  }
  if (end < Math.max(0, bytes.length - 65557) || u16(end + 4) || u16(end + 6) ||
      u16(end + 8) !== u16(end + 10)) throw unreadable()
  let offset = u32(end + 16)
  const directoryStart = offset
  const count = u16(end + 10)
  if (u32(end + 12) + offset !== end || count > 1024) throw unreadable()
  const entries = new Map()
  let budget = ZIP_XML_BUDGET
  for (let i = 0; i < count; i++) {
    if (offset + 46 > end || u32(offset) !== 0x02014b50) throw unreadable()
    const nameEnd = offset + 46 + u16(offset + 28)
    const next = nameEnd + u16(offset + 30) + u16(offset + 32)
    if (next > end) throw unreadable()
    const name = new TextDecoder().decode(bytes.subarray(offset + 46, nameEnd))
    if (name === 'xl/sharedStrings.xml' || name === 'xl/workbook.xml' || /^xl\/worksheets\/[\w.-]+\.xml$/.test(name)) {
      const method = u16(offset + 10), length = u32(offset + 20), size = u32(offset + 24)
      const local = u32(offset + 42)
      if ((u16(offset + 8) & 1) || u16(offset + 34) || (method !== 0 && method !== 8) ||
          local + 30 > directoryStart || u32(local) !== 0x04034b50 ||
          size > budget || entries.has(name)) throw unreadable()
      const start = local + 30 + u16(local + 26) + u16(local + 28)
      if (start + length > directoryStart) throw unreadable()
      entries.set(name, { method, size, data: bytes.subarray(start, start + length) })
      budget -= size
    }
    offset = next
  }
  if (offset !== end || ![...entries.keys()].some(name => name.startsWith('xl/worksheets/'))) throw unreadable()
  return entries
}

async function readEntry({ method, size, data }) {
  if (method === 0) {
    if (data.length !== size) throw unreadable()
    return decode(data)
  }
  const reader = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
  const bytes = new Uint8Array(size)
  let offset = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      if (offset + value.length > size) { await reader.cancel(); throw unreadable() }
      bytes.set(value, offset)
      offset += value.length
    }
  } finally {
    reader.releaseLock()
  }
  if (offset !== size) throw unreadable()
  return decode(bytes)
}

function elements(node, name) {
  return [...node.getElementsByTagNameNS('*', name)]
}

function parseXml(source, rootName, parser) {
  if (/<!\s*(?:doctype|entity)/i.test(source)) throw unreadable()
  const doc = parser.parseFromString(source, 'application/xml')
  if (doc.documentElement?.localName !== rootName || elements(doc, 'parsererror').length) throw unreadable()
  return doc.documentElement
}

function cellText(node) {
  return elements(node, 't').filter(item => item.parentNode?.localName !== 'rPh').map(item => item.textContent).join('')
}

function columnIndex(address, nextColumn) {
  if (!address) return nextColumn
  const match = /^([A-Z]{1,3})[1-9][0-9]*$/.exec(address)
  if (!match) throw unreadable()
  let index = 0
  for (const char of match[1]) index = index * 26 + char.charCodeAt(0) - 64
  if (index > 16384) throw unreadable()
  return index - 1
}

async function xlsxRows(bytes, parser) {
  const entries = spreadsheetEntries(bytes)
  const shared = entries.get('xl/sharedStrings.xml')
  const strings = shared
    ? elements(parseXml(await readEntry(shared), 'sst', parser), 'si').map(cellText)
    : []
  const workbook = entries.get('xl/workbook.xml')
  const dateSystem = workbook && elements(parseXml(await readEntry(workbook), 'workbook', parser), 'workbookPr')[0]?.getAttribute('date1904')
  const rowSets = []
  // Limit total occupied slots even when sparse worksheets use wide columns.
  let slots = 0
  for (const [name, entry] of entries) {
    if (!name.startsWith('xl/worksheets/')) continue
    const sheet = parseXml(await readEntry(entry), 'worksheet', parser)
    const rows = []
    for (const row of elements(sheet, 'row')) {
      const cells = []
      let nextColumn = 0
      for (const cell of elements(row, 'c')) {
        const column = columnIndex(cell.getAttribute('r'), nextColumn)
        nextColumn = column + 1
        if (elements(cell, 'f').length) continue
        const type = cell.getAttribute('t')
        const value = elements(cell, 'v')[0]?.textContent
        if (type === 's') {
          if (!/^\d+$/.test(value ?? '') || !Object.hasOwn(strings, Number(value))) throw unreadable()
          cells[column] = strings[Number(value)]
        } else if (type === 'inlineStr') cells[column] = cellText(cell)
        else if (type === 'd' && value !== undefined) {
          cells[column] = /^\d{4}-\d{2}-\d{2}T00:00:00(?:\.0+)?Z?$/.test(value) ? value.slice(0, 10) : value
        } else if ((type === null || type === 'n') && value?.trim()) cells[column] = Number(value)
        else if (type === 'str' && value !== undefined) cells[column] = value
      }
      slots += cells.length
      if (slots > 300000) throw unreadable()
      rows.push(cells)
    }
    rowSets.push(rows)
  }
  return scanRowSets(rowSets, dateSystem === '1' || dateSystem === 'true')
}

export async function readMemberImport(file, parser) {
  const ext = /\.(xlsx|csv|txt)$/i.exec(file.name)?.[1]?.toLowerCase()
  if (!ext) throw new Error('Elegí un archivo XLSX, CSV o TXT.')
  if (!file.size) throw new Error('El archivo está vacío.')
  if (file.size > MAX_IMPORT_BYTES) throw new Error('El archivo no puede superar los 2 MB.')
  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (bytes.length !== file.size) throw unreadable()
    if (ext === 'xlsx') return await xlsxRows(bytes, parser ?? new DOMParser())
    const text = decode(bytes)
    return scanRowSets([csvRows(text)])
  } catch {
    throw unreadable()
  }
}


// Keep each request short enough for the API proxy and preserve input order
// when the training center is near its plan limit.
export async function submitMemberImport(api, gymId, members) {
  const results = []
  try {
    for (let start = 0; start < members.length; start += 10) {
      const batch = members.slice(start, start + 10)
      const response = await api('users/import', { gymId, members: batch })
      const rows = response?.results
      if (!Array.isArray(rows) || rows.length !== batch.length ||
          rows.some((row, index) => row?.email !== batch[index].email ||
            !['linked', 'already_linked', 'failed'].includes(row.status))) {
        return { results, error: 'No pudimos confirmar el resultado. Revisá la lista de socios antes de volver a importar.' }
      }
      results.push(...rows)
    }
    return { results, error: '' }
  } catch (error) {
    return { results, error: error?.message || 'No se pudo importar la lista.' }
  }
}
