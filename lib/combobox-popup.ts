export type Rect = {
  top: number
  left: number
  bottom: number
  width: number
}

export type ViewBox = {
  top: number
  left: number
  height: number
  width: number
}

export function keyboardInset(innerHeight: number, viewHeight: number, viewOffsetTop: number): number {
  return Math.max(0, Math.round(innerHeight - viewHeight - viewOffsetTop))
}

export function visibleView(
  vv: { offsetTop: number; offsetLeft: number; height: number; width: number } | null | undefined,
  innerHeight: number,
  innerWidth: number
): ViewBox {
  if (!vv) return { top: 0, left: 0, height: innerHeight, width: innerWidth }
  return { top: vv.offsetTop, left: vv.offsetLeft, height: vv.height, width: vv.width }
}

/** position:fixed vs getBoundingClientRect on iOS when the visual viewport is offset. */
export function toFixedCss(
  box: { top: number; left: number },
  origin: { x: number; y: number }
): { top: number; left: number } {
  return { top: box.top - origin.y, left: box.left - origin.x }
}

export function scrollDeltaToReveal(
  field: { top: number; bottom: number },
  vis: { top: number; bottom: number },
  extraBelow = 0,
  header = 56
): number {
  const wantTop = vis.top + header + 8
  const wantBottom = vis.bottom - 8
  const bottom = field.bottom + extraBelow
  if (field.top < wantTop) return field.top - wantTop
  if (bottom > wantBottom) {
    const dy = bottom - wantBottom
    return Math.min(dy, Math.max(0, field.top - wantTop))
  }
  return 0
}

export function placeCombobox(
  anchor: Rect,
  view: ViewBox,
  options?: { gap?: number; minH?: number; maxH?: number; pad?: number }
): { top: number; left: number; width: number; maxHeight: number } {
  const gap = options?.gap ?? 6
  const minH = options?.minH ?? 96
  const maxH = options?.maxH ?? 256
  const pad = options?.pad ?? 8
  const visTop = view.top + pad
  const visBottom = view.top + view.height - pad
  const visLeft = view.left + pad
  const visRight = view.left + view.width - pad
  const spaceBelow = visBottom - (anchor.bottom + gap)
  const spaceAbove = anchor.top - gap - visTop
  const placeBelow = spaceBelow >= minH || spaceBelow >= spaceAbove
  const width = Math.min(anchor.width, Math.max(0, visRight - visLeft))
  const left = Math.min(Math.max(visLeft, anchor.left), visRight - width)

  if (placeBelow) {
    const maxHeight = Math.max(48, Math.min(maxH, Math.max(spaceBelow, 48)))
    return { top: anchor.bottom + gap, left, width, maxHeight }
  }
  const maxHeight = Math.max(48, Math.min(maxH, Math.max(spaceAbove, 48)))
  return { top: anchor.top - gap - maxHeight, left, width, maxHeight }
}

export function revealField(el: HTMLElement, extraBelow = 0) {
  const vv = window.visualViewport
  const view = visibleView(vv, window.innerHeight, window.innerWidth)
  const r = el.getBoundingClientRect()
  const dy = scrollDeltaToReveal(
    { top: r.top, bottom: r.bottom },
    { top: view.top, bottom: view.top + view.height },
    extraBelow
  )
  if (Math.abs(dy) < 2) return
  const scroller = document.scrollingElement
  if (scroller) scroller.scrollTop += dy
  else window.scrollBy(0, dy)
}

export function readFixedOrigin(): { x: number; y: number } {
  const vv = window.visualViewport
  if (!vv || (vv.offsetTop === 0 && vv.offsetLeft === 0)) return { x: 0, y: 0 }
  const probe = document.createElement("div")
  probe.setAttribute("data-fixed-origin", "")
  probe.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none"
  document.body.appendChild(probe)
  const rect = probe.getBoundingClientRect()
  probe.remove()
  return { x: rect.left, y: rect.top }
}
