interface Zone {
  name: string
  minLon: number
  minLat: number
  maxLon: number
  maxLat: number
}

interface PanoramaxFeature {
  geometry: { coordinates: [number, number] }
  properties: { datetime: string }
  assets: { sd: { href: string } }
}

// Zones with known Panoramax coverage
const ZONES: Zone[] = [
  // France — heavy IGN coverage, great climate variety
  { name: 'Bretagne', minLon: -4.8, minLat: 47.3, maxLon: -1.0, maxLat: 48.7 },
  { name: 'Normandie', minLon: -1.9, minLat: 48.6, maxLon: 1.8, maxLat: 49.8 },
  { name: 'Île-de-France', minLon: 1.5, minLat: 48.0, maxLon: 3.5, maxLat: 49.2 },
  { name: 'Alsace', minLon: 6.8, minLat: 47.4, maxLon: 8.2, maxLat: 48.9 },
  { name: 'Provence', minLon: 4.5, minLat: 43.0, maxLon: 6.5, maxLat: 44.5 },
  { name: 'Pyrénées', minLon: -1.8, minLat: 42.7, maxLon: 3.2, maxLat: 43.7 },
  { name: 'Alpes', minLon: 5.5, minLat: 44.0, maxLon: 7.2, maxLat: 46.0 },
  { name: 'Auvergne', minLon: 2.2, minLat: 44.5, maxLon: 4.0, maxLat: 46.2 },
  { name: 'Bordeaux', minLon: -1.5, minLat: 44.0, maxLon: 0.8, maxLat: 45.5 },
  { name: 'Nord', minLon: 2.0, minLat: 50.1, maxLon: 3.9, maxLat: 51.1 },
  // Europe voisine
  { name: 'Espagne Nord', minLon: -8.5, minLat: 41.5, maxLon: -1.0, maxLat: 43.8 },
  { name: 'Espagne Centre', minLon: -5.5, minLat: 38.5, maxLon: -2.0, maxLat: 41.5 },
  { name: 'Belgique', minLon: 2.5, minLat: 49.5, maxLon: 6.4, maxLat: 51.5 },
  { name: 'Italie Nord', minLon: 7.0, minLat: 44.0, maxLon: 13.0, maxLat: 46.5 },
]

function randomFloat(min: number, max: number) {
  return min + Math.random() * (max - min)
}

export interface LocationResult {
  imageUrl: string
  capturedDate: string
  capturedYear: number
  capturedMonth: number
  lat: number
  lng: number
}

export async function fetchRandomLocation(): Promise<LocationResult> {
  const maxAttempts = 8

  for (let i = 0; i < maxAttempts; i++) {
    const zone = ZONES[Math.floor(Math.random() * ZONES.length)]

    // Panoramax max bbox: need to stay reasonable in size
    const SPAN = 0.3
    const centerLon = randomFloat(zone.minLon + SPAN, zone.maxLon - SPAN)
    const centerLat = randomFloat(zone.minLat + SPAN, zone.maxLat - SPAN)
    const bbox = `${centerLon - SPAN},${centerLat - SPAN},${centerLon + SPAN},${centerLat + SPAN}`

    try {
      const url = `https://api.panoramax.xyz/api/search?bbox=${bbox}&limit=20`
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
      if (!res.ok) continue

      const data = await res.json()
      const features: PanoramaxFeature[] = (data.features ?? []).filter(
        (f: unknown): f is PanoramaxFeature =>
          typeof f === 'object' && f !== null &&
          typeof (f as PanoramaxFeature).properties?.datetime === 'string' &&
          typeof (f as PanoramaxFeature).assets?.sd?.href === 'string'
      )
      if (features.length === 0) continue

      // Need datetime and HD image asset
      const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000 // at least 30 days old
      const valid = features.filter((f) => new Date(f.properties.datetime).getTime() < cutoff)
      if (valid.length === 0) continue

      const feature = valid[Math.floor(Math.random() * valid.length)]
      const [lng, lat] = feature.geometry.coordinates
      const date = new Date(feature.properties.datetime)
      const capturedMonth = date.getMonth() + 1
      const capturedYear = date.getFullYear()
      const monthName = date.toLocaleString('fr-FR', { month: 'long' })
      const capturedDate = `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${capturedYear}`

      return {
        imageUrl: feature.assets.sd.href as string,
        capturedDate,
        capturedYear,
        capturedMonth,
        lat,
        lng,
      }
    } catch {
      continue
    }
  }

  throw new Error('Aucune image trouvée après plusieurs tentatives')
}
