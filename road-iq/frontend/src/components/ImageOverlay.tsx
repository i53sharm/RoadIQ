import { useState, useRef, useEffect } from 'react'
import { Detection } from '../api/images'

interface ImageOverlayProps {
  imageUrl: string
  detections: Detection[]
  width: number | null
  height: number | null
}

const LABEL_COLORS: Record<string, string> = {
  pothole: 'red',
  crack: 'orange',
  patch: 'yellow',
  lane_fade: 'blue',
}

export default function ImageOverlay({ imageUrl, detections, width, height }: ImageOverlayProps) {
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 })
  const imgRef = useRef<HTMLImageElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Use original dimensions from props if available
  const originalWidth = width || 0
  const originalHeight = height || 0

  useEffect(() => {
    const updateSize = () => {
      if (imgRef.current) {
        setDisplaySize({
          width: imgRef.current.offsetWidth,
          height: imgRef.current.offsetHeight,
        })
      }
    }

    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [imageUrl])

  const scaleX = originalWidth > 0 && displaySize.width > 0 ? displaySize.width / originalWidth : 1
  const scaleY = originalHeight > 0 && displaySize.height > 0 ? displaySize.height / originalHeight : 1

  return (
    <div ref={containerRef} className="relative inline-block">
      <img
        ref={imgRef}
        src={imageUrl}
        alt="Road analysis"
        className="max-w-full h-auto"
        style={{ maxWidth: '100%', display: 'block' }}
      />
      {originalWidth > 0 && originalHeight > 0 && displaySize.width > 0 && (
        <div
          className="absolute top-0 left-0 pointer-events-none"
          style={{
            width: `${displaySize.width}px`,
            height: `${displaySize.height}px`,
          }}
        >
          {detections.map((det, idx) => {
            const x1 = det.x1 * scaleX
            const y1 = det.y1 * scaleY
            const x2 = det.x2 * scaleX
            const y2 = det.y2 * scaleY
            const boxWidth = x2 - x1
            const boxHeight = y2 - y1

            const color = LABEL_COLORS[det.label] || 'gray'

            return (
              <div
                key={idx}
                className="absolute border-2"
                style={{
                  left: `${x1}px`,
                  top: `${y1}px`,
                  width: `${boxWidth}px`,
                  height: `${boxHeight}px`,
                  borderColor: color,
                  opacity: 0.8,
                }}
              >
                <div
                  className="absolute -top-6 left-0 text-xs font-bold px-1 rounded"
                  style={{
                    color: color,
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  }}
                >
                  {det.label} ({Math.round(det.confidence * 100)}%)
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
