const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// Single source of truth for preview placement and exported pixels.
export function computeCropGeometry({
  stageWidth,
  stageHeight,
  imageWidth,
  imageHeight,
  zoom = 1,
  pan = { x: 0, y: 0 },
}) {
  if (!stageWidth || !stageHeight || !imageWidth || !imageHeight) return null

  const safeZoom = Math.max(1, zoom)
  const coverScale = Math.max(stageWidth / imageWidth, stageHeight / imageHeight)
  const scale = coverScale * safeZoom
  const drawWidth = imageWidth * scale
  const drawHeight = imageHeight * scale
  const maxPanX = Math.max(0, (drawWidth - stageWidth) / 2)
  const maxPanY = Math.max(0, (drawHeight - stageHeight) / 2)
  const panX = clamp(pan.x, -maxPanX, maxPanX)
  const panY = clamp(pan.y, -maxPanY, maxPanY)

  return {
    stageWidth,
    stageHeight,
    scale,
    drawWidth,
    drawHeight,
    offsetX: (stageWidth - drawWidth) / 2 + panX,
    offsetY: (stageHeight - drawHeight) / 2 + panY,
    panX,
    panY,
    maxPanX,
    maxPanY,
  }
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image))
    image.addEventListener('error', () => reject(new Error('Gagal memuat gambar')))
    image.src = src
  })

// Exports the exact region currently visible inside the crop stage.
export async function exportCroppedImageFile({
  imageSrc,
  geometry,
  fileName = 'upload.jpg',
  sourceType = 'image/jpeg',
  maxDimension = 2000,
  quality = 0.92,
}) {
  if (!geometry) throw new Error('Area crop belum siap')

  const image = await loadImage(imageSrc)
  const sourceX = Math.max(0, -geometry.offsetX / geometry.scale)
  const sourceY = Math.max(0, -geometry.offsetY / geometry.scale)
  const sourceWidth = Math.min(
    image.naturalWidth - sourceX,
    geometry.stageWidth / geometry.scale
  )
  const sourceHeight = Math.min(
    image.naturalHeight - sourceY,
    geometry.stageHeight / geometry.scale
  )

  if (sourceWidth <= 0 || sourceHeight <= 0) {
    throw new Error('Area crop tidak valid')
  }

  const outputScale = Math.min(1, maxDimension / Math.max(sourceWidth, sourceHeight))
  const outputWidth = Math.max(1, Math.round(sourceWidth * outputScale))
  const outputHeight = Math.max(1, Math.round(sourceHeight * outputScale))

  const canvas = document.createElement('canvas')
  canvas.width = outputWidth
  canvas.height = outputHeight

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context tidak tersedia')

  const isPng = /^image\/png$/i.test(sourceType)
  const mimeType = isPng ? 'image/png' : 'image/jpeg'

  // Keep PNG transparency; JPEG needs an opaque background.
  if (!isPng) {
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, outputWidth, outputHeight)
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    outputWidth,
    outputHeight
  )

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Gagal membuat file crop'))),
      mimeType,
      quality
    )
  })

  const baseName = (fileName || 'upload').replace(/\.[^/.]+$/, '')
  const ext = isPng ? 'png' : 'jpg'
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return new File([blob], `${baseName}-cropped-${unique}.${ext}`, {
    type: mimeType,
    lastModified: Date.now(),
  })
}
