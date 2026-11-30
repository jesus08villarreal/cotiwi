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

export function placeCombobox(
  anchor: Rect,
  view: ViewBox,
  options?: { gap?: number; minH?: number; maxH?: number; pad?: number }
): { top: number; left: number; width: number; maxHeight: number } {
  const gap = options?.gap ?? 6
  const minH = options?.minH ?? 96
  const maxH = options?.maxH ?? 256
  const pad = options?.pad ?? 8
  const spaceBelow = view.top + view.height - anchor.bottom - gap - pad
  const spaceAbove = anchor.top - view.top - gap - pad
  const placeBelow = spaceBelow >= minH || spaceBelow >= spaceAbove
  const maxHeight = Math.max(minH, Math.min(maxH, placeBelow ? spaceBelow : spaceAbove))
  const width = Math.min(anchor.width, view.width - pad * 2)
  const left = Math.min(
    Math.max(view.left + pad, anchor.left),
    view.left + view.width - width - pad
  )
  const top = placeBelow ? anchor.bottom + gap : anchor.top - gap - maxHeight
  return { top, left, width, maxHeight }
}
