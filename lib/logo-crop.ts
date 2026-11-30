export const LOGO_EXPORT_SIZE = 512
export const LOGO_MIME = "image/png"

export function coverScale(imgW: number, imgH: number, viewport: number): number {
  const shortest = Math.min(imgW, imgH)
  if (shortest <= 0 || viewport <= 0) return 1
  return viewport / shortest
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function clampPan(
  imgW: number,
  imgH: number,
  viewport: number,
  zoom: number,
  offsetX: number,
  offsetY: number
): { x: number; y: number } {
  const scale = coverScale(imgW, imgH, viewport) * Math.max(1, zoom)
  const dw = imgW * scale
  const dh = imgH * scale
  const maxX = Math.max(0, (dw - viewport) / 2)
  const maxY = Math.max(0, (dh - viewport) / 2)
  return {
    x: clamp(offsetX, -maxX, maxX),
    y: clamp(offsetY, -maxY, maxY),
  }
}

export function cropSourceRect(
  imgW: number,
  imgH: number,
  viewport: number,
  zoom: number,
  offsetX: number,
  offsetY: number
): { sx: number; sy: number; sw: number; sh: number } {
  const pan = clampPan(imgW, imgH, viewport, zoom, offsetX, offsetY)
  const scale = coverScale(imgW, imgH, viewport) * Math.max(1, zoom)
  const dw = imgW * scale
  const dh = imgH * scale
  const left = (viewport - dw) / 2 + pan.x
  const top = (viewport - dh) / 2 + pan.y
  const sw = Math.min(imgW, viewport / scale)
  const sh = Math.min(imgH, viewport / scale)
  const sx = clamp(-left / scale, 0, Math.max(0, imgW - sw))
  const sy = clamp(-top / scale, 0, Math.max(0, imgH - sh))
  return {
    sx: Math.round(sx),
    sy: Math.round(sy),
    sw: Math.round(sw),
    sh: Math.round(sh),
  }
}

export function imageLayout(
  imgW: number,
  imgH: number,
  viewport: number,
  zoom: number,
  offsetX: number,
  offsetY: number
): { left: number; top: number; width: number; height: number } {
  const pan = clampPan(imgW, imgH, viewport, zoom, offsetX, offsetY)
  const scale = coverScale(imgW, imgH, viewport) * Math.max(1, zoom)
  const width = imgW * scale
  const height = imgH * scale
  return {
    left: (viewport - width) / 2 + pan.x,
    top: (viewport - height) / 2 + pan.y,
    width,
    height,
  }
}
