export const motion = {
  enter: 220, exit: 140, move: 260, settle: 120,
  disclosureOpen: 200, disclosureClose: 150,
  depart: 90, filterEnter: 160, viewEnter: 180, stagger: 16, maxStaggered: 3, maxGhosts: 8,
  out: 'cubic-bezier(0.23, 1, 0.32, 1)',
  reposition: 'cubic-bezier(0.77, 0, 0.175, 1)',
  smooth: 'cubic-bezier(0.45, 0, 0.25, 1)',
} as const
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const running = new Map<HTMLElement, Animation>()
const pending = new Map<HTMLElement, () => void>()
const ghosts = new Set<HTMLElement>()
interface GhostDescendant {
  element: HTMLElement
  clone: HTMLElement
}
interface ActiveGhost {
  layer: HTMLElement
  clone: HTMLElement
  descendants: GhostDescendant[]
}
const activeGhosts = new Map<HTMLElement, ActiveGhost>()
const STRIP_ATTRS = [
  'id', 'data-record', 'data-feature-category', 'data-board', 'data-directory',
  'data-empty', 'data-editorial-filter', 'data-editorial-filters', 'data-view-toggle',
  'data-view-toggle-label', 'data-open-index', 'data-reveal', 'data-editorial-reset',
  'data-archive-search', 'data-search-control', 'data-editorial-status', 'data-profile',
]
export const canAnimate = (requested: boolean) => requested && !reduced.matches && document.documentElement.dataset.input === 'pointer'
const modifierKeys = new Set(['Alt', 'AltGraph', 'CapsLock', 'Control', 'Fn', 'Meta', 'NumLock', 'ScrollLock', 'Shift', 'Symbol', 'SymbolLock'])
export const isModifierOnlyKey = (event: KeyboardEvent) => modifierKeys.has(event.key)
export const isVisible = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect()
  const main = element.closest('main')
  const bounds = main && matchMedia('(min-width: 64rem)').matches ? main.getBoundingClientRect() : { top: 0, bottom: innerHeight }
  return rect.width > 0 && rect.height > 0 && rect.bottom > bounds.top && rect.top < bounds.bottom
}
const visible = isVisible
function cancel(element: HTMLElement) {
  running.get(element)?.cancel()
  running.delete(element)
}
function play(
  element: HTMLElement,
  frames: Keyframe[],
  durationOrOptions: number | KeyframeAnimationOptions,
  easing?: string,
  done?: () => void,
): Animation {
  cancel(element)
  const options: KeyframeAnimationOptions = typeof durationOrOptions === 'number'
    ? { duration: durationOrOptions, easing }
    : durationOrOptions
  const animation = element.animate(frames, options)
  running.set(element, animation)
  animation.onfinish = () => {
    if (running.get(element) !== animation) return
    running.delete(element)
    done?.()
  }
  return animation
}
export function clearGhosts() {
  ghosts.forEach(layer => {
    cancel(layer)
    layer.remove()
  })
  ghosts.clear()
  activeGhosts.clear()
}
interface VisualSample {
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
function activeClipPath(element: HTMLElement): string | undefined {
  const clip = getComputedStyle(element).clipPath
  if (!clip || clip === 'none') return undefined
  const parts = parseInsetValues(clip)
  if (!parts) return clip
  return parts.some(part => parseFloat(part) > 0.5) ? clip : undefined
}
function unclippedInset(clipPath: string): string | null {
  const parts = parseInsetValues(clipPath)
  if (!parts) return null
  const zeroed = parts.map(part => (parseFloat(part) > 0 ? (part.endsWith('%') ? '0%' : '0px') : part))
  return `inset(${zeroed.join(' ')})`
}
function sampleVisual(element: HTMLElement): VisualSample {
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
function effectiveOpacity(element: HTMLElement): number {
  return Number(getComputedStyle(element).opacity) * ancestorOpacity(element)
}
function localStartOpacity(element: HTMLElement, targetEffectiveOpacity: number): number {
  const parentOpacity = ancestorOpacity(element)
  if (parentOpacity <= 0.001) return 1
  return Math.min(1, targetEffectiveOpacity / parentOpacity)
}
function cloneWithAnimatedState(element: HTMLElement): { clone: HTMLElement; descendants: GhostDescendant[] } {
  const clone = element.cloneNode(true) as HTMLElement
  const descendants: GhostDescendant[] = []
  if (!running.size) return { clone, descendants }
  const animatedDescendants = [...running.keys()]
    .filter(animated => animated !== element && element.contains(animated) && !animated.hidden && !animated.closest('[hidden]'))
    .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
  for (const animated of animatedDescendants) {
    const path: number[] = []
    let cursor: HTMLElement | null = animated
    while (cursor && cursor !== element) {
      const parent: HTMLElement | null = cursor.parentElement
      if (!parent) { path.length = 0; break }
      path.push([...parent.children].indexOf(cursor))
      cursor = parent
    }
    let target: Element | null = clone
    for (let i = path.length - 1; i >= 0 && target; i--) {
      target = target.children[path[i]!] ?? null
    }
    if (target instanceof HTMLElement) {
      const style = getComputedStyle(animated)
      target.style.opacity = style.opacity
      if (style.transform && style.transform !== 'none') target.style.transform = style.transform
      if (style.clipPath && style.clipPath !== 'none') target.style.clipPath = style.clipPath
      descendants.push({ element: animated, clone: target })
    }
  }
  return { clone, descendants }
}
function sampleActiveGhosts(): Map<HTMLElement, VisualSample> {
  const samples = new Map<HTMLElement, VisualSample>()
  if (!activeGhosts.size) return samples
  const layerOpacities = new Map<HTMLElement, number>()
  for (const [source, { layer, clone, descendants }] of activeGhosts) {
    if (!layer.isConnected || !clone.isConnected) continue
    let layerOp = layerOpacities.get(layer)
    if (layerOp === undefined) {
      layerOp = effectiveOpacity(layer)
      layerOpacities.set(layer, layerOp)
    }
    if (layerOp <= 0.001) continue
    const opacity = layerOp * Number(getComputedStyle(clone).opacity)
    const rect = clone.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0 || opacity <= 0.001) continue
    const clipPath = activeClipPath(clone)
    const sampledDescendants: Array<{ element: HTMLElement; rect: DOMRect; opacity: number; clipPath?: string }> = []
    for (const desc of descendants) {
      if (!desc.clone.isConnected) continue
      const descRect = desc.clone.getBoundingClientRect()
      if (descRect.width <= 0 || descRect.height <= 0) continue
      const descClip = activeClipPath(desc.clone)
      sampledDescendants.push({
        element: desc.element,
        rect: descRect,
        opacity: effectiveOpacity(desc.clone),
        ...(descClip ? { clipPath: descClip } : {}),
      })
    }
    const sample: VisualSample = { rect, opacity }
    if (clipPath) sample.clipPath = clipPath
    if (sampledDescendants.length) sample.descendants = sampledDescendants
    samples.set(source, sample)
  }
  return samples
}
function retarget(element: HTMLElement, prior: VisualSample, duration: number) {
  cancel(element)
  const next = element.getBoundingClientRect()
  const dx = prior.rect.left - next.left
  const dy = prior.rect.top - next.top
  const startOpacity = localStartOpacity(element, prior.opacity)
  const fromClip = prior.clipPath
  const toClip = fromClip ? unclippedInset(fromClip) : null
  const hasMove = Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5
  const hasFade = startOpacity < 0.99
  const hasClip = Boolean(fromClip && toClip)
  if (hasMove || hasFade || hasClip) {
    const fromFrame: Keyframe = { opacity: startOpacity, transform: `translate(${dx}px, ${dy}px)` }
    const toFrame: Keyframe = { opacity: 1, transform: 'translate(0, 0)' }
    if (hasClip && fromClip && toClip) {
      fromFrame.clipPath = fromClip
      toFrame.clipPath = toClip
    }
    play(element, [fromFrame, toFrame], { duration, easing: motion.smooth })
  }
  if (!prior.descendants?.length) return
  for (const desc of prior.descendants) {
    if (!desc.element.isConnected || !element.contains(desc.element) || desc.element.hidden || desc.element.closest('[hidden]') || !visible(desc.element)) continue
    retarget(desc.element, desc, duration)
  }
}
function stripGhostAttrs(el: Element) {
  for (const attr of STRIP_ATTRS) el.removeAttribute(attr)
}
function sanitizeGhost(clone: HTMLElement) {
  stripGhostAttrs(clone)
  clone.querySelectorAll('*').forEach(stripGhostAttrs)
  clone.inert = true
  clone.setAttribute('aria-hidden', 'true')
  return clone
}
function visibleBounds(host: HTMLElement) {
  const main = host.matches('main') ? host : host.querySelector<HTMLElement>('main') ?? host.closest<HTMLElement>('main')
  if (main && matchMedia('(min-width: 64rem)').matches) {
    const rect = main.getBoundingClientRect()
    const controls = host.querySelector<HTMLElement>('.editorial-controls')
    const controlsRect = controls?.getBoundingClientRect()
    const bottom = controlsRect && controlsRect.top > rect.top + 40 ? Math.min(rect.bottom, controlsRect.top) : rect.bottom
    return { top: rect.top, left: rect.left, width: rect.width, height: Math.max(0, bottom - rect.top) }
  }
  return { top: 0, left: 0, width: innerWidth, height: innerHeight }
}
interface GhostSnapshot {
  element: HTMLElement
  clone: HTMLElement
  descendants: GhostDescendant[]
  rect: DOMRect
  opacity: number
  clipPath?: string
  wrapperClass?: string
}
function spawnGhosts(host: HTMLElement, snapshots: GhostSnapshot[]) {
  if (!snapshots.length) return
  const clip = visibleBounds(host)
  if (clip.width <= 0 || clip.height <= 0) return
  const hostOpacity = effectiveOpacity(host)
  if (hostOpacity <= 0.001) return
  const layer = document.createElement('div')
  layer.dataset.motionGhostLayer = ''
  layer.inert = true
  layer.setAttribute('aria-hidden', 'true')
  Object.assign(layer.style, {
    position: 'fixed',
    top: `${clip.top}px`,
    left: `${clip.left}px`,
    width: `${clip.width}px`,
    height: `${clip.height}px`,
    overflow: 'hidden',
    pointerEvents: 'none',
    zIndex: '5',
    contain: 'layout style paint',
  })
  const wrappers = new Map<string, HTMLElement>()
  const trackedSources: HTMLElement[] = []
  for (const snap of snapshots.slice(0, motion.maxGhosts)) {
    const clone = sanitizeGhost(snap.clone)
    Object.assign(clone.style, {
      position: 'absolute',
      top: `${snap.rect.top - clip.top}px`,
      left: `${snap.rect.left - clip.left}px`,
      width: `${snap.rect.width}px`,
      height: `${snap.rect.height}px`,
      minHeight: '0',
      aspectRatio: 'auto',
      margin: '0',
      boxSizing: 'border-box',
      pointerEvents: 'none',
      transform: 'none',
      opacity: String(Math.min(1, snap.opacity / hostOpacity)),
      ...(snap.clipPath ? { clipPath: snap.clipPath } : {}),
    })
    if (snap.wrapperClass) {
      let wrapper = wrappers.get(snap.wrapperClass)
      if (!wrapper) {
        wrapper = document.createElement('div')
        wrapper.className = snap.wrapperClass
        Object.assign(wrapper.style, {
          position: 'absolute',
          inset: '0',
          display: 'block',
          padding: '0',
          margin: '0',
          border: '0',
          minHeight: '0',
          aspectRatio: 'auto',
          pointerEvents: 'none',
        })
        wrappers.set(snap.wrapperClass, wrapper)
        layer.append(wrapper)
      }
      wrapper.append(clone)
    } else {
      layer.append(clone)
    }
    activeGhosts.set(snap.element, { layer, clone, descendants: snap.descendants })
    trackedSources.push(snap.element)
  }
  host.append(layer)
  ghosts.add(layer)
  play(layer, [{ opacity: 1 }, { opacity: 0 }], { duration: motion.depart, easing: motion.smooth, fill: 'forwards' }, undefined, () => {
    layer.remove()
    ghosts.delete(layer)
    for (const source of trackedSources) {
      if (activeGhosts.get(source)?.layer === layer) activeGhosts.delete(source)
    }
  })
}
export function settleExits() {
  clearGhosts()
  const entries = [...pending.entries()]
  pending.clear()
  entries.forEach(([element, complete]) => { cancel(element); complete() })
}
export function settleMotion() {
  clearGhosts()
  const completions = [...pending.values()]
  pending.clear()
  running.forEach(animation => animation.cancel())
  running.clear()
  activeDisclosures.forEach(record => {
    const state = disclosures.get(record)
    if (state) clearDisclosureAnims(state)
  })
  activeDisclosures.clear()
  completions.forEach(complete => complete())
}
function cancelActiveDisclosures(scope?: HTMLElement) {
  for (const record of [...activeDisclosures]) {
    if (scope && !scope.contains(record)) continue
    const state = disclosures.get(record)
    if (!state) { activeDisclosures.delete(record); continue }
    const complete = pending.get(state.content)
    if (complete) {
      pending.delete(state.content)
      complete()
    } else {
      clearDisclosureAnims(state)
      state.closing = false
      state.content.inert = false
      state.content.removeAttribute('aria-hidden')
      activeDisclosures.delete(record)
    }
  }
}
function sampleWithGhost(element: HTMLElement): VisualSample & { ghost: { clone: HTMLElement; descendants: GhostDescendant[] } } {
  const base = sampleVisual(element)
  const ghost = cloneWithAnimatedState(element)
  if (ghost.descendants.length) {
    const descendants: Array<{ element: HTMLElement; rect: DOMRect; opacity: number; clipPath?: string }> = []
    for (const desc of ghost.descendants) {
      const descSample = sampleVisual(desc.element)
      if (descSample.rect.width <= 0 || descSample.rect.height <= 0) continue
      descendants.push({ element: desc.element, ...descSample })
    }
    if (descendants.length) base.descendants = descendants
  }
  return { ...base, ghost }
}
export function transitionView(options: {
  host: HTMLElement
  departing: () => Array<{ element: HTMLElement; wrapperClass?: string }>
  cancelTargets: HTMLElement[]
  requested: boolean
  mutate: () => void
  incoming: () => Array<{ elements: HTMLElement[]; delay: number; requireVisible?: boolean }>
}) {
  if (!canAnimate(options.requested)) {
    settleExits()
    cancelActiveDisclosures(options.host)
    options.cancelTargets.forEach(cancel)
    options.mutate()
    return
  }
  const ghostSamples = sampleActiveGhosts()
  const rawSnapshots: GhostSnapshot[] = []
  for (const { element, wrapperClass } of options.departing()) {
    if (rawSnapshots.length >= motion.maxGhosts) break
    if (element.hidden || !visible(element)) continue
    const opacity = effectiveOpacity(element)
    if (opacity <= 0.001) continue
    const clipPath = activeClipPath(element)
    const { clone, descendants } = cloneWithAnimatedState(element)
    rawSnapshots.push({
      element,
      clone,
      descendants,
      rect: element.getBoundingClientRect(),
      opacity,
      ...(clipPath ? { clipPath } : {}),
      wrapperClass,
    })
  }
  settleExits()
  cancelActiveDisclosures(options.host)
  options.cancelTargets.forEach(cancel)
  options.mutate()
  spawnGhosts(options.host, rawSnapshots.filter(snap => Boolean(snap.element.closest('[hidden]'))))
  for (const group of options.incoming()) {
    for (const element of group.elements) {
      if (element.hidden) continue
      if (group.requireVisible !== false && !visible(element)) continue
      const prior = ghostSamples.get(element)
      if (prior) {
        retarget(element, prior, motion.viewEnter)
      } else {
        play(
          element,
          [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: motion.viewEnter, delay: group.delay, easing: motion.smooth, fill: 'backwards' },
        )
      }
    }
  }
}
export function transitionFilter(options: {
  host: HTMLElement
  container: HTMLElement
  items: HTMLElement[]
  empty: HTMLElement | null
  requested: boolean
  mutate: () => void
}) {
  if (!canAnimate(options.requested)) {
    settleExits()
    cancelActiveDisclosures(options.host)
    options.items.forEach(cancel)
    if (options.empty) cancel(options.empty)
    options.mutate()
    return
  }
  const ghostSamples = sampleActiveGhosts()
  const beforeContainerClass = options.container.className
  const before = new Map<HTMLElement, VisualSample & { ghost: { clone: HTMLElement; descendants: GhostDescendant[] } }>()
  for (const item of options.items) {
    if (!item.hidden && visible(item)) {
      before.set(item, sampleWithGhost(item))
    }
  }
  const beforeEmpty = options.empty && !options.empty.hidden && visible(options.empty)
    ? sampleWithGhost(options.empty)
    : null
  settleExits()
  cancelActiveDisclosures(options.host)
  options.items.forEach(cancel)
  if (options.empty) cancel(options.empty)
  options.mutate()

  const departing: GhostSnapshot[] = []
  for (const [item, snap] of before) {
    if (item.hidden && snap.opacity > 0.001) {
      departing.push({
        element: item,
        clone: snap.ghost.clone,
        descendants: snap.ghost.descendants,
        rect: snap.rect,
        opacity: snap.opacity,
        ...(snap.clipPath ? { clipPath: snap.clipPath } : {}),
        wrapperClass: beforeContainerClass,
      })
    }
  }
  if (beforeEmpty && options.empty?.hidden && beforeEmpty.opacity > 0.001) {
    departing.push({
      element: options.empty,
      clone: beforeEmpty.ghost.clone,
      descendants: beforeEmpty.ghost.descendants,
      rect: beforeEmpty.rect,
      opacity: beforeEmpty.opacity,
      ...(beforeEmpty.clipPath ? { clipPath: beforeEmpty.clipPath } : {}),
    })
  }
  spawnGhosts(options.host, departing)

  const incoming: HTMLElement[] = []
  for (const item of options.items) {
    if (item.hidden || !visible(item)) continue
    const prior = before.get(item) ?? ghostSamples.get(item)
    if (prior) {
      retarget(item, prior, motion.filterEnter)
    } else if (incoming.length < motion.maxGhosts) {
      incoming.push(item)
    }
  }
  incoming.forEach((item, index) => {
    const step = Math.min(index, motion.maxStaggered - 1)
    play(
      item,
      [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: motion.filterEnter, delay: motion.stagger + step * motion.stagger, easing: motion.smooth, fill: 'backwards' },
    )
  })
  if (options.empty && !options.empty.hidden && visible(options.empty)) {
    const priorEmpty = beforeEmpty ?? ghostSamples.get(options.empty)
    if (priorEmpty) {
      retarget(options.empty, priorEmpty, motion.filterEnter)
    } else {
      play(
        options.empty,
        [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: motion.filterEnter, delay: motion.stagger, easing: motion.smooth, fill: 'backwards' },
      )
    }
  }
}
export function enter(element: HTMLElement, requested: boolean) {
  if (!canAnimate(requested) || !visible(element)) return
  const active = running.has(element)
  const style = getComputedStyle(element)
  const from = active ? { opacity: style.opacity, transform: style.transform } : { opacity: 0, transform: 'translateY(6px)' }
  play(element, [from, { opacity: 1, transform: 'translateY(0)' }], motion.enter, motion.out)
}
export function reflow(elements: HTMLElement[], requested: boolean, mutate: () => void, duration: number = motion.move) {
  if (!canAnimate(requested)) {
    elements.forEach(cancel)
    mutate()
    return
  }
  const before = new Map(elements.filter(visible).map(element => [element, { rect: element.getBoundingClientRect(), opacity: getComputedStyle(element).opacity }]))
  elements.forEach(cancel)
  mutate()
  elements.filter(visible).forEach(element => {
    const old = before.get(element)
    if (!old) { enter(element, true); return }
    const next = element.getBoundingClientRect()
    const x = old.rect.left - next.left
    const y = old.rect.top - next.top
    if (x || y || Number(old.opacity) < 1) play(element, [
      { transform: `translate(${x}px, ${y}px)`, opacity: old.opacity },
      { transform: 'translate(0, 0)', opacity: 1 },
    ], duration, motion.reposition)
  })
}
export function cancelExit(element: HTMLElement) {
  pending.delete(element)
  element.inert = false
  element.removeAttribute('aria-hidden')
  // Preserve the visible frame until enter/reflow samples it.
}
export function exit(element: HTMLElement, requested: boolean, complete: (animateLayout: boolean) => void) {
  cancelExit(element)
  const finish = (animateLayout: boolean) => {
    pending.delete(element)
    element.inert = false
    element.removeAttribute('aria-hidden')
    complete(animateLayout)
  }
  if (!canAnimate(requested) || !visible(element)) { cancel(element); finish(false); return }
  const style = getComputedStyle(element)
  element.inert = true
  element.setAttribute('aria-hidden', 'true')
  pending.set(element, () => finish(false))
  play(element, [{ opacity: style.opacity, transform: style.transform }, { opacity: 0, transform: 'translateY(6px)' }], motion.exit, motion.out, () => finish(true))
}

interface DisclosureState {
  summary: HTMLElement
  content: HTMLElement
  desired: boolean
  closing: boolean
  contentAnim: Animation | null
  siblingAnims: Map<HTMLElement, Animation>
}
const disclosures = new WeakMap<HTMLDetailsElement, DisclosureState>()
const activeDisclosures = new Set<HTMLDetailsElement>()

function clearDisclosureSiblings(state: DisclosureState) {
  for (const [el, anim] of state.siblingAnims) {
    if (running.get(el) === anim) running.delete(el)
    anim.cancel()
  }
  state.siblingAnims.clear()
}

function clearDisclosureAnims(state: DisclosureState) {
  clearDisclosureSiblings(state)
  if (state.contentAnim) {
    if (running.get(state.content) === state.contentAnim) running.delete(state.content)
    state.contentAnim.cancel()
    state.contentAnim = null
  }
  cancel(state.content)
}

function disclosureBounds(element: HTMLElement) {
  const main = element.closest('main')
  return main && matchMedia('(min-width: 64rem)').matches
    ? main.getBoundingClientRect()
    : { top: 0, bottom: innerHeight }
}

function followingSiblings(record: HTMLDetailsElement): HTMLElement[] {
  const parent = record.parentElement
  if (!parent) return []
  const result: HTMLElement[] = []
  let seen = false
  for (const child of parent.children) {
    if (child === record) { seen = true; continue }
    if (seen && child instanceof HTMLElement && !child.hidden) result.push(child)
  }
  return result
}

function measureClosedHeight(record: HTMLDetailsElement, summary: HTMLElement): number {
  const rs = getComputedStyle(record)
  const ss = getComputedStyle(summary)
  return (
    summary.getBoundingClientRect().height +
    parseFloat(ss.marginTop) +
    parseFloat(ss.marginBottom) +
    parseFloat(rs.paddingTop) +
    parseFloat(rs.paddingBottom) +
    parseFloat(rs.borderTopWidth) +
    parseFloat(rs.borderBottomWidth)
  )
}

function parseInsetBottom(clipPath: string, height: number, fallback: number): number {
  const inner = clipPath.match(/^inset\(([^)]+)\)/)?.[1]
  if (!inner) return fallback
  const parts = inner.trim().split(/\s+/)
  const raw = parts.length === 1 ? parts[0] : parts.length === 2 ? parts[0] : parts[2]
  if (!raw) return fallback
  const value = parseFloat(raw)
  if (Number.isNaN(value)) return fallback
  return raw.endsWith('%') ? (value / 100) * height : value
}

