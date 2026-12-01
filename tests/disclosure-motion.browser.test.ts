import { beforeEach, describe, expect, test } from 'bun:test'

const origin = process.env.MOTION_TEST_ORIGIN ?? 'http://127.0.0.1:4347'
const session = process.env.DISCLOSURE_TEST_SESSION ?? 'faldi-disclosure-motion'

function browser(...args: string[]) {
  const result = Bun.spawnSync(['agent-browser', '--session', session, ...args], { stdout: 'pipe', stderr: 'pipe' })
  if (result.exitCode) throw new Error(new TextDecoder().decode(result.stderr))
  return new TextDecoder().decode(result.stdout)
}

function evaluate<T>(script: string): T {
  const encoded = Buffer.from(script, 'utf8').toString('base64')
  const response = JSON.parse(browser('eval', '-b', encoded, '--json')) as { success: boolean; data: { result: T }; error?: string }
  if (!response.success) throw new Error(response.error)
  return response.data.result
}

const pointer = `document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));`
const click = `(el)=>el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}))`
const wait = `(ms)=>new Promise(resolve=>setTimeout(resolve,ms))`

const measureDisclosureFn = `
async function measureDisclosure(record) {
  const frame = () => new Promise(requestAnimationFrame);
  const seek = time => { for (const animation of document.getAnimations()) animation.currentTime = time; };
  const settle = async () => {
    await Promise.allSettled(document.getAnimations().map(animation => animation.finished));
    await frame();
  };
  const click = ${click};
  const main = document.querySelector('main');
  const scrollPos = () => (main && matchMedia('(min-width: 64rem)').matches ? main.scrollTop : window.scrollY);
  const rows = [...record.parentElement.children].filter(el => el instanceof HTMLElement && !el.hidden);
  const idx = rows.indexOf(record);
  const nextRow = rows[idx + 1] ?? null;
  const summary = record.querySelector('summary');
  const content = [...record.children].find(el => el !== summary);
  const parseClipBottom = (clip, h) => {
    const m = clip.match(/^inset\\(([^)]+)\\)/);
    if (!m) return 0;
    const p = m[1].trim().split(/\\s+/);
    const raw = p.length === 1 ? p[0] : p.length === 2 ? p[0] : p[2];
    const v = parseFloat(raw);
    return raw.endsWith('%') ? (v / 100) * h : v;
  };
  const sample = (label, t0) => {
    const sr = summary.getBoundingClientRect();
    const cr = content.getBoundingClientRect();
    const nr = nextRow ? nextRow.getBoundingClientRect() : null;
    const cs = getComputedStyle(content);
    const clipB = parseClipBottom(cs.clipPath, cr.height);
    const visBot = cr.bottom - clipB;
    const anims = document.getAnimations();
    return {
      label,
      t: Math.round(performance.now() - t0),
      open: record.open,
      expanded: summary.getAttribute('aria-expanded'),
      indicator: getComputedStyle(summary, '::after').content,
      inert: content.inert,
      summaryTop: Math.round(sr.top * 10) / 10,
      visBot: record.open ? Math.round(visBot * 10) / 10 : null,
      nextTop: nr ? Math.round(nr.top * 10) / 10 : null,
      gap: record.open && nr ? Math.round((nr.top - visBot) * 10) / 10 : null,
      scroll: Math.round(scrollPos() * 10) / 10,
      animCount: anims.length,
      durations: [...new Set(anims.map(a => Number(a.effect?.getTiming().duration ?? 0)))],
      easings: [...new Set(anims.map(a => String(a.effect?.getTiming().easing ?? '')))],
    };
  };

  await document.fonts.ready;
  await frame();
  await frame();
  ${pointer}
  const openFrames = [];
  let t0 = performance.now();
  openFrames.push(sample('pre', t0));
  click(summary);
  openFrames.push(sample('o0', t0));
  for (const ms of [35, 80, 140]) {
    seek(ms);
    openFrames.push(sample('o' + ms, t0));
  }
  await settle();
  openFrames.push(sample('settled', t0));

  const closeFrames = [];
  t0 = performance.now();
  closeFrames.push(sample('pre', t0));
  click(summary);
  closeFrames.push(sample('c0', t0));
  for (const ms of [30, 75, 120]) {
    seek(ms);
    closeFrames.push(sample('c' + ms, t0));
  }
  await settle();
  closeFrames.push(sample('settled', t0));

  // Open -> Close mid-flight reversal
  const revOC = [];
  t0 = performance.now();
  click(summary);
  seek(55);
  revOC.push(sample('before', t0));
  click(summary);
  revOC.push(sample('after0', t0));
  await settle();
  revOC.push(sample('settled', t0));

  // Close -> Open mid-flight reversal
  click(summary);
  await settle();
  const revCO = [];
  t0 = performance.now();
  click(summary);
  seek(45);
  revCO.push(sample('before', t0));
  click(summary);
  revCO.push(sample('after0', t0));
  await settle();
  revCO.push(sample('settled', t0));

  // Clean up closed
  click(summary);
  await settle();

  return { id: record.id, nextId: nextRow?.id ?? null, openFrames, closeFrames, revOC, revCO };
}
`

