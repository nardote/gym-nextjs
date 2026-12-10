const normalizeDocument = value => value.toLowerCase().replace(/[ .-]/g, '')

export function selectMemberList(allClients = [], query = '', { status = '', restricted = false } = {}) {
  const search = query.trim().toLowerCase()
  const isSearching = search.length >= 2
  const documentSearch = normalizeDocument(search)
  const filtered = allClients.filter(client =>
    (restricted || !status || client.status === status || client.periods?.some(period => period.status === status)) &&
    (!isSearching || (client.name + ' ' + client.email).toLowerCase().includes(search) ||
      (documentSearch.length >= 2 && client.identityDocument &&
        normalizeDocument(client.identityDocument).includes(documentSearch)))
  )

  // The API returns ISO dates; legacy links without a recorded date fall after dated ones.
  // With equal dates, stable sort preserves the API's alphabetical order.
  const clients = isSearching ? filtered : filtered.sort((a, b) => {
    const first = a.linkedAt ?? ''
    const second = b.linkedAt ?? ''
    return first < second ? 1 : first > second ? -1 : 0
  }).slice(0, 10)
  return { isSearching, clients }
}