function anchorSummary(summary: HTMLElement, beforeTop: number) {
  const drift = summary.getBoundingClientRect().top - beforeTop
  if (Math.abs(drift) < 0.5) return
  const main = summary.closest<HTMLElement>('main')
  if (main && matchMedia('(min-width: 64rem)').matches) {
    main.scrollTop += drift
  } else {
    window.scrollBy(0, drift)
  }
}

function animateDisclosureSiblings(
  state: DisclosureState,
  siblings: HTMLElement[],
  beforeSamples: Map<HTMLElement, VisualSample>,
  intersects: (top: number, bottom: number) => boolean,
  duration: number,
  toY: number,
  fillForwards: boolean,
) {
  for (const el of siblings) {
    const before = beforeSamples.get(el)
    if (!before) continue
    const afterRect = el.getBoundingClientRect()
    const fromX = before.rect.left - afterRect.left
    const fromY = before.rect.top - afterRect.top
    const fromOpacity = localStartOpacity(el, before.opacity)
    const fromClip = before.clipPath
    const toClip = fromClip ? unclippedInset(fromClip) : null
    const hasMove = Math.abs(fromX) >= 0.5 || Math.abs(toY - fromY) >= 0.5
    const hasFade = fromOpacity < 0.99
    const hasClip = Boolean(fromClip && toClip)
    if (!hasMove && !hasFade && !hasClip) continue
    if (!intersects(before.rect.top, before.rect.bottom) && !intersects(afterRect.top + toY, afterRect.bottom + toY)) continue
    const fromFrame: Keyframe = { transform: `translate(${fromX}px, ${fromY}px)` }
    const toFrame: Keyframe = { transform: `translate(0px, ${toY}px)` }
    if (hasFade) {
      fromFrame.opacity = fromOpacity
      toFrame.opacity = 1
    }
    if (hasClip && fromClip && toClip) {
      fromFrame.clipPath = fromClip
      toFrame.clipPath = toClip
    }
    const anim = play(
      el,
      [fromFrame, toFrame],
      fillForwards ? { duration, easing: motion.out, fill: 'forwards' } : { duration, easing: motion.out },
      undefined,
      fillForwards ? undefined : () => { state.siblingAnims.delete(el) },
    )
    state.siblingAnims.set(el, anim)
  }
}

