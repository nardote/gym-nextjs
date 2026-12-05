function coordinate(header, limit) {
  if (typeof header !== 'string' || !header.trim()) return NaN
  const value = Number(header)
  return Math.abs(value) <= limit ? value : NaN
}

export default function mapArea(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end()
  }

  const latitude = coordinate(req.headers['x-vercel-ip-latitude'], 90)
  const longitude = coordinate(req.headers['x-vercel-ip-longitude'], 180)
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return res.status(204).end()

  return res.status(200).json({ latitude, longitude })
}
