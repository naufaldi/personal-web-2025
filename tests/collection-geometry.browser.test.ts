import { afterAll, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'

const origin = process.env.MOTION_TEST_ORIGIN ?? 'http://127.0.0.1:4341'
const browserCommand = () => {
  const command = Bun.which('agent-browser') ?? 'agent-browser'
  if (process.platform === 'win32' && command.endsWith('.cmd')) {
    const binary = join(dirname(command), 'node_modules', 'agent-browser', 'bin', 'agent-browser-win32-x64.exe')
    if (existsSync(binary)) return binary
  }
  return command
}
function browser(...args: string[]) {
  const result = Bun.spawnSync([browserCommand(), '--session', 'faldi-collection-geometry', ...args], { stdout: 'pipe', stderr: 'pipe' })
  if (result.exitCode) throw new Error(new TextDecoder().decode(result.stderr))
  return new TextDecoder().decode(result.stdout)
}
function evaluate<T>(script: string): T {
  return (JSON.parse(browser('eval', script, '--json')) as { data: { result: T } }).data.result
}
afterAll(() => {
  Bun.spawnSync([browserCommand(), '--session', 'faldi-collection-geometry', 'close'], { stdout: 'pipe', stderr: 'pipe' })
})
type Geometry = {
  navBottom: number
  boardTop: number
  boardBottom: number
  titleTop: number
  boardMinusNav: number
  titleMinusNav: number
  mainHorizontalOverflow: number
  mainVerticalOverflow: number
  documentHorizontalOverflow: number
  search: null | { top: number; height: number; width: number; id: string }
  searchControl: null | { top: number; width: number; tagName: string }
  searchLabel: null | { visible: boolean; htmlFor: string }
}
const geometryScript = `(async () => {
  await document.fonts.ready;
  const rect = selector => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const box = el.getBoundingClientRect();
    return { top: box.top, bottom: box.bottom, height: box.height, width: box.width };
  };
  const nav = rect('.collection-header nav');
  const board = rect('[data-board]');
  const title = rect('.archive-title, .editorial-title');
  const input = document.querySelector('[data-archive-search]');
  const control = document.querySelector('[data-search-control]');
  const label = control?.querySelector('label');
  const inputBox = input?.getBoundingClientRect();
  const controlBox = control?.getBoundingClientRect();
  const labelBox = label?.getBoundingClientRect();
  const main = document.querySelector('main');
  return {
    navBottom: nav.bottom,
    boardTop: board.top,
    boardBottom: board.bottom,
    titleTop: title.top,
    boardMinusNav: board.top - nav.bottom,
    titleMinusNav: title.top - nav.bottom,
    mainHorizontalOverflow: main.scrollWidth - main.clientWidth,
    mainVerticalOverflow: main.scrollHeight - main.clientHeight,
    documentHorizontalOverflow: document.documentElement.scrollWidth - innerWidth,
    search: inputBox ? { top: inputBox.top, height: inputBox.height, width: inputBox.width, id: input.id } : null,
    searchControl: controlBox ? { top: controlBox.top, width: controlBox.width, tagName: control.tagName } : null,
    searchLabel: label && labelBox ? { visible: labelBox.width > 0 && labelBox.height > 0, htmlFor: label.htmlFor } : null,
  };
})()`
function open(path: string) {
  browser('open', origin + path)
  browser('wait', '250')
}
function geometry(): Geometry {
  return evaluate<Geometry>(geometryScript)
}

for (const [width, height] of [[1440, 900], [1024, 768]]) {
  test(`archive titles align with the shared board top at ${width}x${height}`, () => {
    browser('set', 'viewport', String(width), String(height))
    const measurements: Record<string, Geometry> = {}
    for (const path of ['/speaker', '/blogs', '/projects']) {
      open(path)
      measurements[path] = geometry()
    }
    const reference = measurements['/speaker']
    for (const path of ['/blogs', '/projects']) {
      const result = measurements[path]
      expect(Math.abs(result.boardMinusNav - reference.boardMinusNav)).toBeLessThanOrEqual(1)
      expect(Math.abs(result.titleMinusNav - reference.titleMinusNav)).toBeLessThanOrEqual(1)
      expect(result.mainHorizontalOverflow).toBeLessThanOrEqual(1)
      expect(result.documentHorizontalOverflow).toBeLessThanOrEqual(1)
      expect(result.mainVerticalOverflow).toBeLessThanOrEqual(1)
      expect(result.search?.height).toBeGreaterThanOrEqual(44)
      expect(result.searchControl?.width).toBeLessThan(500)
      expect(result.search?.top).toBeGreaterThanOrEqual(result.boardBottom - 1)
      expect(result.searchControl?.tagName).toBe('SEARCH')
      expect(result.searchLabel?.visible).toBe(true)
      expect(result.searchLabel?.htmlFor).toBe(result.search?.id)
    }
  }, 120000)
}

test('search input and index toggle preserve focus through archive view changes', () => {
  browser('set', 'viewport', '1440', '900')
  open('/projects')
  const initial = geometry()
  browser('focus', '[data-archive-search]')
  browser('fill', '[data-archive-search]', 'ts-hooks-kit')
  browser('wait', '150')
  const searched = evaluate<Record<string, unknown>>(`(()=>({
    activeSearch: document.activeElement.matches('[data-archive-search]'),
    indexVisible: !document.querySelector('[data-directory]').hidden,
    boardHidden: document.querySelector('[data-board]').hidden,
    query: document.querySelector('[data-archive-search]').value,
  }))()`)
  expect(searched).toEqual({ activeSearch: true, indexVisible: true, boardHidden: true, query: 'ts-hooks-kit' })
  browser('click', '[data-view-toggle]')
  browser('wait', '150')
  const collection = evaluate<Record<string, unknown>>(`(()=>({
    activeMain: document.activeElement === document.querySelector('main'),
    boardVisible: !document.querySelector('[data-board]').hidden,
    indexHidden: document.querySelector('[data-directory]').hidden,
  }))()`)
  expect(collection).toEqual({ activeMain: true, boardVisible: true, indexHidden: true })
  const restored = geometry()
  expect(Math.abs(restored.boardMinusNav - initial.boardMinusNav)).toBeLessThanOrEqual(1)
  browser('click', '[data-view-toggle]')
  browser('wait', '150')
  expect(evaluate<boolean>(`document.activeElement === document.querySelector('[data-directory] h2')`)).toBe(true)
})

test('compact archive controls keep search first without horizontal overflow', () => {
  for (const width of [390, 320]) {
    browser('set', 'viewport', String(width), '844')
    open('/projects')
    const result = evaluate<Record<string, number | boolean>>(`(()=>{
      const box = selector => { const rect = document.querySelector(selector).getBoundingClientRect(); return { top: rect.top, bottom: rect.bottom, height: rect.height, width: rect.width } }
      const search = box('[data-archive-search]')
      const control = box('[data-search-control]')
      const filters = box('[data-editorial-filters]')
      const toggle = box('[data-view-toggle]')
      const firstFeature = box('[data-feature-category]')
      return {
        controlBottom: control.bottom,
        searchHeight: search.height,
        searchWidth: search.width,
        filtersTop: filters.top,
        toggleBottom: toggle.bottom,
        featureTop: firstFeature.top,
        horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
        searchBeforeFilters: control.bottom <= filters.top,
        controlsBeforeFeature: toggle.bottom <= firstFeature.top,
      }
    })()`)
    expect(result.searchBeforeFilters).toBe(true)
    expect(result.controlsBeforeFeature).toBe(true)
    expect(result.searchHeight).toBeGreaterThanOrEqual(44)
    expect(result.searchWidth).toBeLessThanOrEqual(width)
    expect(result.horizontalOverflow).toBeLessThanOrEqual(1)
  }
})

type ToolbarRect = { top: number; bottom: number; left: number; right: number; width: number; height: number }
type ToggleStyle = {
  text: string
  offset: string
  thickness: string
  line: string
  color: string
  decorationColor: string
}

const toolbarSnapshotScript = `(async () => {
  await document.fonts.ready;
  const rect = sel => {
    const el = document.querySelector(sel);
    if (!el || el.hidden) return null;
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height };
  };
  const main = document.querySelector('main');
  const toggle = document.querySelector('[data-view-toggle]');
  const label = document.querySelector('[data-view-toggle-label]') ?? toggle;
  const style = label ? getComputedStyle(label) : null;
  const visibleFeatures = [...document.querySelectorAll('[data-feature-category]:not([hidden])')];
  const captionBounds = visibleFeatures.map(el => {
    const cap = el.querySelector('.archive-caption, .company-caption, .writing-copy, figcaption') ?? el;
    const r = cap.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, height: r.height };
  });
  const empty = document.querySelector('[data-empty]');
  const visibleRecords = [...document.querySelectorAll('[data-record]')].filter(r => !r.hidden).length;
  return {
    viewportW: innerWidth,
    viewportH: innerHeight,
    docOverflow: document.documentElement.scrollHeight - innerHeight,
    docHorizOverflow: document.documentElement.scrollWidth - innerWidth,
    mainScrollH: main.scrollHeight,
    mainClientH: main.clientHeight,
    controls: rect('.editorial-controls'),
    toggle: rect('[data-view-toggle]'),
    title: rect('.archive-title, .editorial-title'),
    emptyVisible: Boolean(empty && !empty.hidden),
    emptyRect: rect('[data-empty]'),
    visibleFeatures: visibleFeatures.length,
    visibleRecords,
    captionBounds,
    boardHidden: Boolean(document.querySelector('[data-board]')?.hidden),
    indexHidden: Boolean(document.querySelector('[data-directory]')?.hidden),
    toggleStyle: style ? {
      text: toggle.textContent.trim(),
      offset: style.textUnderlineOffset,
      thickness: style.textDecorationThickness,
      line: style.textDecorationLine,
      color: style.color,
      decorationColor: style.textDecorationColor,
    } : null,
  };
})()`

type ToolbarSnapshot = {
  viewportW: number
  viewportH: number
  docOverflow: number
  docHorizOverflow: number
  mainScrollH: number
  mainClientH: number
  controls: ToolbarRect | null
  toggle: ToolbarRect | null
  title: ToolbarRect | null
  emptyVisible: boolean
  emptyRect: ToolbarRect | null
  visibleFeatures: number
  visibleRecords: number
  captionBounds: Array<{ top: number; bottom: number; height: number }>
  boardHidden: boolean
  indexHidden: boolean
  toggleStyle: ToggleStyle | null
}

function snap(): ToolbarSnapshot {
  return evaluate<ToolbarSnapshot>(toolbarSnapshotScript)
}

function expectSameRect(a: ToolbarRect | null, b: ToolbarRect | null, label: string, tolerance = 1.5) {
  expect(a).not.toBeNull()
  expect(b).not.toBeNull()
  for (const key of ['top', 'bottom', 'left', 'right', 'width', 'height'] as const) {
    expect({ label, key, delta: Math.abs(a![key] - b![key]) }).toEqual({ label, key, delta: expect.any(Number) })
    expect(Math.abs(a![key] - b![key])).toBeLessThanOrEqual(tolerance)
  }
}

for (const [width, height] of [[1440, 900], [1280, 720], [1024, 768]]) {
  test(`desktop toolbar stays bottom-anchored with stable switch hit area across all collection routes at ${width}x${height}`, () => {
    browser('set', 'viewport', String(width), String(height))
    const routes: Array<{ path: string; filter?: string; searchZero?: boolean }> = [
      { path: '/projects', filter: 'Software', searchZero: true },
      { path: '/blogs', filter: 'Technical', searchZero: true },
      { path: '/speaker', filter: 'Ambassador roles' },
      { path: '/book', filter: 'Reading' },
      { path: '/manhwa', filter: 'Reading' },
      { path: '/about' },
    ]
    for (const route of routes) {
      open(route.path)
      const board = snap()
      expect(board.docOverflow).toBeLessThanOrEqual(1)
      expect(board.controls).not.toBeNull()
      expect(board.controls!.bottom).toBeLessThanOrEqual(height)
      expect(board.toggleStyle?.text).toBe('Open index ↗')
      expect(board.toggleStyle?.line).toContain('underline')

      // Stationary pointer click -> Open index -> click again -> Back to collection
      const cx = Math.round(board.toggle!.left + board.toggle!.width / 2)
      const cy = Math.round(board.toggle!.top + board.toggle!.height / 2)
      browser('mouse', 'move', String(cx), String(cy))
      browser('mouse', 'down', 'left')
      browser('mouse', 'up', 'left')
      browser('wait', '150')

      const index = snap()
      expect(index.docOverflow).toBeLessThanOrEqual(1)
      expect(index.boardHidden).toBe(true)
      expect(index.indexHidden).toBe(false)
      expect(index.toggleStyle?.text).toBe('← Back to collection')
      expect(index.toggleStyle?.offset).toBe(board.toggleStyle?.offset)
      expect(index.toggleStyle?.thickness).toBe(board.toggleStyle?.thickness)
      expectSameRect(index.controls, board.controls, `${route.path} index controls`)
      expectSameRect(index.toggle, board.toggle, `${route.path} index toggle`)

      // Second click without moving the pointer returns to collection
      browser('mouse', 'down', 'left')
      browser('mouse', 'up', 'left')
      browser('wait', '150')

      const returned = snap()
      expect(returned.boardHidden).toBe(false)
      expect(returned.indexHidden).toBe(true)
      expect(returned.toggleStyle?.text).toBe('Open index ↗')
      expectSameRect(returned.controls, board.controls, `${route.path} returned controls`)
      expectSameRect(returned.toggle, board.toggle, `${route.path} returned toggle`)

      // Keyboard focus keeps outline visible and same underline metrics
      browser('focus', '[data-view-toggle]')
      const focused = evaluate<{ outlineWidth: string; offset: string; thickness: string }>(`(() => {
        const toggle = document.querySelector('[data-view-toggle]');
        const label = document.querySelector('[data-view-toggle-label]') ?? toggle;
        return {
          outlineWidth: getComputedStyle(toggle).outlineWidth,
          offset: getComputedStyle(label).textUnderlineOffset,
          thickness: getComputedStyle(label).textDecorationThickness,
        };
      })()`)
      expect(focused.outlineWidth).not.toBe('0px')
      expect(focused.offset).toBe(board.toggleStyle?.offset)
      expect(focused.thickness).toBe(board.toggleStyle?.thickness)

      if (route.filter) {
        evaluate(`document.querySelector('[data-editorial-filter="${route.filter}"]').click()`)
        browser('wait', '150')
        const filtered = snap()
        expect(filtered.docOverflow).toBeLessThanOrEqual(1)
        expectSameRect(filtered.controls, board.controls, `${route.path} filtered controls`)
        if (route.path === '/speaker' && route.filter === 'Ambassador roles') {
          // The role cards render directly on the board; no empty fallback.
          expect(filtered.visibleFeatures).toBe(3)
          expect(filtered.visibleRecords).toBe(3)
          expect(filtered.emptyVisible).toBe(false)
          // Community has no featured artifacts: a genuine sparse board keeps the empty state above the toolbar.
          evaluate(`document.querySelector('[data-editorial-filter="Community"]').click()`)
          browser('wait', '150')
          const sparse = snap()
          expect(sparse.visibleFeatures).toBe(0)
          expect(sparse.visibleRecords).toBeGreaterThan(0)
          expect(sparse.emptyVisible).toBe(true)
          expect(sparse.emptyRect!.bottom).toBeLessThanOrEqual(sparse.controls!.top + 1)
          expectSameRect(sparse.controls, board.controls, `${route.path} sparse controls`)
        }
      }

      if (route.searchZero) {
        browser('fill', '[data-archive-search]', 'zzzz-no-match-9999')
        browser('wait', '150')
        const zero = snap()
        expect(zero.docOverflow).toBeLessThanOrEqual(1)
        expect(zero.visibleRecords).toBe(0)
        expect(zero.emptyVisible).toBe(true)
        expectSameRect(zero.controls, board.controls, `${route.path} zero-search controls`)
      }
    }
  }, 180000)
}

for (const [width, height] of [[1440, 900], [1280, 720], [1024, 768]]) {
  test(`filtered /projects board, captions, and toolbar fit within one viewport at ${width}x${height}`, () => {
    browser('set', 'viewport', String(width), String(height))

    // Direct load of /projects?category=Software
    open('/projects?category=Software')
    const direct = snap()
    expect(direct.docOverflow).toBeLessThanOrEqual(1)
    expect(direct.mainScrollH).toBeLessThanOrEqual(direct.mainClientH + 1)
    expect(direct.visibleFeatures).toBe(1)
    expect(direct.controls!.bottom).toBeLessThanOrEqual(height)
    expect(direct.captionBounds[0]!.bottom).toBeLessThanOrEqual(direct.controls!.top + 1)

    // Switch All -> Software -> Experiments -> All
    open('/projects')
    const all = snap()
    for (const category of ['Software', 'Experiments', 'All']) {
      evaluate(`document.querySelector('[data-editorial-filter="${category}"]').click()`)
      browser('wait', '150')
      const state = snap()
      expect(state.docOverflow).toBeLessThanOrEqual(1)
      expect(state.mainScrollH).toBeLessThanOrEqual(state.mainClientH + 1)
      expectSameRect(state.controls, all.controls, `projects ${category} controls`)
      expect(Math.abs(state.title!.top - all.title!.top)).toBeLessThanOrEqual(2)
      for (const cap of state.captionBounds) {
        expect(cap.bottom).toBeLessThanOrEqual(state.controls!.top + 1)
      }
    }
  }, 120000)
}

test('short desktop keeps shell bounded with internal scroll and reachable toolbar across all collection routes', () => {
  browser('set', 'viewport', '1280', '550')
  for (const path of ['/projects', '/blogs', '/speaker', '/book', '/manhwa', '/about']) {
    open(path)
    const state = snap()
    expect(state.docOverflow).toBeLessThanOrEqual(1)
    expect(state.mainScrollH).toBeGreaterThan(state.mainClientH)
    expect(state.controls!.bottom).toBeLessThanOrEqual(550)
  }
})

test('compact screens keep controls above content in both board and index views across all collection routes', () => {
  for (const width of [390, 320]) {
    browser('set', 'viewport', String(width), '844')
    for (const path of ['/projects', '/blogs', '/speaker', '/book', '/manhwa', '/about']) {
      open(path)
      const boardOrder = evaluate<{ controlsAboveBoard: boolean; horizontalOverflow: number }>(`(() => {
        const controls = document.querySelector('.editorial-controls').getBoundingClientRect();
        const board = document.querySelector('[data-board]').getBoundingClientRect();
        return {
          controlsAboveBoard: controls.bottom <= board.top + 1,
          horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
        };
      })()`)
      expect({ path, width, ...boardOrder }).toEqual({ path, width, controlsAboveBoard: true, horizontalOverflow: expect.any(Number) })
      expect(boardOrder.horizontalOverflow).toBeLessThanOrEqual(1)

      browser('click', '[data-view-toggle]')
      browser('wait', '150')
      const indexOrder = evaluate<{ controlsAboveIndex: boolean; horizontalOverflow: number }>(`(() => {
        const controls = document.querySelector('.editorial-controls').getBoundingClientRect();
        const index = document.querySelector('[data-directory]').getBoundingClientRect();
        return {
          controlsAboveIndex: controls.bottom <= index.top + 1,
          horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
        };
      })()`)
      expect({ path, width, ...indexOrder }).toEqual({ path, width, controlsAboveIndex: true, horizontalOverflow: expect.any(Number) })
      expect(indexOrder.horizontalOverflow).toBeLessThanOrEqual(1)
    }
  }
}, 180000)

type FocusBounds = {
  tag: string
  text: string
  inControls: boolean
  rectTop: number
  rectBottom: number
  focusTop: number
  focusBottom: number
  controlsTop: number
  controlsHeight: number
  scrollPaddingBottom: number
}

const focusBoundsScript = `(() => {
  const el = document.activeElement;
  const main = document.querySelector('main');
  const controls = document.querySelector('.editorial-controls');
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const ow = cs.outlineStyle === 'none' ? 0 : (parseFloat(cs.outlineWidth) || 0);
  const oo = cs.outlineStyle === 'none' ? 0 : (parseFloat(cs.outlineOffset) || 0);
  const cr = controls.getBoundingClientRect();
  return {
    tag: el.tagName,
    text: (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 60),
    inControls: controls.contains(el),
    rectTop: r.top,
    rectBottom: r.bottom,
    focusTop: r.top - oo - ow,
    focusBottom: r.bottom + oo + ow,
    controlsTop: cr.top,
    controlsHeight: cr.height,
    scrollPaddingBottom: parseFloat(getComputedStyle(main).scrollPaddingBottom) || 0,
  };
})()`

function expectFocusAboveToolbar(label: string) {
  const bounds = evaluate<FocusBounds>(focusBoundsScript)
  expect(bounds.inControls).toBe(false)
  expect({
    label,
    tag: bounds.tag,
    focusBottom: Number(bounds.focusBottom.toFixed(1)),
    controlsTop: Number(bounds.controlsTop.toFixed(1)),
    controlsHeight: Number(bounds.controlsHeight.toFixed(1)),
    scrollPaddingBottom: bounds.scrollPaddingBottom,
    occluded: bounds.focusBottom > bounds.controlsTop + 0.5,
  }).toMatchObject({ occluded: false })
  return bounds
}

test('sticky desktop toolbar never occludes focused index rows, expanded links, or filtered board links on Tab/Shift+Tab', () => {
  // 1. Writing (/blogs) at 1024x768 where the toolbar wraps to 2 rows (112px)
  browser('set', 'viewport', '1024', '768')
  open('/blogs')
  browser('click', '[data-view-toggle]')
  browser('wait', '150')
  evaluate(`document.querySelector('[data-record]:not([hidden]) summary').focus()`)
  let expandedBlogs = false
  for (let i = 0; i < 10; i++) {
    const b = expectFocusAboveToolbar(`/blogs 1024x768 Tab#${i}`)
    expect(b.controlsHeight).toBeGreaterThan(84)
    expect(b.scrollPaddingBottom).toBeGreaterThanOrEqual(b.controlsHeight + 16)
    if (!expandedBlogs && b.tag === 'SUMMARY' && b.rectBottom > b.controlsTop - 160) {
      browser('press', 'Enter')
      browser('wait', '120')
      expectFocusAboveToolbar(`/blogs 1024x768 expanded summary #${i}`)
      browser('press', 'Tab')
      browser('wait', '120')
      expectFocusAboveToolbar(`/blogs 1024x768 expanded link #${i}`)
      browser('press', 'Tab')
      browser('wait', '120')
      expectFocusAboveToolbar(`/blogs 1024x768 next summary after expanded #${i}`)
      browser('press', 'Shift+Tab')
      browser('wait', '120')
      expectFocusAboveToolbar(`/blogs 1024x768 Shift+Tab to expanded link #${i}`)
      browser('press', 'Shift+Tab')
      browser('wait', '120')
      expectFocusAboveToolbar(`/blogs 1024x768 Shift+Tab to expanded summary #${i}`)
      browser('press', 'Tab')
      browser('wait', '80')
      browser('press', 'Tab')
      browser('wait', '80')
      expandedBlogs = true
    } else {
      browser('press', 'Tab')
      browser('wait', '100')
    }
  }
  expect(expandedBlogs).toBe(true)

  // 2. Projects (/projects) at short desktop height (1280x550)
  browser('set', 'viewport', '1280', '550')
  open('/projects')
  browser('click', '[data-view-toggle]')
  browser('wait', '150')
  evaluate(`document.querySelector('[data-record]:not([hidden]) summary').focus()`)
  let expandedProjects = false
  for (let i = 0; i < 8; i++) {
    const b = expectFocusAboveToolbar(`/projects 1280x550 Tab#${i}`)
    if (!expandedProjects && b.tag === 'SUMMARY' && b.rectBottom > b.controlsTop - 160) {
      browser('press', 'Enter')
      browser('wait', '120')
      expectFocusAboveToolbar(`/projects 1280x550 expanded summary #${i}`)
      browser('press', 'Tab')
      browser('wait', '120')
      expectFocusAboveToolbar(`/projects 1280x550 expanded link #${i}`)
      browser('press', 'Tab')
      browser('wait', '120')
      expectFocusAboveToolbar(`/projects 1280x550 next summary after expanded #${i}`)
      browser('press', 'Shift+Tab')
      browser('wait', '120')
      expectFocusAboveToolbar(`/projects 1280x550 Shift+Tab to expanded link #${i}`)
      browser('press', 'Shift+Tab')
      browser('wait', '120')
      expectFocusAboveToolbar(`/projects 1280x550 Shift+Tab to expanded summary #${i}`)
      browser('press', 'Tab')
      browser('wait', '80')
      browser('press', 'Tab')
      browser('wait', '80')
      expandedProjects = true
    } else {
      browser('press', 'Tab')
      browser('wait', '100')
    }
  }
  expect(expandedProjects).toBe(true)

  // 3. Overflowing filtered board traversal on wrapped toolbar (/blogs Technical @ 1024x768) and short desktop (/speaker Workshops @ 1280x550)
  for (const { path, filter, w, h } of [
    { path: '/blogs', filter: 'Technical', w: 1024, h: 768 },
    { path: '/speaker', filter: 'Workshops', w: 1280, h: 550 },
  ]) {
    browser('set', 'viewport', String(w), String(h))
    open(path)
    evaluate(`document.querySelector('[data-editorial-filter="${filter}"]').click()`)
    browser('wait', '150')
    const linkCount = evaluate<number>(`[...document.querySelectorAll('[data-board] a')].filter(a => a.offsetParent !== null).length`)
    expect(linkCount).toBeGreaterThan(0)
    evaluate(`[...document.querySelectorAll('[data-board] a')].filter(a => a.offsetParent !== null)[0].focus()`)
    for (let i = 0; i < linkCount; i++) {
      expectFocusAboveToolbar(`${path} (${filter}) ${w}x${h} board Tab#${i}`)
      if (i + 1 < linkCount) {
        browser('press', 'Tab')
        browser('wait', '100')
      }
    }
  }
}, 120000)

test('no-JS native #index link stays reachable and scrolls index heading above sticky toolbar', () => {
  browser('network', 'route', '**/*.js', '--abort')
  try {
    for (const [path, w, h] of [['/blogs', 1024, 768], ['/projects', 1280, 550]] as const) {
      browser('set', 'viewport', String(w), String(h))
      open(path)
      const hit = evaluate<{ hitMatches: boolean; jsHidden: boolean }>(`(() => {
        const toggle = document.querySelector('[data-view-toggle]');
        const r = toggle.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {
          hitMatches: toggle.contains(el),
          jsHidden: Boolean(document.querySelector('[data-editorial-filters]')?.hidden),
        };
      })()`)
      expect(hit).toEqual({ hitMatches: true, jsHidden: true })

      browser('click', '[data-view-toggle]')
      browser('wait', '150')
      const landed = evaluate<{ hash: string; visibleAboveToolbar: boolean }>(`(() => {
        const main = document.querySelector('main').getBoundingClientRect();
        const controls = document.querySelector('.editorial-controls').getBoundingClientRect();
        const heading = document.querySelector('#index h2').getBoundingClientRect();
        return {
          hash: location.hash,
          visibleAboveToolbar: heading.top >= main.top && heading.bottom <= controls.top,
        };
      })()`)
      expect(landed).toEqual({ hash: '#index', visibleAboveToolbar: true })
    }
  } finally {
    browser('network', 'unroute', '**/*.js')
  }
}, 60000)

test('mobile Writing reserves space for the toolbar before its script runs', () => {
  browser('set', 'viewport', '390', '844')
  const toolbarAndBoard = () => evaluate<{ boardTop: number; indexTop: number; searchVisibility: string }>(`document.fonts.ready.then(() => ({
    boardTop: document.querySelector('.writing-board').getBoundingClientRect().top,
    indexTop: document.querySelector('[data-view-toggle]').getBoundingClientRect().top,
    searchVisibility: getComputedStyle(document.querySelector('[data-search-control]')).visibility,
  }))`)

  browser('network', 'route', '**/*.js', '--abort')
  let pending: ReturnType<typeof toolbarAndBoard>
  try {
    open('/blogs')
    pending = toolbarAndBoard()
  } finally {
    browser('network', 'unroute', '**/*.js')
  }

  open('/blogs')
  browser('wait', '[data-search-control]:not([hidden])')
  const ready = toolbarAndBoard()
  expect(pending.searchVisibility).toBe('hidden')
  expect(ready.searchVisibility).toBe('visible')
  expect(pending.boardTop).toBeCloseTo(ready.boardTop)
  expect(pending.indexTop).toBeCloseTo(ready.indexTop)
})