export function setDisclosure(record: HTMLDetailsElement, open: boolean, requested = false) {
  const state = disclosures.get(record)
  if (!state) { record.open = open; return }
  const { summary, content } = state
  state.desired = open
  summary.setAttribute('aria-expanded', String(open))

  if (!open && content.contains(document.activeElement)) {
    summary.focus({ preventScroll: true })
  }

  if (!canAnimate(requested)) {
    pending.delete(content)
    state.closing = false
    clearDisclosureAnims(state)
    content.inert = false
    content.removeAttribute('aria-hidden')
    activeDisclosures.delete(record)
    record.open = open
    return
  }

  for (const other of [...activeDisclosures]) {
    if (other !== record && other.parentElement === record.parentElement) {
      const otherState = disclosures.get(other)
      if (otherState?.closing) {
        const complete = pending.get(otherState.content)
        pending.delete(otherState.content)
        complete?.()
      }
    }
  }

  const siblings = followingSiblings(record)
  const bounds = disclosureBounds(record)
  const intersects = (top: number, bottom: number) => bottom > bounds.top && top < bounds.bottom
  const summaryTopBefore = summary.getBoundingClientRect().top

  if (open) {
    const wasOpen = record.open
    const reversing = wasOpen && (state.closing || running.has(content) || Boolean(state.contentAnim))
    pending.delete(content)
    state.closing = false
    content.inert = false
    content.removeAttribute('aria-hidden')

    if (!wasOpen) {
      const beforeSiblings = new Map<HTMLElement, VisualSample>()
      for (const el of siblings) beforeSiblings.set(el, sampleVisual(el))
      clearDisclosureAnims(state)
      for (const el of siblings) cancel(el)
      record.open = true
      anchorSummary(summary, summaryTopBefore)

      const contentHeight = content.getBoundingClientRect().height
      if (contentHeight <= 0) { activeDisclosures.delete(record); return }

      const duration = motion.disclosureOpen
      activeDisclosures.add(record)

      animateDisclosureSiblings(state, siblings, beforeSiblings, intersects, duration, 0, false)

      state.contentAnim = play(
        content,
        [
          { clipPath: `inset(0px -8px ${contentHeight}px -8px)`, opacity: 0, transform: 'translateY(-4px)' },
          { clipPath: 'inset(0px -8px 0px -8px)', opacity: 1, transform: 'translateY(0px)' },
        ],
        { duration, easing: motion.out },
        undefined,
        () => {
          state.contentAnim = null
          clearDisclosureSiblings(state)
          activeDisclosures.delete(record)
        },
      )
      return
    }

    if (!reversing) return

    const contentHeight = content.getBoundingClientRect().height
    const cs = getComputedStyle(content)
    const curClipBottom = parseInsetBottom(cs.clipPath, contentHeight, contentHeight)
    const fromClip = `inset(0px -8px ${curClipBottom}px -8px)`
    const fromOpacity = Number(cs.opacity)
    const fromTransform = cs.transform && cs.transform !== 'none' ? cs.transform : 'translateY(0px)'

    const beforeSiblings = new Map<HTMLElement, VisualSample>()
    for (const el of siblings) beforeSiblings.set(el, sampleVisual(el))

    clearDisclosureAnims(state)
    for (const el of siblings) cancel(el)

    const remaining = contentHeight > 0 ? Math.max(0.4, Math.min(1, curClipBottom / contentHeight)) : 1
    const duration = Math.max(90, Math.round(motion.disclosureOpen * remaining))
    activeDisclosures.add(record)

    animateDisclosureSiblings(state, siblings, beforeSiblings, intersects, duration, 0, false)

    state.contentAnim = play(
      content,
      [
        { clipPath: fromClip, opacity: fromOpacity, transform: fromTransform },
        { clipPath: 'inset(0px -8px 0px -8px)', opacity: 1, transform: 'translateY(0px)' },
      ],
      { duration, easing: motion.out },
      undefined,
      () => {
        state.contentAnim = null
        clearDisclosureSiblings(state)
        activeDisclosures.delete(record)
      },
    )
    return
  }

  if (!record.open) {
    pending.delete(content)
    state.closing = false
    clearDisclosureAnims(state)
    content.inert = false
    content.removeAttribute('aria-hidden')
    activeDisclosures.delete(record)
    return
  }

  const contentHeight = content.getBoundingClientRect().height
  const closedHeight = measureClosedHeight(record, summary)
  const deltaH = Math.max(0, record.getBoundingClientRect().height - closedHeight)

  if (contentHeight <= 0 || (!visible(record) && !visible(content))) {
    pending.delete(content)
    state.closing = false
    clearDisclosureAnims(state)
    content.inert = false
    content.removeAttribute('aria-hidden')
    activeDisclosures.delete(record)
    record.open = false
    anchorSummary(summary, summaryTopBefore)
    return
  }

  const cs = getComputedStyle(content)
  const isAnimating = running.has(content) || Boolean(state.contentAnim)
  const curClipBottom = isAnimating ? parseInsetBottom(cs.clipPath, contentHeight, 0) : 0
  const fromClip = `inset(0px -8px ${curClipBottom}px -8px)`
  const fromOpacity = isAnimating ? Number(cs.opacity) : 1
  const fromTransform = isAnimating && cs.transform && cs.transform !== 'none' ? cs.transform : 'translateY(0px)'

  const beforeSiblings = new Map<HTMLElement, VisualSample>()
  for (const el of siblings) beforeSiblings.set(el, sampleVisual(el))

  clearDisclosureAnims(state)
  for (const el of siblings) cancel(el)

  const remaining = contentHeight > 0 ? Math.max(0.4, Math.min(1, 1 - curClipBottom / contentHeight)) : 1
  const duration = Math.max(80, Math.round(motion.disclosureClose * remaining))

  state.closing = true
  content.inert = true
  content.setAttribute('aria-hidden', 'true')
  activeDisclosures.add(record)

  const finishClose = () => {
    pending.delete(content)
    state.closing = false
    clearDisclosureAnims(state)
    content.inert = false
    content.removeAttribute('aria-hidden')
    activeDisclosures.delete(record)
    if (!state.desired) {
      const topNow = summary.getBoundingClientRect().top
      record.open = false
      anchorSummary(summary, topNow)
    }
  }
  pending.set(content, finishClose)

  animateDisclosureSiblings(state, siblings, beforeSiblings, intersects, duration, -deltaH, true)

  state.contentAnim = play(
    content,
    [
      { clipPath: fromClip, opacity: fromOpacity, transform: fromTransform },
      { clipPath: `inset(0px -8px ${contentHeight}px -8px)`, opacity: 0, transform: 'translateY(-4px)' },
    ],
    { duration, easing: motion.out, fill: 'forwards' },
    undefined,
    finishClose,
  )
}
document.querySelectorAll<HTMLDetailsElement>('details').forEach(record => {
  const summary = record.querySelector('summary')
  const content = [...record.children].find((child): child is HTMLElement => child instanceof HTMLElement && child !== summary)
  if (!summary || !content) return
  const state: DisclosureState = { summary, content, desired: record.open, closing: false, contentAnim: null, siblingAnims: new Map() }
  disclosures.set(record, state)
  summary.setAttribute('aria-expanded', String(record.open))
  summary.addEventListener('click', event => {
    if ((event.target as Element).closest('a, button')) return
    event.preventDefault()
    const open = state.closing ? true : !record.open
    setDisclosure(record, open, event.detail > 0)
  })
})
document.addEventListener('keydown', event => {
  if (isModifierOnlyKey(event)) return
  document.documentElement.dataset.input = 'keyboard'
  settleMotion()
}, { capture: true })
document.addEventListener('pointerdown', () => { document.documentElement.dataset.input = 'pointer' }, { capture: true })
document.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse') document.documentElement.dataset.input = 'pointer'
}, { passive: true })
reduced.addEventListener('change', () => { if (reduced.matches) settleMotion() })
addEventListener('pagehide', settleMotion)
window.addEventListener('pageshow', event => {
  if (event.persisted) { settleMotion(); delete document.documentElement.dataset.input }
})

export function isNativeLinkAction(event: MouseEvent, target: HTMLElement) {
  return target instanceof HTMLAnchorElement && (
    event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
    target.hasAttribute('download') || Boolean(target.target && target.target !== '_self')
  )
}