interface Frame {
  label: string
  t: number
  open: boolean
  expanded: string | null
  indicator: string
  inert: boolean
  summaryTop: number
  visBot: number | null
  nextTop: number | null
  gap: number | null
  scroll: number
  animCount: number
  durations: number[]
  easings: string[]
}

interface DisclosureMeasurement {
  id: string
  nextId: string | null
  openFrames: Frame[]
  closeFrames: Frame[]
  revOC: Frame[]
  revCO: Frame[]
}

function assertCoordinatedDisclosure(m: DisclosureMeasurement) {
  const openStart = m.openFrames[0]!
  const openFrame0 = m.openFrames[1]!
  const openSettled = m.openFrames.at(-1)!
  const closeStart = m.closeFrames[0]!
  const closeFrame0 = m.closeFrames[1]!
  const closeMid = m.closeFrames[2]!
  const closeSettled = m.closeFrames.at(-1)!

  // Open: coordinated 200ms single easing, zero overlap, anchored summary, immediate indicator
  expect(openFrame0.open).toBe(true)
  expect(openFrame0.expanded).toBe('true')
  expect(openFrame0.indicator).toContain('−')
  expect(openFrame0.durations).toEqual([200])
  expect(openFrame0.easings).toEqual(['cubic-bezier(0.23, 1, 0.32, 1)'])
  for (const frame of m.openFrames) {
    expect(Math.abs(frame.summaryTop - openStart.summaryTop)).toBeLessThanOrEqual(1)
    if (frame.gap !== null) expect(frame.gap).toBeGreaterThanOrEqual(-1)
  }
  expect(openSettled.animCount).toBe(0)
  expect(openSettled.open).toBe(true)

  // Close: coordinated 150ms single easing, immediate indicator '+', inert content, no blank pause
  expect(closeFrame0.expanded).toBe('false')
  expect(closeFrame0.indicator).toContain('+')
  expect(closeFrame0.inert).toBe(true)
  expect(closeFrame0.durations).toEqual([150])
  expect(closeFrame0.easings).toEqual(['cubic-bezier(0.23, 1, 0.32, 1)'])
  if (closeStart.nextTop !== null && closeMid.nextTop !== null) {
    // Following row starts moving immediately during close (no 140ms fade-only pause)
    expect(closeMid.nextTop).toBeLessThan(closeStart.nextTop - 5)
  }
  for (const frame of m.closeFrames) {
    expect(Math.abs(frame.summaryTop - closeStart.summaryTop)).toBeLessThanOrEqual(1)
    if (frame.gap !== null) expect(frame.gap).toBeGreaterThanOrEqual(-1)
  }
  expect(closeSettled.open).toBe(false)
  expect(closeSettled.inert).toBe(false)
  expect(closeSettled.animCount).toBe(0)

  // Open -> Close mid-flight reversal: continuous from rendered state
  const ocBefore = m.revOC[0]!
  const ocAfter0 = m.revOC[1]!
  const ocSettled = m.revOC.at(-1)!
  expect(ocAfter0.expanded).toBe('false')
  expect(ocAfter0.indicator).toContain('+')
  expect(ocAfter0.inert).toBe(true)
  if (ocBefore.nextTop !== null && ocAfter0.nextTop !== null) {
    expect(Math.abs(ocAfter0.nextTop - ocBefore.nextTop)).toBeLessThanOrEqual(2)
  }
  if (ocBefore.visBot !== null && ocAfter0.visBot !== null) {
    expect(Math.abs(ocAfter0.visBot - ocBefore.visBot)).toBeLessThanOrEqual(2)
  }
  expect(ocSettled.open).toBe(false)
  expect(ocSettled.inert).toBe(false)
  expect(ocSettled.animCount).toBe(0)

  // Close -> Open mid-flight reversal: continuous from rendered state
  const coBefore = m.revCO[0]!
  const coAfter0 = m.revCO[1]!
  const coSettled = m.revCO.at(-1)!
  expect(coAfter0.expanded).toBe('true')
  expect(coAfter0.indicator).toContain('−')
  expect(coAfter0.inert).toBe(false)
  if (coBefore.nextTop !== null && coAfter0.nextTop !== null) {
    expect(Math.abs(coAfter0.nextTop - coBefore.nextTop)).toBeLessThanOrEqual(2)
  }
  if (coBefore.visBot !== null && coAfter0.visBot !== null) {
    expect(Math.abs(coAfter0.visBot - coBefore.visBot)).toBeLessThanOrEqual(2)
  }
  expect(coSettled.open).toBe(true)
  expect(coSettled.inert).toBe(false)
  expect(coSettled.animCount).toBe(0)
}

