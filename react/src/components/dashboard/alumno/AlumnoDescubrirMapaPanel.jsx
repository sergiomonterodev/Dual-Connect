import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, TileLayer, Tooltip, useMap, ZoomControl } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import 'leaflet/dist/leaflet.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.Default.css'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import iconoLupa from '../../../assets/icono-lupa.png'
import iconoDireccion from '../../../assets/icono-direccion.png'
import iconoFiltros from '../../../assets/icono-filtros.png'
import iconoStatEdificio from '../../../assets/icono-stat-edificio.png'
import iconoStatMaletin from '../../../assets/icono-stat-maletin.png'
import iconoStatGorro from '../../../assets/icono-stat-gorro.png'
import iconoStatUbicacion from '../../../assets/icono-stat-ubicacion.png'

const GRANADA_CENTER = [37.1773, -3.5986]

const MUNICIPIO_COORDS = {
  madrid: [40.4168, -3.7038],
  barcelona: [41.3874, 2.1686],
  valencia: [39.4699, -0.3763],
  sevilla: [37.3891, -5.9845],
  bilbao: [43.263, -2.935],
  malaga: [36.7213, -4.4214],
  murcia: [37.9922, -1.1307],
  palma: [39.5696, 2.6502],
  'palma de mallorca': [39.5696, 2.6502],
  zaragoza: [41.6488, -0.8891],
  valladolid: [41.6523, -4.7245],
  cordoba: [37.8882, -4.7794],
  vigo: [42.2406, -8.7207],
  gijon: [43.5322, -5.6611],
  santander: [43.4623, -3.8099],
  'a coruna': [43.3623, -8.4115],
  coruna: [43.3623, -8.4115],
  cadiz: [36.5271, -6.2886],
  salamanca: [40.9701, -5.6635],
  alicante: [38.3452, -0.481],
  'las palmas': [28.1235, -15.4363],
  granada: [37.1773, -3.5986],
  armilla: [37.1438, -3.6264],
  maracena: [37.2055, -3.6344],
  albolote: [37.2312, -3.6577],
  atarfe: [37.2248, -3.6878],
  pulianas: [37.2238, -3.6083],
  pinospuente: [37.2518, -3.7504],
  santafe: [37.1892, -3.7197],
  loja: [37.1693, -4.1513],
  baza: [37.4896, -2.7704],
  motril: [36.7484, -3.5169],
  almunecar: [36.7339, -3.6907],
  guadix: [37.3011, -3.1376],
  padul: [37.0247, -3.6257],
  durcal: [36.9857, -3.566],
  ogijares: [37.1212, -3.6071],
  huetorvega: [37.1528, -3.5699],
  laznalloz: [37.6932, -3.9371],
}

const SECTOR_COLORS = {
  tecnologia: '#2f5dff',
  industria: '#7f56d9',
  salud: '#f7931a',
  comercio: '#1ca86f',
  otros: '#6b7280',
}

const SECTOR_ICONS = {
  tecnologia: 'T',
  industria: 'I',
  salud: 'S',
  comercio: 'C',
  otros: 'O',
}

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function normalizeSector(value) {
  const normalized = normalizeText(value)

  if (normalized.includes('tecno')) return 'tecnologia'
  if (normalized.includes('indust')) return 'industria'
  if (normalized.includes('salud')) return 'salud'
  if (normalized.includes('comerc')) return 'comercio'
  return 'otros'
}

function hashCode(value) {
  let hash = 0

  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }

  return Math.abs(hash)
}

function fallbackCoords(municipio) {
  const seed = hashCode(normalizeText(municipio || 'granada'))
  const latOffset = ((seed % 220) - 110) / 1000
  const lngOffset = (((Math.floor(seed / 31)) % 220) - 110) / 1000

  return [GRANADA_CENTER[0] + latOffset, GRANADA_CENTER[1] + lngOffset]
}

function coordsForMunicipio(municipio) {
  const normalized = normalizeText(municipio)
  return MUNICIPIO_COORDS[normalized] || fallbackCoords(municipio)
}

function distanceKmBetween([lat1, lng1], [lat2, lng2]) {
  const toRadians = (value) => (value * Math.PI) / 180
  const earthRadius = 6371
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)

  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2

  return 2 * earthRadius * Math.asin(Math.sqrt(a))
}

