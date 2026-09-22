import { useState, useRef, useEffect, useCallback } from 'react'
import { Detection } from '../api/images'

interface ImageOverlayProps {
  imageUrl: string
  detections: Detection[]
  width: number | null
  height: number | null
}

const LABEL_STYLES: Record<string, { border: string; badge: string; label: string }> = {
  pothole: {
    border: 'border-red-500',
    badge: 'bg-red-600 text-white',
    label: 'Pothole',
  },
  crack: {
    border: 'border-orange-500',
    badge: 'bg-orange-500 text-white',
    label: 'Crack',
  },
  patch: {
    border: 'border-amber-400',
    badge: 'bg-amber-500 text-white',
    label: 'Patch',
  },
  lane_fade: {
    border: 'border-sky-500',
    badge: 'bg-sky-600 text-white',
    label: 'Lane fade',
  },
}

export default function ImageOverlay({ imageUrl, detections, width, height }: ImageOverlayProps) {
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 })
  const [imageFailed, setImageFailed] = useState(false)
  const [imageReady, setImageReady] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  const originalWidth = width || 0
  const originalHeight = height || 0

  const updateSize = useCallback(() => {
    if (imgRef.current) {
      setDisplaySize({
        width: imgRef.current.clientWidth,
        height: imgRef.current.clientHeight,
      })
    }
  }, [])

  useEffect(() => {
    setImageFailed(false)
    setImageReady(false)
    setDisplaySize({ width: 0, height: 0 })
  }, [imageUrl])

  useEffect(() => {
    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [updateSize, imageReady])

  const scaleX = originalWidth > 0 && displaySize.width > 0 ? displaySize.width / originalWidth : 1
  const scaleY = originalHeight > 0 && displaySize.height > 0 ? displaySize.height / originalHeight : 1

  if (imageFailed) {
    return (
      <div className="flex min-h-[280px] w-full items-center justify-center rounded-xl bg-slate-100 border border-slate-200">
        <div className="text-center px-6 py-10">
          <p className="text-base font-semibold text-slate-800">Image unavailable</p>
          <p className="mt-2 text-sm text-slate-500">
            The analyzed road image could not be loaded from the server.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full overflow-hidden rounded-xl bg-slate-950">
      {!imageReady && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/80">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-600 border-t-sky-400" />
        </div>
      )}
      <img
        ref={imgRef}
        src={imageUrl}
        alt="Road analysis"
        className="block w-full h-auto max-h-[70vh] object-contain mx-auto"
        onLoad={() => {
          setImageReady(true)
          updateSize()
        }}
        onError={() => setImageFailed(true)}
      />
      {imageReady && originalWidth > 0 && originalHeight > 0 && displaySize.width > 0 && (
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 pointer-events-none"
          style={{
            width: `${displaySize.width}px`,
            height: `${displaySize.height}px`,
          }}
        >
          {detections.map((det, idx) => {
            const x1 = det.x1 * scaleX
            const y1 = det.y1 * scaleY
            const boxWidth = (det.x2 - det.x1) * scaleX
            const boxHeight = (det.y2 - det.y1) * scaleY
            const style = LABEL_STYLES[det.label] || {
              border: 'border-slate-300',
              badge: 'bg-slate-800 text-white',
              label: det.label,
            }

            return (
              <div
                key={`${det.label}-${idx}`}
                className={`absolute border-2 ${style.border} shadow-sm`}
                style={{
                  left: `${x1}px`,
                  top: `${y1}px`,
                  width: `${boxWidth}px`,
                  height: `${boxHeight}px`,
                }}
              >
                <div
                  className={`absolute -top-7 left-0 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold shadow ${style.badge}`}
                >
                  {style.label} · {Math.round(det.confidence * 100)}%
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