describe('coordinated disclosure motion (#82)', () => {
  beforeEach(() => {
    browser('set', 'media', 'light')
    browser('set', 'viewport', '1440', '900')
  })

  test('Reading List Project in Experiments index opens, closes, and reverses on one coordinated timeline', () => {
    browser('open', `${origin}/projects?category=Experiments&view=index`)
    const result = evaluate<DisclosureMeasurement & { controlsDelta: number }>(`(async () => {
      ${measureDisclosureFn}
      const controls = document.querySelector('.editorial-controls');
      const controlsBefore = controls.getBoundingClientRect().top;
      const record = document.getElementById('reading-list');
      const m = await measureDisclosure(record);
      return { ...m, controlsDelta: Math.abs(controls.getBoundingClientRect().top - controlsBefore) };
    })()`)
    expect(result.id).toBe('reading-list')
    expect(result.nextId).toBeTruthy()
    expect(result.controlsDelta).toBeLessThanOrEqual(1)
    assertCoordinatedDisclosure(result)
  })

  test('image-heavy Community record opens, closes, and reverses without overlap or jump', () => {
    browser('open', `${origin}/speaker#index`)
    const result = evaluate<DisclosureMeasurement & { hasGallery: boolean; contentHeight: number }>(`(async () => {
      ${measureDisclosureFn}
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const records = [...document.querySelectorAll('[data-record]')].filter(r => !r.hidden);
      const record = records.find(r => r.querySelector('.event-gallery')) ?? records[0];
      record.scrollIntoView({ block: 'start', behavior: 'instant' });
      const m = await measureDisclosure(record);
      record.open = true;
      const content = [...record.children].find(c => c.tagName !== 'SUMMARY');
      const contentHeight = Math.round(content.getBoundingClientRect().height);
      record.open = false;
      return { ...m, hasGallery: Boolean(record.querySelector('.event-gallery')), contentHeight };
    })()`)
    expect(result.hasGallery).toBe(true)
    expect(result.contentHeight).toBeGreaterThan(250)
    assertCoordinatedDisclosure(result)
  })

  for (const [label, path] of [['Writing', '/blogs#index'], ['Books', '/book#index'], ['Manhwa', '/manhwa#index']] as const) {
    test(`cross-page index rows coordinate motion on ${label}`, () => {
      browser('open', `${origin}${path}`)
      const result = evaluate<DisclosureMeasurement>(`(async () => {
        ${measureDisclosureFn}
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const record = [...document.querySelectorAll('[data-record]')].find(r => !r.hidden);
        record.scrollIntoView({ block: 'start', behavior: 'instant' });
        return measureDisclosure(record);
      })()`)
      assertCoordinatedDisclosure(result)
    })
  }

  test('compact mobile viewport (390x844) keeps Reading List summary anchored and rows coordinated', () => {
    browser('set', 'viewport', '390', '844')
    browser('open', `${origin}/projects?category=Experiments&view=index`)
    const result = evaluate<DisclosureMeasurement>(`(async () => {
      ${measureDisclosureFn}
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const record = document.getElementById('reading-list');
      record.scrollIntoView({ block: 'start', behavior: 'instant' });
      return measureDisclosure(record);
    })()`)
    assertCoordinatedDisclosure(result)
  })

  test('keyboard activation and reduced motion stay immediate, keep focus visible, and exclude collapsed links', () => {
    browser('open', `${origin}/projects?category=Experiments&view=index`)
    const openState = evaluate<{
      openImmediate: boolean
      openAnims: number
      focusOnSummary: boolean
      linksReachableWhenOpen: number
    }>(`(() => {
      const record = document.getElementById('reading-list');
      const summary = record.querySelector('summary');
      const content = [...record.children].find(c => c !== summary);
      summary.focus();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      summary.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
      const openImmediate = record.open && summary.getAttribute('aria-expanded') === 'true';
      const openAnims = document.getAnimations().length;
      const focusOnSummary = document.activeElement === summary;
      const openLinks = [...content.querySelectorAll('a')].filter(a => a.getBoundingClientRect().height > 0);
      openLinks[0]?.focus();
      return { openImmediate, openAnims, focusOnSummary, linksReachableWhenOpen: openLinks.length };
    })()`)
    expect(openState).toEqual({
      openImmediate: true,
      openAnims: 0,
      focusOnSummary: true,
      linksReachableWhenOpen: 1,
    })

    browser('press', 'Escape')
    const closeState = evaluate<{ closeImmediate: boolean; closeAnims: number }>(`(() => {
      const record = document.getElementById('reading-list');
      const summary = record.querySelector('summary');
      return {
        closeImmediate: !record.open && summary.getAttribute('aria-expanded') === 'false' && document.activeElement === summary,
        closeAnims: document.getAnimations().length,
      };
    })()`)
    expect(closeState).toEqual({
      closeImmediate: true,
      closeAnims: 0,
    })

    // Tabbing from the collapsed summary must skip collapsed panel links and move to the next row
    browser('press', 'Tab')
    const afterTab = evaluate<{ focusedInsideCollapsed: boolean; focusedNextSummary: boolean }>(`(() => {
      const record = document.getElementById('reading-list');
      const content = [...record.children].find(c => c.tagName !== 'SUMMARY');
      const rows = [...document.querySelectorAll('[data-record]')].filter(r => !r.hidden);
      const nextSummary = rows[rows.indexOf(record) + 1]?.querySelector('summary');
      return {
        focusedInsideCollapsed: content.contains(document.activeElement),
        focusedNextSummary: document.activeElement === nextSummary,
      };
    })()`)
    expect(afterTab).toEqual({
      focusedInsideCollapsed: false,
      focusedNextSummary: true,
    })

    browser('set', 'media', 'light', 'reduced-motion')
    const rm = evaluate<{ open: boolean; openAnims: number; close: boolean; closeAnims: number }>(`(() => {
      ${pointer}
      const click = ${click};
      const record = document.getElementById('reading-list');
      const summary = record.querySelector('summary');
      click(summary);
      const open = record.open && summary.getAttribute('aria-expanded') === 'true';
      const openAnims = document.getAnimations().length;
      click(summary);
      const close = !record.open && summary.getAttribute('aria-expanded') === 'false';
      const closeAnims = document.getAnimations().length;
      return { open, openAnims, close, closeAnims };
    })()`)
    expect(rm).toEqual({ open: true, openAnims: 0, close: true, closeAnims: 0 })
  })

  test('deep-link reveal still scrolls intentionally and #87 filter/view interruptions settle cleanly', () => {
    browser('open', `${origin}/projects#reading-list`)
    const deepLink = evaluate<{ open: boolean; expanded: string | null; inView: boolean }>(`(() => {
      const record = document.getElementById('reading-list');
      const summary = record.querySelector('summary');
      const main = document.querySelector('main').getBoundingClientRect();
      const rect = summary.getBoundingClientRect();
      return {
        open: record.open,
        expanded: summary.getAttribute('aria-expanded'),
        inView: rect.top >= main.top - 2 && rect.bottom <= main.bottom + 2,
      };
    })()`)
    expect(deepLink).toEqual({ open: true, expanded: 'true', inView: true })

    browser('open', `${origin}/speaker`)
    const revealClick = evaluate<{ open: boolean; focused: boolean; inView: boolean }>(`(() => {
      const link = document.querySelector('[data-board] a[data-reveal="engagement-luma-cursor-aug"]');
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
      const record = document.getElementById('engagement-luma-cursor-aug');
      const summary = record.querySelector('summary');
      const main = document.querySelector('main').getBoundingClientRect();
      const rect = summary.getBoundingClientRect();
      return {
        open: record.open,
        focused: document.activeElement === summary,
        inView: rect.top >= main.top - 2 && rect.bottom <= main.bottom + 2,
      };
    })()`)
    expect(revealClick).toEqual({ open: true, focused: true, inView: true })

    // Interrupt an in-flight disclosure close with a filter switch and view toggle
    browser('open', `${origin}/projects?category=Experiments&view=index`)
    const interrupted = evaluate<{
      afterFilterHidden: boolean
      afterFilterOpen: boolean
      afterViewBoardVisible: boolean
      strandedInert: number
      animations: number
    }>(`(async () => {
      const pause = ${wait}; const click = ${click}; ${pointer}
      const record = document.getElementById('reading-list');
      const summary = record.querySelector('summary');
      click(summary);
      await pause(240);
      click(summary);
      await pause(40);
      click(document.querySelector('[data-editorial-filter="Software"]'));
      await pause(260);
      const afterFilterHidden = record.hidden;
      const afterFilterOpen = record.open;
      click(document.querySelector('[data-view-toggle]'));
      await pause(300);
      return {
        afterFilterHidden,
        afterFilterOpen,
        afterViewBoardVisible: !document.querySelector('[data-board]').hidden,
        strandedInert: document.querySelectorAll('[inert]').length,
        animations: document.getAnimations().length,
      };
    })()`)
    expect(interrupted).toEqual({
      afterFilterHidden: true,
      afterFilterOpen: false,
      afterViewBoardVisible: true,
      strandedInert: 0,
      animations: 0,
    })
  })

  test('opening Reading List during Experiments board->index entry preserves sibling rect and opacity without jump', () => {
    browser('open', `${origin}/projects?category=Experiments`)
    const result = evaluate<{
      before: { top: number; opacity: number }
      after0: { top: number; opacity: number }
      revBefore: { top: number; opacity: number }
      revAfter0: { top: number; opacity: number }
      settled: {
        open: boolean
        expanded: string | null
        inert: boolean
        nextOpacity: number
        anims: number
        filterPressed: string | null
        linkFocusable: boolean
      }
    }>(`(async () => {
      const pause = ${wait}; const click = ${click}; ${pointer}
      const effOp = el => {
        let op = 1;
        for (let cur = el; cur; cur = cur.parentElement) op *= Number(getComputedStyle(cur).opacity);
        return Math.round(op * 1000) / 1000;
      };
      const toggle = document.querySelector('[data-view-toggle]');
      click(toggle);
      await pause(85);
      const record = document.getElementById('reading-list');
      const summary = record.querySelector('summary');
      const content = [...record.children].find(c => c !== summary);
      const nextRow = document.getElementById('nextjs-leaflet');
      const before = {
        top: Math.round(nextRow.getBoundingClientRect().top * 100) / 100,
        opacity: effOp(nextRow),
      };
      click(summary);
      const after0 = {
        top: Math.round(nextRow.getBoundingClientRect().top * 100) / 100,
        opacity: effOp(nextRow),
      };
      // Rapid reversal mid-open -> close -> open to verify ownership continuity
      await pause(45);
      const revBefore = {
        top: Math.round(nextRow.getBoundingClientRect().top * 100) / 100,
        opacity: effOp(nextRow),
      };
      click(summary);
      const revAfter0 = {
        top: Math.round(nextRow.getBoundingClientRect().top * 100) / 100,
        opacity: effOp(nextRow),
      };
      await pause(40);
      click(summary);
      await pause(280);
      const link = content.querySelector('a');
      link?.focus();
      const filterBtn = document.querySelector('[data-editorial-filter="Experiments"]');
      return {
        before,
        after0,
        revBefore,
        revAfter0,
        settled: {
          open: record.open,
          expanded: summary.getAttribute('aria-expanded'),
          inert: content.inert,
          nextOpacity: effOp(nextRow),
          anims: document.getAnimations().length,
          filterPressed: filterBtn?.getAttribute('aria-pressed') ?? null,
          linkFocusable: document.activeElement === link && (link?.getBoundingClientRect().height ?? 0) > 0,
        },
      };
    })()`)

    // Precondition: next row was actually mid-entry (partially faded) when disclosure opened
    expect(result.before.opacity).toBeLessThan(0.85)
    expect(Math.abs(result.after0.top - result.before.top)).toBeLessThanOrEqual(0.75)
    expect(Math.abs(result.after0.opacity - result.before.opacity)).toBeLessThanOrEqual(0.05)
    expect(Math.abs(result.revAfter0.top - result.revBefore.top)).toBeLessThanOrEqual(1)
    expect(Math.abs(result.revAfter0.opacity - result.revBefore.opacity)).toBeLessThanOrEqual(0.05)
    expect(result.settled).toEqual({
      open: true,
      expanded: 'true',
      inert: false,
      nextOpacity: 1,
      anims: 0,
      filterPressed: 'true',
      linkFocusable: true,
    })
  })

  test('returning to index before departing ghost finishes preserves disclosure clip, rect, and opacity then settles interactive', () => {
    browser('open', `${origin}/projects?category=Experiments&view=index`)
    const result = evaluate<{
      ghostState: { clipPath: string; clipBottom: number; top: number; effOpacity: number } | null
      returnFrame0: { clipPath: string; clipBottom: number; top: number; effOpacity: number }
      secondGhostClip: number | null
      secondReturnClip: number
      settled: {
        open: boolean
        expanded: string | null
        clipPath: string
        opacity: number
        inert: boolean
        ariaHidden: string | null
        anims: number
        filterPressed: string | null
        linkFocusable: boolean
      }
    }>(`(async () => {
      const pause = ${wait}; const click = ${click}; ${pointer}
      const parseClipBottom = (clip, h) => {
        const m = clip.match(/^inset\\(([^)]+)\\)/);
        if (!m) return 0;
        const p = m[1].trim().split(/\\s+/);
        const raw = p.length === 1 ? p[0] : p.length === 2 ? p[0] : p[2];
        const v = parseFloat(raw);
        return raw.endsWith('%') ? (v / 100) * h : v;
      };
      const effOp = el => {
        let op = 1;
        for (let cur = el; cur; cur = cur.parentElement) op *= Number(getComputedStyle(cur).opacity);
        return Math.round(op * 1000) / 1000;
      };
      const sampleContent = el => {
        const rect = el.getBoundingClientRect();
        const clipPath = getComputedStyle(el).clipPath;
        return {
          clipPath,
          clipBottom: Math.round(parseClipBottom(clipPath, rect.height) * 100) / 100,
          top: Math.round(rect.top * 100) / 100,
          effOpacity: effOp(el),
        };
      };
      const toggle = document.querySelector('[data-view-toggle]');
      const record = document.getElementById('reading-list');
      const summary = record.querySelector('summary');
      const content = [...record.children].find(c => c !== summary);
      click(summary);
      await pause(45);
      click(toggle); // index -> board
      await pause(35); // before 90ms departing ghost finishes
      const ghostLayer = document.querySelector('[data-motion-ghost-layer]');
      const ghostContent = ghostLayer ? ghostLayer.querySelector('details > div') : null;
      const ghostState = ghostContent ? sampleContent(ghostContent) : null;
      click(toggle); // board -> index
      const returnFrame0 = sampleContent(content);

      // Rapid second bounce while retarget clip is still active
      await pause(35);
      click(toggle); // index -> board
      await pause(25);
      const ghostLayer2 = document.querySelector('[data-motion-ghost-layer]');
      const ghostContent2 = ghostLayer2 ? ghostLayer2.querySelector('details > div') : null;
      const secondGhostClip = ghostContent2 ? sampleContent(ghostContent2).clipBottom : null;
      click(toggle); // board -> index
      const secondReturnClip = sampleContent(content).clipBottom;

      await pause(260);
      const link = content.querySelector('a');
      link?.focus();
      const filterBtn = document.querySelector('[data-editorial-filter="Experiments"]');
      return {
        ghostState,
        returnFrame0,
        secondGhostClip,
        secondReturnClip,
        settled: {
          open: record.open,
          expanded: summary.getAttribute('aria-expanded'),
          clipPath: getComputedStyle(content).clipPath,
          opacity: Math.round(effOp(content) * 1000) / 1000,
          inert: content.inert,
          ariaHidden: content.getAttribute('aria-hidden'),
          anims: document.getAnimations().length,
          filterPressed: filterBtn?.getAttribute('aria-pressed') ?? null,
          linkFocusable: document.activeElement === link && (link?.getBoundingClientRect().height ?? 0) > 0,
        },
      };
    })()`)

    expect(result.ghostState).not.toBeNull()
    expect(result.ghostState!.clipBottom).toBeGreaterThan(10)
    expect(result.returnFrame0.clipPath).not.toBe('none')
    expect(Math.abs(result.returnFrame0.clipBottom - result.ghostState!.clipBottom)).toBeLessThanOrEqual(2)
    expect(Math.abs(result.returnFrame0.top - result.ghostState!.top)).toBeLessThanOrEqual(1.5)
    expect(Math.abs(result.returnFrame0.effOpacity - result.ghostState!.effOpacity)).toBeLessThanOrEqual(0.06)
    if (result.secondGhostClip !== null && result.secondGhostClip > 2) {
      expect(Math.abs(result.secondReturnClip - result.secondGhostClip)).toBeLessThanOrEqual(2)
    }
    expect(result.settled).toEqual({
      open: true,
      expanded: 'true',
      clipPath: 'none',
      opacity: 1,
      inert: false,
      ariaHidden: null,
      anims: 0,
      filterPressed: 'true',
      linkFocusable: true,
    })
  })
})