function createZoneIcon(total, sector) {
  const normalizedSector = normalizeSector(sector)
  const color = SECTOR_COLORS[normalizedSector] || SECTOR_COLORS.otros
  const symbol = total > 1 ? total : (SECTOR_ICONS[normalizedSector] || 'O')
  const className = total > 1
    ? 'alumno-map-zone-marker alumno-map-zone-marker--cluster'
    : 'alumno-map-zone-marker alumno-map-zone-marker--single'

  return L.divIcon({
    className,
    html: `<span style="background:${color}">${symbol}</span>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  })
}

function FocusZone({ zone }) {
  const map = useMap()

  useEffect(() => {
    if (!zone) return

    map.flyTo(zone.coords, zone.total > 4 ? 9 : 11, {
      duration: 0.5,
      easeLinearity: 0.25,
    })
  }, [map, zone])

  return null
}

function AlumnoDescubrirMapaPanel({ loading, vacantes }) {
  const [search, setSearch] = useState('')
  const [isFiltersDropdownOpen, setIsFiltersDropdownOpen] = useState(false)
  const [selectedZoneId, setSelectedZoneId] = useState(null)
  const [filtros, setFiltros] = useState({ ciclo: '', sector: '', modalidad: '' })
  const [maxDistanceKm, setMaxDistanceKm] = useState(2000)
  const [soloConVacantes, setSoloConVacantes] = useState(true)

  const ciclosDisponibles = useMemo(
    () => [...new Set(vacantes.map((vacante) => vacante.ciclo).filter(Boolean))].sort(),
    [vacantes]
  )

  const sectoresDisponibles = useMemo(
    () => [...new Set(vacantes.map((vacante) => vacante.sector_empresa).filter(Boolean))].sort(),
    [vacantes]
  )

  const modalidadesDisponibles = useMemo(
    () => [...new Set(vacantes.map((vacante) => vacante.modalidad).filter(Boolean))].sort(),
    [vacantes]
  )

  const vacantesFiltradas = useMemo(() => {
    const text = normalizeText(search)

    return vacantes.filter((vacante) => {
      const matchText = !text || [
        vacante.titulo,
        vacante.empresa,
        vacante.municipio,
        vacante.sector_empresa,
        vacante.ciclo,
      ].some((field) => normalizeText(field).includes(text))

      const matchCiclo = !filtros.ciclo || vacante.ciclo === filtros.ciclo
      const matchSector = !filtros.sector || vacante.sector_empresa === filtros.sector
      const matchModalidad = !filtros.modalidad || vacante.modalidad === filtros.modalidad
      const coords = coordsForMunicipio(vacante.municipio)
      const matchDistance = distanceKmBetween(GRANADA_CENTER, coords) <= maxDistanceKm
      const matchVacancyFlag = !soloConVacantes || Number(vacante.num_plazas || 0) > 0

      return matchText && matchCiclo && matchSector && matchModalidad && matchDistance && matchVacancyFlag
    })
  }, [filtros, maxDistanceKm, search, soloConVacantes, vacantes])

  const zonas = useMemo(() => {
    const grouped = new Map()

    vacantesFiltradas.forEach((vacante) => {
      const municipio = vacante.municipio || 'Sin municipio'

      if (!grouped.has(municipio)) {
        grouped.set(municipio, {
          id: municipio,
          municipio,
          coords: coordsForMunicipio(municipio),
          vacantes: [],
          sectors: {},
        })
      }

      const zone = grouped.get(municipio)
      zone.vacantes.push(vacante)

      const normalizedSector = normalizeSector(vacante.sector_empresa)
      zone.sectors[normalizedSector] = (zone.sectors[normalizedSector] || 0) + 1
    })

    return Array.from(grouped.values())
      .map((zone) => {
        const dominantSector = Object.entries(zone.sectors)
          .sort((a, b) => b[1] - a[1])[0]?.[0] || 'otros'

        return {
          ...zone,
          total: zone.vacantes.length,
          dominantSector,
          distanceKm: distanceKmBetween(GRANADA_CENTER, zone.coords),
        }
      })
      .sort((a, b) => b.total - a.total)
  }, [vacantesFiltradas])

  const selectedZone = zonas.find((zone) => zone.id === selectedZoneId) || zonas[0] || null
  const empresaDestacada = selectedZone?.vacantes?.[0] || null

  const sectorStats = useMemo(() => {
    const counts = vacantesFiltradas.reduce((acc, vacante) => {
      const key = normalizeSector(vacante.sector_empresa)
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {})

    return Object.entries(counts)
      .map(([key, value]) => ({
        key,
        value,
        label: key.charAt(0).toUpperCase() + key.slice(1),
      }))
      .sort((a, b) => b.value - a.value)
  }, [vacantesFiltradas])

  const totalEmpresas = new Set(vacantesFiltradas.map((vacante) => vacante.empresa).filter(Boolean)).size
  const ciclosDisponiblesCount = new Set(vacantesFiltradas.map((vacante) => vacante.ciclo).filter(Boolean)).size

  const resetFilters = () => {
    setFiltros({ ciclo: '', sector: '', modalidad: '' })
    setSearch('')
    setMaxDistanceKm(2000)
    setSoloConVacantes(true)
  }

  return (
    <section className="role-panel alumno-discover-panel alumno-discover-panel--reference">
      {loading ? (
        <p className="text-muted fst-italic py-2">Cargando mapa de vacantes...</p>
      ) : vacantes.length === 0 ? (
        <p className="text-muted fst-italic py-2">No hay vacantes sugeridas para mostrar en el mapa.</p>
      ) : (
        <div className="alumno-discover-layout">
          <div className="alumno-discover-main">
            <div className="alumno-discover-map-shell">
              <div className="alumno-discover-toolbar alumno-discover-toolbar--map-overlay">
                <div className="alumno-discover-search">
                  <img src={iconoLupa} className="alumno-discover-search__icon" alt="" aria-hidden="true" />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Buscar empresa, sector o ubicacion..."
                    className="form-control"
                    aria-label="Buscar vacantes en el mapa"
                  />
                </div>

                <div className="alumno-discover-filters-anchor">
                  <button
                    type="button"
                    className={`alumno-discover-toolbar__filters-btn${isFiltersDropdownOpen ? ' is-open' : ''}`}
                    onClick={() => setIsFiltersDropdownOpen((current) => !current)}
                  >
                    <img src={iconoFiltros} className="alumno-discover-toolbar__filters-icon" alt="" aria-hidden="true" />
                    <span>Filtros</span>
                    <span className="alumno-discover-toolbar__filters-chevron" aria-hidden="true">▾</span>
                  </button>

                  {isFiltersDropdownOpen && (
                    <div className="alumno-discover-filters-dropdown" role="dialog" aria-label="Filtros del mapa">
                      <div className="alumno-discover-filters-dropdown__header">
                        <h3>Filtros</h3>
                        <button type="button" onClick={resetFilters}>Limpiar</button>
                      </div>

                      <label>
                        Ciclo formativo
                        <select
                          className="form-select form-select-sm"
                          value={filtros.ciclo}
                          onChange={(event) => setFiltros((current) => ({ ...current, ciclo: event.target.value }))}
                        >
                          <option value="">Todos</option>
                          {ciclosDisponibles.map((ciclo) => (
                            <option key={ciclo} value={ciclo}>{ciclo}</option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Sector
                        <select
                          className="form-select form-select-sm"
                          value={filtros.sector}
                          onChange={(event) => setFiltros((current) => ({ ...current, sector: event.target.value }))}
                        >
                          <option value="">Todos</option>
                          {sectoresDisponibles.map((sector) => (
                            <option key={sector} value={sector}>{sector}</option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Modalidad
                        <select
                          className="form-select form-select-sm"
                          value={filtros.modalidad}
                          onChange={(event) => setFiltros((current) => ({ ...current, modalidad: event.target.value }))}
                        >
                          <option value="">Todas</option>
                          {modalidadesDisponibles.map((modalidad) => (
                            <option key={modalidad} value={modalidad}>{modalidad}</option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Distancia maxima
                        <div className="alumno-discover-sidebar__distance-row">
                          <span>{maxDistanceKm} km</span>
                        </div>
                        <input
                          type="range"
                          min="10"
                          max="2500"
                          step="1"
                          value={maxDistanceKm}
                          onChange={(event) => setMaxDistanceKm(Number(event.target.value))}
                        />
                      </label>

                      <label className="alumno-discover-sidebar__switch-row">
                        <span>Solo empresas con vacantes</span>
                        <input
                          type="checkbox"
                          checked={soloConVacantes}
                          onChange={(event) => setSoloConVacantes(event.target.checked)}
                        />
                      </label>

                      <div className="alumno-discover-sidebar__actions">
                        <button
                          type="button"
                          className="btn btn-success w-100"
                          onClick={() => setIsFiltersDropdownOpen(false)}
                        >
                          Aplicar filtros
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <MapContainer
                center={selectedZone?.coords || GRANADA_CENTER}
                zoom={9}
                minZoom={7}
                className="alumno-discover-map"
                scrollWheelZoom
                zoomControl={false}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MarkerClusterGroup chunkedLoading>
                  {zonas.map((zone) => (
                    <Marker
                      key={zone.id}
                      position={zone.coords}
                      icon={createZoneIcon(zone.total, zone.dominantSector)}
                      eventHandlers={{ click: () => setSelectedZoneId(zone.id) }}
                    >
                      <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                        {zone.municipio}: {zone.total} vacantes
                      </Tooltip>
                    </Marker>
                  ))}
                </MarkerClusterGroup>

                <FocusZone zone={selectedZone} />
                <ZoomControl position="bottomright" />
              </MapContainer>

              <aside className="alumno-discover-legend">
                <h3>Sectores</h3>
                {sectorStats.length === 0 ? (
                  <p>Sin resultados</p>
                ) : (
                  <ul>
                    {sectorStats.map((sector) => (
                      <li key={sector.key}>
                        <span
                          className="alumno-discover-legend__dot"
                          style={{ background: SECTOR_COLORS[sector.key] || SECTOR_COLORS.otros }}
                        />
                        {sector.label}
                      </li>
                    ))}
                  </ul>
                )}
              </aside>

              <aside className="alumno-discover-zone-card">
                {!selectedZone ? (
                  <p className="mb-0">No hay zonas que cumplan estos filtros.</p>
                ) : (
                  <>
                    {empresaDestacada?.empresa_logo_url ? (
                      <img
                        src={empresaDestacada.empresa_logo_url}
                        alt={`Perfil de ${empresaDestacada.empresa || 'empresa'}`}
                        className="alumno-discover-zone-card__media alumno-discover-zone-card__media--image"
                      />
                    ) : (
                      <div
                        className="alumno-discover-zone-card__media alumno-discover-zone-card__media--placeholder"
                        aria-hidden="true"
                      />
                    )}
                    <div className="alumno-discover-zone-card__content">
                      <h3>{empresaDestacada?.empresa || 'Empresa destacada'}</h3>
                      <p>{empresaDestacada?.sector_empresa || '-'}</p>

                      <p className="alumno-discover-zone-card__address">
                        {empresaDestacada?.lugar_practicas || empresaDestacada?.municipio || 'Direccion no disponible'}
                        {empresaDestacada?.municipio ? ` (${empresaDestacada.municipio})` : ''}
                      </p>

                      <div className="alumno-discover-zone-card__line">
                        <img src={iconoDireccion} alt="" className="alumno-discover-zone-card__pin" aria-hidden="true" />
                        <strong>{selectedZone.distanceKm.toFixed(1)} km de tu ubicacion</strong>
                      </div>

                      <span className="alumno-discover-zone-card__badge">Vacantes disponibles</span>
                    </div>

                    <button type="button" className="btn btn-outline-success btn-sm alumno-discover-zone-card__cta">
                      Ver perfil
                    </button>
                  </>
                )}
              </aside>
            </div>

            <div className="alumno-discover-stats">
              <article>
                <img src={iconoStatEdificio} className="alumno-discover-stats__icon" alt="" aria-hidden="true" />
                <div>
                  <span>Empresas encontradas</span>
                  <strong>{totalEmpresas}</strong>
                </div>
              </article>
              <article>
                <img src={iconoStatMaletin} className="alumno-discover-stats__icon" alt="" aria-hidden="true" />
                <div>
                  <span>Vacantes activas</span>
                  <strong>{vacantesFiltradas.length}</strong>
                </div>
              </article>
              <article>
                <img src={iconoStatGorro} className="alumno-discover-stats__icon" alt="" aria-hidden="true" />
                <div>
                  <span>Ciclos disponibles</span>
                  <strong>{ciclosDisponiblesCount}</strong>
                </div>
              </article>
              <article>
                <img src={iconoStatUbicacion} className="alumno-discover-stats__icon alumno-discover-stats__icon--location" alt="" aria-hidden="true" />
                <div>
                  <span>Tu ubicacion</span>
                  <strong>Granada</strong>
                </div>
              </article>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default AlumnoDescubrirMapaPanel
