'use client'

import { useEffect, useRef } from 'react'

interface Props {
  imageId: string
  accessToken: string
}

export default function MapillaryViewer({ imageId, accessToken }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current || !imageId) return

    let viewer: { remove: () => void } | null = null
    let removed = false

    import('mapillary-js').then(({ Viewer }) => {
      if (removed || !containerRef.current) return

      viewer = new Viewer({
        accessToken,
        container: containerRef.current,
        imageId,
        component: { cover: false },
      })
    })

    return () => {
      removed = true
      if (viewer) viewer.remove()
    }
  }, [imageId, accessToken])

  return <div ref={containerRef} className="w-full h-full" />
}
