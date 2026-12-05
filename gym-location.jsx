import { useEffect, useId, useRef, useState } from 'react'
import { clearFieldError } from './form-validation.jsx'
import { useLanguage } from './language.jsx'

const tileSize = 256
const buenosAires = { latitude: -34.6037, longitude: -58.3816 }

function project({ latitude, longitude }, world) {
  const angle = Math.max(-85.05112878, Math.min(85.05112878, latitude)) * Math.PI / 180
  return {
    x: (longitude + 180) / 360 * world,
    y: (1 - Math.asinh(Math.tan(angle)) / Math.PI) / 2 * world
  }
}

function unproject(x, y, world) {
  return {
    latitude: Math.atan(Math.sinh(Math.PI * (1 - 2 * Math.max(0, Math.min(world, y)) / world))) * 180 / Math.PI,
    longitude: ((x % world + world) % world) / world * 360 - 180
  }
}

function LocationMap({ center, point, zoom, onCenter, onZoom, onMove }) {
  const { t } = useLanguage()
  const viewport = useRef(null)
  const pan = useRef(null)
  const [panning, setPanning] = useState(false)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setSize({ width: contentRect.width, height: contentRect.height })
    })
    observer.observe(viewport.current)
    return () => observer.disconnect()
  }, [])

  const tileCount = 2 ** zoom
  const world = tileSize * tileCount
  const origin = project(center, world)
  const left = origin.x - size.width / 2
  const top = origin.y - size.height / 2
  const marker = point && project(point, world)
  const tiles = []
  if (size.width && size.height) {
    for (let y = Math.max(0, Math.floor(top / tileSize)); y < Math.min(tileCount, Math.ceil((top + size.height) / tileSize)); y++) {
      for (let x = Math.floor(left / tileSize); x < Math.ceil((left + size.width) / tileSize); x++) {
        const column = (x % tileCount + tileCount) % tileCount
        tiles.push(<img key={zoom + '/' + x + '/' + y} alt="" draggable={false}
          src={'https://tile.openstreetmap.org/' + zoom + '/' + column + '/' + y + '.png'}
          style={{ left: x * tileSize - left, top: y * tileSize - top }} />)
      }
    }
  }

  function moveFromPointer(event) {
    const bounds = viewport.current.getBoundingClientRect()
    onMove?.(unproject(
      left + Math.max(0, Math.min(bounds.width, event.clientX - bounds.left)),
      top + Math.max(0, Math.min(bounds.height, event.clientY - bounds.top)),
      world
    ))
  }

  function moveFromKeyboard(event) {
    const offsets = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }
    const offset = offsets[event.key]
    if (!offset || !onMove) return
    event.preventDefault()
    onMove(unproject(marker.x + offset[0], marker.y + offset[1], world))
  }

  function startPan(event) {
    if (event.target !== event.currentTarget || event.button !== 0 || pan.current) return
    pan.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function movePan(event) {
    const drag = pan.current
    if (drag?.id !== event.pointerId) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true
    setPanning(true)
    onCenter(unproject(drag.origin.x - dx, drag.origin.y - dy, world))
  }

  function finishPan(event) {
    const drag = pan.current
    if (drag?.id !== event.pointerId) return
    pan.current = null
    setPanning(false)
    if (event.type === 'pointerup') {
      if (drag.moved) {
        onCenter(unproject(drag.origin.x + drag.x - event.clientX, drag.origin.y + drag.y - event.clientY, world))
      } else {
        moveFromPointer(event)
      }
    }
  }

  return <div className={panning ? "gym-map gym-map-panning" : "gym-map"}
    role="group" aria-label={t("Mapa del centro de entrenamiento")} ref={viewport}
    onPointerDown={startPan} onPointerMove={movePan} onPointerUp={finishPan}
    onPointerCancel={finishPan} onLostPointerCapture={finishPan}>
    {tiles}
    {marker && <button type="button" className="gym-map-marker" aria-label={t("Mover marcador del centro de entrenamiento")}
      style={{ left: (marker.x - origin.x + world * 1.5) % world - world / 2 + size.width / 2, top: marker.y - top }}
      onKeyDown={moveFromKeyboard}
      onPointerDown={event => {
        if (event.button === 0) event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={event => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) moveFromPointer(event)
      }} />}
    <div className="gym-map-zoom">
      <button type="button" className="secondary" aria-label={t("Acercar mapa")} disabled={zoom >= 19} onClick={() => onZoom(zoom + 1)}>+</button>
      <button type="button" className="secondary" aria-label={t("Alejar mapa")} disabled={zoom <= 3} onClick={() => onZoom(zoom - 1)}>−</button>
    </div>
    <a className="gym-map-attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
  </div>
}

