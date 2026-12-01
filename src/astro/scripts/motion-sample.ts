export interface VisualSample {
  rect: DOMRect
  opacity: number
  clipPath?: string
  descendants?: Array<{ element: HTMLElement; rect: DOMRect; opacity: number; clipPath?: string }>
}

function parseInsetValues(clipPath: string): [string, string, string, string] | null {
  const inner = clipPath.match(/^inset\(([^)]+)\)/)?.[1]
  if (!inner) return null
  const box = inner.split(/\bround\b/i)[0]?.trim()
  if (!box) return null
  const parts = box.split(/\s+/)
  if (parts.length === 1) return [parts[0]!, parts[0]!, parts[0]!, parts[0]!]
  if (parts.length === 2) return [parts[0]!, parts[1]!, parts[0]!, parts[1]!]
  if (parts.length === 3) return [parts[0]!, parts[1]!, parts[2]!, parts[1]!]
  if (parts.length === 4) return [parts[0]!, parts[1]!, parts[2]!, parts[3]!]
  return null
}

export function activeClipPath(element: HTMLElement): string | undefined {
  const clip = getComputedStyle(element).clipPath
  if (!clip || clip === 'none') return undefined
  const parts = parseInsetValues(clip)
  if (!parts) return clip
  return parts.some(part => parseFloat(part) > 0.5) ? clip : undefined
}

export function unclippedInset(clipPath: string): string | null {
  const parts = parseInsetValues(clipPath)
  if (!parts) return null
  const zeroed = parts.map(part => (parseFloat(part) > 0 ? (part.endsWith('%') ? '0%' : '0px') : part))
  return `inset(${zeroed.join(' ')})`
}

export function sampleVisual(element: HTMLElement): VisualSample {
  const clipPath = activeClipPath(element)
  return clipPath
    ? { rect: element.getBoundingClientRect(), opacity: effectiveOpacity(element), clipPath }
    : { rect: element.getBoundingClientRect(), opacity: effectiveOpacity(element) }
}

function ancestorOpacity(element: HTMLElement): number {
  let opacity = 1
  let current = element.parentElement
  while (current) {
    opacity *= Number(getComputedStyle(current).opacity)
    if (opacity <= 0.001) return 0
    current = current.parentElement
  }
  return opacity
}

export function effectiveOpacity(element: HTMLElement): number {
  return Number(getComputedStyle(element).opacity) * ancestorOpacity(element)
}

export function localStartOpacity(element: HTMLElement, targetEffectiveOpacity: number): number {
  const parentOpacity = ancestorOpacity(element)
  if (parentOpacity <= 0.001) return 1
  return Math.min(1, targetEffectiveOpacity / parentOpacity)
}

export function parseInsetBottom(clipPath: string, height: number, fallback: number): number {
  const inner = clipPath.match(/^inset\(([^)]+)\)/)?.[1]
  if (!inner) return fallback
  const parts = inner.trim().split(/\s+/)
  const raw = parts.length === 1 ? parts[0] : parts.length === 2 ? parts[0] : parts[2]
  if (!raw) return fallback
  const value = parseFloat(raw)
  if (Number.isNaN(value)) return fallback
  return raw.endsWith('%') ? (value / 100) * height : value
}
