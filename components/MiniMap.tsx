'use client'

import { useEffect, useRef, useState } from 'react'
import type { Map as LeafletMap } from 'leaflet'

interface Props {
  lat: number
  lng: number
}

export default function MiniMap({ lat, lng }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LeafletMap | null>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!containerRef.current) return

    // Dynamically load Leaflet CSS (avoids server-side CSS bundler issues)
    const linkId = 'leaflet-css'
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link')
      link.id = linkId
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      document.head.appendChild(link)
    }

    let map: LeafletMap | null = null

    import('leaflet').then((L) => {
      if (!containerRef.current) return

      map = L.map(containerRef.current, {
        center: [lat, lng],
        zoom: 9,
        zoomControl: false,
        attributionControl: false,
        // Interactive by default so user can explore
        dragging: true,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        boxZoom: false,
        keyboard: false,
      })

      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        { maxZoom: 19, subdomains: 'abcd' }
      ).addTo(map)

      L.circleMarker([lat, lng], {
        color: '#fff',
        fillColor: '#60a5fa',
        fillOpacity: 1,
        weight: 2,
        radius: 6,
      }).addTo(map)

      mapRef.current = map
    })

    return () => {
      if (map) { map.remove(); mapRef.current = null }
    }
  }, [lat, lng])

  // Invalidate map size after CSS transition finishes (300ms)
  useEffect(() => {
    const t = setTimeout(() => mapRef.current?.invalidateSize(), 320)
    return () => clearTimeout(t)
  }, [expanded])

  return (
    <div
      className="absolute bottom-4 right-4 z-20 rounded-2xl overflow-hidden"
      style={{
        width: expanded ? '260px' : '150px',
        height: expanded ? '195px' : '110px',
        transition: 'width 0.3s cubic-bezier(.4,0,.2,1), height 0.3s cubic-bezier(.4,0,.2,1)',
        border: '1.5px solid var(--glass-bd)',
        boxShadow: 'var(--shadow-lg)',
        cursor: expanded ? 'grab' : 'pointer',
      }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {/* Hint shown only when collapsed */}
      {!expanded && (
        <div
          className="absolute inset-0 flex items-end justify-center pb-1.5 pointer-events-none"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.35) 0%, transparent 50%)' }}
        >
          <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', fontFamily: 'var(--font-sans)' }}>
            Survoler pour agrandir
          </span>
        </div>
      )}
    </div>
  )
}