export default function GymLocation({ gym, busy }) {
  const { t } = useLanguage()
  const savedPoint = Number.isFinite(gym.latitude) && Number.isFinite(gym.longitude)
    ? { latitude: gym.latitude, longitude: gym.longitude } : null
  const [address, setAddress] = useState(gym.address ?? '')
  const [point, setPoint] = useState(savedPoint)
  const [center, setCenter] = useState(savedPoint ?? buenosAires)
  const [zoom, setZoom] = useState(savedPoint ? 17 : 11)
  const [searching, setSearching] = useState(false)
  const [message, setMessage] = useState('')
  const request = useRef(null)
  const mapInteracted = useRef(false)
  const addressInput = useRef(null)
  const addressId = useId()
  const hasSavedPoint = savedPoint !== null
  useEffect(() => {
    if (hasSavedPoint) return
    const controller = new AbortController()
    fetch('/api/map-area', { signal: controller.signal })
      .then(response => response.status === 200 ? response.json() : null)
      .then(area => {
        if (controller.signal.aborted || mapInteracted.current || !area) return
        setCenter(area)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [hasSavedPoint])

  useEffect(() => () => {
    const controller = request.current
    request.current = null
    controller?.abort()
  }, [])

  async function search() {
    const query = address.trim()
    if (!query || searching || busy) return
    mapInteracted.current = true
    const controller = new AbortController()
    request.current = controller
    setSearching(true)
    setMessage('')
    const timeout = setTimeout(() => controller.abort(), 8000)
    try {
      const params = new URLSearchParams({ q: query, limit: '1' })
      const response = await fetch('https://photon.komoot.io/api/?' + params, { signal: controller.signal })
      if (!response.ok) throw new Error()
      const { features } = await response.json()
      if (request.current !== controller) return
      const [longitude, latitude] = features?.[0]?.geometry?.coordinates ?? []
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        setMessage('No encontramos esa dirección. Agregá la ciudad o marcá la ubicación en el mapa.')
        return
      }
      const result = { latitude, longitude }
      clearFieldError(addressInput.current)
      setPoint(result)
      setCenter(result)
      setZoom(17)
    } catch {
      if (request.current === controller) setMessage('No se pudo buscar la dirección. Volvé a intentar o marcá la ubicación en el mapa.')
    } finally {
      clearTimeout(timeout)
      if (request.current === controller) {
        request.current = null
        setSearching(false)
      }
    }
  }

  return <div className="gym-location">
    <label htmlFor={addressId}>{t("Dirección")}</label>
    <div className="gym-location-search" data-error-group>
      <input id={addressId} name="address" ref={addressInput} value={address} maxLength={300} readOnly={busy}
        onChange={event => {
          request.current?.abort()
          request.current = null
          setSearching(false)
          setMessage('')
          setPoint(null)
          setAddress(event.target.value)
        }}
        onKeyDown={event => {
          if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
          event.preventDefault()
          search()
        }} />
      <button type="button" className="secondary" disabled={busy || searching || !address.trim()} onClick={search}>
        {t("Buscar")}
      </button>
    </div>
    <LocationMap center={center} point={point} zoom={zoom}
      onCenter={value => {
        mapInteracted.current = true
        setCenter(value)
      }} onZoom={value => {
        mapInteracted.current = true
        setZoom(value)
      }}
      onMove={address.trim() && !busy ? value => {
        mapInteracted.current = true
        request.current?.abort()
        request.current = null
        setSearching(false)
        clearFieldError(addressInput.current)
        setPoint(value)
        setMessage('')
      } : null} />
    <small className="muted">{t("Arrastrá el mapa para recorrerlo. Mové el marcador o tocá el mapa para ajustar la ubicación.")}</small>
    {(searching || message) && <small role="status">{t(searching ? "Buscando dirección…" : message)}</small>}
    <input type="hidden" name="latitude" value={point?.latitude ?? ''} />
    <input type="hidden" name="longitude" value={point?.longitude ?? ''} />
  </div>
}
