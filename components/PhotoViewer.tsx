'use client'

import { useRef, useState, useCallback, useEffect } from 'react'

interface Props {
  imageUrl: string
}

export default function PhotoViewer({ imageUrl }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const [dragging, setDragging] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [scale, setScale] = useState(1.4) // slight zoom so we can pan
  const lastPos = useRef({ x: 0, y: 0 })

  // Reset on new image
  useEffect(() => {
    setOffset({ x: 0, y: 0 })
    setScale(1.4)
  }, [imageUrl])

  const clampOffset = useCallback(
    (x: number, y: number, s: number) => {
      const container = containerRef.current
      if (!container) return { x, y }
      const w = container.clientWidth
      const h = container.clientHeight
      // Max translation so image stays within view
      const maxX = (w * (s - 1)) / 2
      const maxY = (h * (s - 1)) / 2
      return {
        x: Math.min(maxX, Math.max(-maxX, x)),
        y: Math.min(maxY, Math.max(-maxY, y)),
      }
    },
    []
  )

  const onMouseDown = (e: React.MouseEvent) => {
    setDragging(true)
    lastPos.current = { x: e.clientX, y: e.clientY }
  }

  const onMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastPos.current.x
      const dy = e.clientY - lastPos.current.y
      lastPos.current = { x: e.clientX, y: e.clientY }
      setOffset((prev) => clampOffset(prev.x + dx, prev.y + dy, scale))
    },
    [dragging, scale, clampOffset]
  )

  const onMouseUp = () => setDragging(false)

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    setScale((prev) => {
      const next = Math.min(3, Math.max(1, prev - e.deltaY * 0.001))
      setOffset((o) => clampOffset(o.x, o.y, next))
      return next
    })
  }

  // Touch support
  const lastTouch = useRef({ x: 0, y: 0 })
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0]
    setDragging(true)
    lastTouch.current = { x: t.clientX, y: t.clientY }
  }
  const onTouchMove = (e: React.TouchEvent) => {
    if (!dragging) return
    const t = e.touches[0]
    const dx = t.clientX - lastTouch.current.x
    const dy = t.clientY - lastTouch.current.y
    lastTouch.current = { x: t.clientX, y: t.clientY }
    setOffset((prev) => clampOffset(prev.x + dx, prev.y + dy, scale))
  }
  const onTouchEnd = () => setDragging(false)

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-hidden relative bg-gray-900 select-none"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onWheel={onWheel}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{ cursor: dragging ? 'grabbing' : 'grab' }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={imageUrl}
        alt="Street view"
        draggable={false}
        className="w-full h-full object-cover pointer-events-none transition-none"
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          transformOrigin: 'center center',
        }}
      />

      <div className="absolute bottom-2 right-2 text-xs text-white/40 pointer-events-none">
        Glisser pour explorer · Scroll pour zoomer
      </div>
    </div>
  )
}
