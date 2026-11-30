export function keyboardInset(innerHeight: number, viewHeight: number, viewOffsetTop: number): number {
  return Math.max(0, Math.round(innerHeight - viewHeight - viewOffsetTop))
}
