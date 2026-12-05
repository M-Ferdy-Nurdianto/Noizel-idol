import React, { useEffect, useMemo, useRef, useState } from 'react'
import { computeCropGeometry, exportCroppedImageFile } from '../../utils/cropImage'

const MAX_ZOOM = 3

export default function ImageCropModal({
  isOpen,
  file,
  aspect = 3 / 4,
  ratioLabel = '3:4',
  title = 'Crop Foto',
  onCancel,
  onConfirm,
}) {
  const [imageSrc, setImageSrc] = useState(null)
  const [imageSize, setImageSize] = useState(null)
  const [areaSize, setAreaSize] = useState({ width: 0, height: 0 })
  const [view, setView] = useState({ zoom: 1, pan: { x: 0, y: 0 } })
  const [isProcessing, setIsProcessing] = useState(false)

  const areaRef = useRef(null)
  const dragRef = useRef(null)

  useEffect(() => {
    if (!isOpen || !file) {
      setImageSrc(null)
      setImageSize(null)
      return undefined
    }

    const objectUrl = URL.createObjectURL(file)
    setImageSrc(objectUrl)
    setImageSize(null)
    setView({ zoom: 1, pan: { x: 0, y: 0 } })

    let cancelled = false
    const image = new Image()
    image.addEventListener('load', () => {
      if (!cancelled) {
        setImageSize({ width: image.naturalWidth, height: image.naturalHeight })
      }
    })
    image.src = objectUrl

    return () => {
      cancelled = true
      URL.revokeObjectURL(objectUrl)
    }
  }, [isOpen, file])

  useEffect(() => {
    if (!isOpen) return undefined
    const element = areaRef.current
    if (!element) return undefined

    const measure = () =>
      setAreaSize({ width: element.clientWidth, height: element.clientHeight })
    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [isOpen, file])

  // Fit the crop frame inside the available area while keeping the exact aspect.
  const frameSize = useMemo(() => {
    const { width, height } = areaSize
    if (!width || !height) return { width: 0, height: 0 }
    let frameWidth = width
    let frameHeight = frameWidth / aspect
    if (frameHeight > height) {
      frameHeight = height
      frameWidth = frameHeight * aspect
    }
    return { width: Math.round(frameWidth), height: Math.round(frameHeight) }
  }, [areaSize, aspect])

  const geometry = useMemo(() => {
    if (!imageSize || !frameSize.width || !frameSize.height) return null
    return computeCropGeometry({
      stageWidth: frameSize.width,
      stageHeight: frameSize.height,
      imageWidth: imageSize.width,
      imageHeight: imageSize.height,
      zoom: view.zoom,
      pan: view.pan,
    })
  }, [imageSize, frameSize, view])

  const applyZoom = (nextZoom) => {
    setView((prev) => {
      const zoom = Math.min(MAX_ZOOM, Math.max(1, Number(nextZoom) || 1))
      const ratio = zoom / prev.zoom
      return { zoom, pan: { x: prev.pan.x * ratio, y: prev.pan.y * ratio } }
    })
  }

  const resetView = () => setView({ zoom: 1, pan: { x: 0, y: 0 } })

  const handlePointerDown = (event) => {
    if (!geometry) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      panX: geometry.panX,
      panY: geometry.panY,
      maxPanX: geometry.maxPanX,
      maxPanY: geometry.maxPanY,
    }
  }

  const handlePointerMove = (event) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const nextPanX = Math.min(
      drag.maxPanX,
      Math.max(-drag.maxPanX, drag.panX + event.clientX - drag.startX)
    )
    const nextPanY = Math.min(
      drag.maxPanY,
      Math.max(-drag.maxPanY, drag.panY + event.clientY - drag.startY)
    )
    setView((prev) => ({ ...prev, pan: { x: nextPanX, y: nextPanY } }))
  }

  const handlePointerEnd = (event) => {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null
  }

  const handleApply = async () => {
    if (!imageSrc || !geometry || isProcessing) return
    try {
      setIsProcessing(true)
      const croppedFile = await exportCroppedImageFile({
        imageSrc,
        geometry,
        fileName: file?.name || 'upload.jpg',
        sourceType: file?.type || 'image/jpeg',
      })
      await onConfirm(croppedFile)
    } catch (err) {
      console.error('Image crop failed:', err)
      window.alert('Gagal memproses foto. Silakan coba lagi.')
    } finally {
      setIsProcessing(false)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-2xl bg-zinc-950 text-zinc-100 border border-zinc-800 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-bold tracking-tight">{title}</h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Geser foto & atur zoom agar pas dengan rasio{' '}
              <span className="text-purple-400 font-semibold">{ratioLabel}</span>
            </p>
          </div>
          <span className="px-2.5 py-1 text-xs font-mono font-semibold bg-purple-600/20 text-purple-300 border border-purple-500/40">
            {ratioLabel}
          </span>
        </div>

        {/* Interactive Crop Stage */}
        <div
          ref={areaRef}
          className="relative w-full h-[360px] sm:h-[430px] bg-black overflow-hidden flex items-center justify-center"
        >
          {frameSize.width > 0 && (
            <div
              className="relative overflow-hidden bg-zinc-900 touch-none select-none cursor-grab active:cursor-grabbing"
              style={{ width: frameSize.width, height: frameSize.height }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onLostPointerCapture={handlePointerEnd}
            >
              {imageSrc && geometry ? (
                <img
                  src={imageSrc}
                  alt=""
                  draggable={false}
                  className="absolute max-w-none pointer-events-none select-none"
                  style={{
                    left: geometry.offsetX,
                    top: geometry.offsetY,
                    width: geometry.drawWidth,
                    height: geometry.drawHeight,
                  }}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-zinc-400">
                  Memuat foto...
                </div>
              )}

              {/* Crop frame grid */}
              <div className="pointer-events-none absolute inset-0 border border-white/50">
                <div className="absolute inset-y-0 left-1/3 w-px bg-white/20" />
                <div className="absolute inset-y-0 left-2/3 w-px bg-white/20" />
                <div className="absolute inset-x-0 top-1/3 h-px bg-white/20" />
                <div className="absolute inset-x-0 top-2/3 h-px bg-white/20" />
              </div>
            </div>
          )}
        </div>

        {/* Controls & Actions */}
        <div className="px-5 py-4 border-t border-zinc-800 flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <label
              htmlFor="admin-crop-zoom"
              className="text-xs font-mono uppercase tracking-wider text-zinc-400 shrink-0"
            >
              Zoom {Math.round(view.zoom * 100)}%
            </label>
            <input
              id="admin-crop-zoom"
              type="range"
              min={1}
              max={MAX_ZOOM}
              step={0.05}
              value={view.zoom}
              onChange={(e) => applyZoom(e.target.value)}
              disabled={!geometry}
              className="w-full accent-purple-500 cursor-pointer disabled:opacity-50"
            />
            <button
              type="button"
              onClick={resetView}
              disabled={!geometry}
              className="px-2.5 py-1 text-xs font-mono border border-zinc-700 hover:border-zinc-500 text-zinc-300 shrink-0 cursor-pointer disabled:opacity-50"
            >
              Reset
            </button>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isProcessing}
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-zinc-700 hover:bg-zinc-800 text-zinc-200 disabled:opacity-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={isProcessing || !geometry}
              className="px-5 py-2 text-xs font-semibold uppercase tracking-wider bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-50 cursor-pointer"
            >
              {isProcessing ? 'Memproses...' : 'Gunakan Foto Ini'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
