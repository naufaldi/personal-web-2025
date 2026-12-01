import { beforeEach, describe, expect, test } from 'bun:test'

const origin = process.env.MOTION_TEST_ORIGIN ?? 'http://127.0.0.1:4345'

function browser(...args: string[]) {
  const result = Bun.spawnSync(['agent-browser', '--session', 'faldi-pr-c-motion', ...args], { stdout: 'pipe', stderr: 'pipe' })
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
const keyClick = `(el)=>el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:0}))`
const wait = `(ms)=>new Promise(resolve=>setTimeout(resolve,ms))`

describe('collection view and filter motion (#79, #80)', () => {
  beforeEach(() => {
    browser('set', 'media', 'light')
    browser('set', 'viewport', '1440', '900')
  })

  test('#79 Projects Open index and Back to collection use coordinated bounded motion with stationary toolbar', () => {
    browser('open', `${origin}/projects`)
    const result = evaluate<{
      immediate: {
        indexVisible: boolean
        boardHidden: boolean
        urlHasIndex: boolean
        expanded: string | null
        focusedHeading: boolean
        headerDelta: number
        controlsDelta: number
        ghostCount: number
        ghostInert: boolean
        ghostAriaHidden: string | null
        ghostIds: number
        ghostDuration: number
        incomingCount: number
        incomingEasings: string[]
        incomingDurations: number[]
        incomingDelays: number[]
        maxEndMs: number
      }
      settled: {
        ghostCount: number
        inertCount: number
        animations: number
      }
      backImmediate: {
        boardVisible: boolean
        indexHidden: boolean
        ghostCount: number
        ghostRowsCloned: number
        boardAnimated: boolean
        boardDuration: number
        maxEndMs: number
      }
      backSettled: {
        ghostCount: number
        inertCount: number
        animations: number
      }
    }>(`(async () => {
      const click = ${click};
      const settle = async () => {
        await Promise.allSettled(document.getAnimations().map(animation => animation.finished));
        await new Promise(requestAnimationFrame);
      };
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      ${pointer}
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true }));
      const headerBefore = document.querySelector('.collection-header').getBoundingClientRect().top;
      const controlsBefore = document.querySelector('.editorial-controls').getBoundingClientRect().top;
      const toggle = document.querySelector('[data-view-toggle]');
      click(toggle);
      const ghostLayer = document.querySelector('[data-motion-ghost-layer]');
      const ghostAnims = ghostLayer ? ghostLayer.getAnimations() : [];
      const dir = document.querySelector('[data-directory]');
      const incomingAnims = dir.getAnimations({ subtree: true });
      const timingOf = (a) => a.effect.getTiming();
      const immediate = {
        indexVisible: !dir.hidden,
        boardHidden: document.querySelector('[data-board]').hidden,
        urlHasIndex: location.search.includes('view=index'),
        expanded: toggle.getAttribute('aria-expanded'),
        focusedHeading: document.activeElement === dir.querySelector('h2'),
        headerDelta: Math.abs(document.querySelector('.collection-header').getBoundingClientRect().top - headerBefore),
        controlsDelta: Math.abs(document.querySelector('.editorial-controls').getBoundingClientRect().top - controlsBefore),
        ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
        ghostInert: Boolean(ghostLayer?.inert),
        ghostAriaHidden: ghostLayer?.getAttribute('aria-hidden') ?? null,
        ghostIds: ghostLayer ? ghostLayer.querySelectorAll('[id]').length + (ghostLayer.hasAttribute('id') ? 1 : 0) : -1,
        ghostDuration: ghostAnims[0] ? Number(timingOf(ghostAnims[0]).duration) : 0,
        incomingCount: incomingAnims.length,
        incomingEasings: [...new Set(incomingAnims.map(a => timingOf(a).easing))],
        incomingDurations: [...new Set(incomingAnims.map(a => Number(timingOf(a).duration)))],
        incomingDelays: incomingAnims.map(a => Number(timingOf(a).delay)).sort((a, b) => a - b),
        maxEndMs: Math.max(0, ...document.getAnimations().map(a => Number(timingOf(a).delay) + Number(timingOf(a).duration))),
      };
      await settle();
      const settled = {
        ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
        inertCount: document.querySelectorAll('[inert]').length,
        animations: document.getAnimations().length,
      };
      click(toggle);
      const backGhost = document.querySelector('[data-motion-ghost-layer]');
      const board = document.querySelector('[data-board]');
      const boardAnims = board.getAnimations();
      const backImmediate = {
        boardVisible: !board.hidden,
        indexHidden: dir.hidden,
        ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
        ghostRowsCloned: backGhost ? backGhost.querySelectorAll('details').length : 0,
        boardAnimated: boardAnims.length === 1,
        boardDuration: boardAnims[0] ? Number(timingOf(boardAnims[0]).duration) : 0,
        maxEndMs: Math.max(0, ...document.getAnimations().map(a => Number(timingOf(a).delay) + Number(timingOf(a).duration))),
      };
      await settle();
      const backSettled = {
        ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
        inertCount: document.querySelectorAll('[inert]').length,
        animations: document.getAnimations().length,
      };
      return { immediate, settled, backImmediate, backSettled };
    })()`)

    expect(result.immediate.indexVisible).toBe(true)
    expect(result.immediate.boardHidden).toBe(true)
    expect(result.immediate.urlHasIndex).toBe(true)
    expect(result.immediate.expanded).toBe('true')
    expect(result.immediate.focusedHeading).toBe(true)
    expect(result.immediate.headerDelta).toBeLessThanOrEqual(1)
    expect(result.immediate.controlsDelta).toBeLessThanOrEqual(1)
    expect(result.immediate.ghostCount).toBe(1)
    expect(result.immediate.ghostInert).toBe(true)
    expect(result.immediate.ghostAriaHidden).toBe('true')
    expect(result.immediate.ghostIds).toBe(0)
    expect(result.immediate.ghostDuration).toBe(90)
    expect(result.immediate.incomingCount).toBeGreaterThanOrEqual(4)
    expect(result.immediate.incomingCount).toBeLessThanOrEqual(10)
    expect(new Set(result.immediate.incomingDelays).size).toBeLessThanOrEqual(4)
    expect(result.immediate.incomingEasings).toEqual(['cubic-bezier(0.45, 0, 0.25, 1)'])
    expect(result.immediate.incomingDurations).toEqual([180])
    expect(result.immediate.maxEndMs).toBeLessThanOrEqual(300)
    expect(result.settled).toEqual({ ghostCount: 0, inertCount: 0, animations: 0 })

    expect(result.backImmediate.boardVisible).toBe(true)
    expect(result.backImmediate.indexHidden).toBe(true)
    expect(result.backImmediate.ghostCount).toBe(1)
    expect(result.backImmediate.ghostRowsCloned).toBeLessThanOrEqual(8)
    expect(result.backImmediate.boardAnimated).toBe(true)
    expect(result.backImmediate.boardDuration).toBe(180)
    expect(result.backImmediate.maxEndMs).toBeLessThanOrEqual(300)
    expect(result.backSettled).toEqual({ ghostCount: 0, inertCount: 0, animations: 0 })
  })

  test('#79 About profile/index switch animates actual About index content without data-record', () => {
    browser('open', `${origin}/about`)
    const result = evaluate<{
      records: number
      incomingCount: number
      ghostCount: number
      maxEndMs: number
      backBoardAnimated: boolean
      settledGhosts: number
    }>(`(async () => {
      const pause = ${wait}; const click = ${click}; ${pointer}
      const toggle = document.querySelector('[data-view-toggle]');
      const dir = document.querySelector('[data-directory]');
      const board = document.querySelector('[data-board]');
      const timingOf = (a) => a.effect.getTiming();
      click(toggle);
      const incomingCount = dir.getAnimations({ subtree: true }).length;
      const ghostCount = document.querySelectorAll('[data-motion-ghost-layer]').length;
      const maxEndMs = Math.max(0, ...document.getAnimations().map(a => Number(timingOf(a).delay) + Number(timingOf(a).duration)));
      await pause(340);
      click(toggle);
      const backBoardAnimated = board.getAnimations().length === 1;
      await pause(340);
      return {
        records: document.querySelectorAll('[data-record]').length,
        incomingCount,
        ghostCount,
        maxEndMs,
        backBoardAnimated,
        settledGhosts: document.querySelectorAll('[data-motion-ghost-layer]').length,
      };
    })()`)

    expect(result.records).toBe(0)
    expect(result.incomingCount).toBe(3)
    expect(result.ghostCount).toBe(1)
    expect(result.maxEndMs).toBeLessThanOrEqual(300)
    expect(result.backBoardAnimated).toBe(true)
    expect(result.settledGhosts).toBe(0)
  })

  test('#80 Projects index Software -> Experiments -> Software sequence, re-select no-op, and rapid reversal', () => {
    browser('open', `${origin}/projects?view=index`)
    const result = evaluate<{
      directLoadAnimations: number
      allToSoftwarePersistingOpacity: number[]
      softToExp: {
        selected: string | null
        urlCategory: string | null
        ghostCount: number
        ghostIds: number
        ghostDuration: number
        incomingCount: number
        incomingDurations: number[]
        incomingEasings: string[]
        maxEndMs: number
      }
      reselectAnimations: number
      reselectGhosts: number
      rapidReversal: {
        selected: string | null
        urlCategory: string | null
        ghostCount: number
        inertCount: number
        strandedOpacity: number
      }
    }>(`(async () => {
      const pause = ${wait}; const click = ${click}; ${pointer}
      const timingOf = (a) => a.effect.getTiming();
      const directLoadAnimations = document.getAnimations().length;
      const softwareBtn = document.querySelector('[data-editorial-filter="Software"]');
      const experimentsBtn = document.querySelector('[data-editorial-filter="Experiments"]');
      const dir = document.querySelector('[data-directory]');

      // All -> Software: surviving Software rows stay steady (opacity 1, not reset to 0)
      click(softwareBtn);
      const survivingOpacities = [...dir.querySelectorAll('[data-record]:not([hidden])')]
        .slice(0, 3)
        .map(el => Number(getComputedStyle(el).opacity));
      await pause(340);

      // Re-select Software: no replay
      click(softwareBtn);
      const reselectAnimations = document.getAnimations().length;
      const reselectGhosts = document.querySelectorAll('[data-motion-ghost-layer]').length;

      // Software -> Experiments
      click(experimentsBtn);
      const ghostLayer = document.querySelector('[data-motion-ghost-layer]');
      const ghostAnims = ghostLayer ? ghostLayer.getAnimations() : [];
      const incomingAnims = dir.getAnimations({ subtree: true });
      const softToExp = {
        selected: document.querySelector('[data-editorial-filter][aria-pressed="true"]')?.textContent ?? null,
        urlCategory: new URLSearchParams(location.search).get('category'),
        ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
        ghostIds: ghostLayer ? ghostLayer.querySelectorAll('[id]').length : -1,
        ghostDuration: ghostAnims[0] ? Number(timingOf(ghostAnims[0]).duration) : 0,
        incomingCount: incomingAnims.length,
        incomingDurations: [...new Set(incomingAnims.map(a => Number(timingOf(a).duration)))],
        incomingEasings: [...new Set(incomingAnims.map(a => timingOf(a).easing))],
        maxEndMs: Math.max(0, ...document.getAnimations().map(a => Number(timingOf(a).delay) + Number(timingOf(a).duration))),
      };
      await pause(340);

      // Rapid reversal mid-animation: Software -> Experiments -> Software
      click(softwareBtn);
      await pause(30);
      click(experimentsBtn);
      await pause(30);
      click(softwareBtn);
      await pause(340);
      const visibleRecords = [...dir.querySelectorAll('[data-record]:not([hidden])')];
      const rapidReversal = {
        selected: document.querySelector('[data-editorial-filter][aria-pressed="true"]')?.textContent ?? null,
        urlCategory: new URLSearchParams(location.search).get('category'),
        ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
        inertCount: document.querySelectorAll('[inert]').length,
        strandedOpacity: visibleRecords.filter(el => Number(getComputedStyle(el).opacity) < 0.99).length,
      };
      return { directLoadAnimations, allToSoftwarePersistingOpacity: survivingOpacities, softToExp, reselectAnimations, reselectGhosts, rapidReversal };
    })()`)

    expect(result.directLoadAnimations).toBe(0)
    expect(result.allToSoftwarePersistingOpacity.every(op => op >= 0.99)).toBe(true)
    expect(result.reselectAnimations).toBe(0)
    expect(result.reselectGhosts).toBe(0)
    expect(result.softToExp.selected).toBe('Experiments')
    expect(result.softToExp.urlCategory).toBe('Experiments')
    expect(result.softToExp.ghostCount).toBe(1)
    expect(result.softToExp.ghostIds).toBe(0)
    expect(result.softToExp.ghostDuration).toBe(90)
    expect(result.softToExp.incomingCount).toBeLessThanOrEqual(8)
    expect(result.softToExp.incomingCount).toBeGreaterThan(0)
    expect(result.softToExp.incomingDurations).toEqual([160])
    expect(result.softToExp.incomingEasings).toEqual(['cubic-bezier(0.45, 0, 0.25, 1)'])
    expect(result.softToExp.maxEndMs).toBeLessThanOrEqual(300)
    expect(result.rapidReversal).toEqual({
      selected: 'Software',
      urlCategory: 'Software',
      ghostCount: 0,
      inertCount: 0,
      strandedOpacity: 0,
    })
  })

  test('#79/#80 Writing long list stays bounded and Community empty featured board transitions cleanly', () => {
    browser('open', `${origin}/blogs?view=index`)
    const writing = evaluate<{ totalRecords: number; incomingCount: number; distinctDelays: number; ghostRows: number }>(`(async () => {
      const pause = ${wait}; const click = ${click}; ${pointer}
      const timingOf = (a) => a.effect.getTiming();
      const totalRecords = document.querySelectorAll('[data-record]').length;
      click(document.querySelector('[data-editorial-filter="Technical"]'));
      await pause(340);
      click(document.querySelector('[data-editorial-filter="Ideas"]'));
      const anims = document.querySelector('[data-directory]').getAnimations({ subtree: true });
      const incomingCount = anims.length;
      const distinctDelays = new Set(anims.map(a => Number(timingOf(a).delay))).size;
      const ghostLayer = document.querySelector('[data-motion-ghost-layer]');
      const ghostRows = ghostLayer ? ghostLayer.querySelectorAll('details').length : 0;
      await pause(340);
      return { totalRecords, incomingCount, distinctDelays, ghostRows };
    })()`)
    expect(writing.totalRecords).toBeGreaterThan(20)
    expect(writing.incomingCount).toBeLessThanOrEqual(8)
    expect(writing.distinctDelays).toBeLessThanOrEqual(3)
    expect(writing.ghostRows).toBeLessThanOrEqual(8)

    browser('open', `${origin}/speaker`)
    const community = evaluate<{ emptyVisible: boolean; emptyAnimated: boolean; backGhostsCleared: boolean }>(`(async () => {
      const pause = ${wait}; const click = ${click}; ${pointer}
      // Find a filter button that produces an empty featured board while index matches exist
      const buttons = [...document.querySelectorAll('[data-editorial-filter]')];
      let emptyBtn = null;
      for (const btn of buttons) {
        const cat = btn.dataset.editorialFilter;
        if (cat === 'All') continue;
        const featuredMatch = [...document.querySelectorAll('[data-feature-category]')].some(el => el.dataset.featureCategory.split('|').includes(cat));
        const recordMatch = [...document.querySelectorAll('[data-record]')].some(el => el.dataset.category.split('|').includes(cat));
        if (!featuredMatch && recordMatch) { emptyBtn = btn; break; }
      }
      if (!emptyBtn) return { emptyVisible: false, emptyAnimated: false, backGhostsCleared: false };
      click(emptyBtn);
      const empty = document.querySelector('[data-empty]');
      const emptyVisible = !empty.hidden;
      const emptyAnimated = empty.getAnimations().length > 0;
      await pause(340);
      click(document.querySelector('[data-editorial-filter="All"]'));
      await pause(340);
      return { emptyVisible, emptyAnimated, backGhostsCleared: document.querySelectorAll('[data-motion-ghost-layer]').length === 0 };
    })()`)
    expect(community).toEqual({ emptyVisible: true, emptyAnimated: true, backGhostsCleared: true })
  })

  test('keyboard and reduced-motion switches stay immediate with zero ghosts and zero measurements', () => {
    browser('open', `${origin}/projects`)
    const keyboard = evaluate<{ viewAnims: number; viewGhosts: number; filterAnims: number; filterGhosts: number; rects: number; styles: number }>(`(() => {
      const keyClick = ${keyClick};
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
      const origRect = Element.prototype.getBoundingClientRect;
      const origStyle = window.getComputedStyle;
      let rects = 0; let styles = 0;
      Element.prototype.getBoundingClientRect = function() { rects++; return origRect.apply(this, arguments); };
      Object.defineProperty(window, 'getComputedStyle', { configurable: true, value: function() { styles++; return origStyle.apply(this, arguments); } });
      try {
        keyClick(document.querySelector('[data-view-toggle]'));
        const viewAnims = document.getAnimations().length;
        const viewGhosts = document.querySelectorAll('[data-motion-ghost-layer]').length;
        keyClick(document.querySelector('[data-editorial-filter="Software"]'));
        const filterAnims = document.getAnimations().length;
        const filterGhosts = document.querySelectorAll('[data-motion-ghost-layer]').length;
        return { viewAnims, viewGhosts, filterAnims, filterGhosts, rects, styles };
      } finally {
        Element.prototype.getBoundingClientRect = origRect;
        Object.defineProperty(window, 'getComputedStyle', { configurable: true, value: origStyle });
      }
    })()`)
    expect(keyboard).toEqual({ viewAnims: 0, viewGhosts: 0, filterAnims: 0, filterGhosts: 0, rects: 0, styles: 0 })

    browser('set', 'media', 'light', 'reduced-motion')
    browser('open', `${origin}/projects`)
    const reduced = evaluate<{ viewAnims: number; viewGhosts: number; filterAnims: number; filterGhosts: number; rects: number; styles: number }>(`(() => {
      const click = ${click}; ${pointer}
      const origRect = Element.prototype.getBoundingClientRect;
      const origStyle = window.getComputedStyle;
      let rects = 0; let styles = 0;
      Element.prototype.getBoundingClientRect = function() { rects++; return origRect.apply(this, arguments); };
      Object.defineProperty(window, 'getComputedStyle', { configurable: true, value: function() { styles++; return origStyle.apply(this, arguments); } });
      try {
        click(document.querySelector('[data-view-toggle]'));
        const viewAnims = document.getAnimations().length;
        const viewGhosts = document.querySelectorAll('[data-motion-ghost-layer]').length;
        click(document.querySelector('[data-editorial-filter="Experiments"]'));
        const filterAnims = document.getAnimations().length;
        const filterGhosts = document.querySelectorAll('[data-motion-ghost-layer]').length;
        return { viewAnims, viewGhosts, filterAnims, filterGhosts, rects, styles };
      } finally {
        Element.prototype.getBoundingClientRect = origRect;
        Object.defineProperty(window, 'getComputedStyle', { configurable: true, value: origStyle });
      }
    })()`)
    expect(reduced).toEqual({ viewAnims: 0, viewGhosts: 0, filterAnims: 0, filterGhosts: 0, rects: 0, styles: 0 })
  })

  test('mid-transition view reversal, compact layout, Books/Manhwa/Community filters, and zero-measurement search', () => {
    // 1. Mid-transition view reversal on Projects
    browser('open', `${origin}/projects`)
    const reversal = evaluate<{
      boardHidden: boolean
      indexVisible: boolean
      urlHasIndex: boolean
      focusedHeading: boolean
      ghostCount: number
      inertCount: number
    }>(`(async () => {
      const pause = ${wait}; const click = ${click}; ${pointer}
      const toggle = document.querySelector('[data-view-toggle]');
      click(toggle); await pause(35);
      click(toggle); await pause(35);
      click(toggle); await pause(340);
      const dir = document.querySelector('[data-directory]');
      return {
        boardHidden: document.querySelector('[data-board]').hidden,
        indexVisible: !dir.hidden,
        urlHasIndex: location.search.includes('view=index'),
        focusedHeading: document.activeElement === dir.querySelector('h2'),
        ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
        inertCount: document.querySelectorAll('[inert]').length,
      };
    })()`)
    expect(reversal).toEqual({
      boardHidden: true,
      indexVisible: true,
      urlHasIndex: true,
      focusedHeading: true,
      ghostCount: 0,
      inertCount: 0,
    })

    // 2. Community Ambassador roles <-> Hosted events in index + Books/Manhwa Reading <-> Recommended
    for (const [path, first, second] of [
      ['/speaker?view=index', 'Ambassador roles', 'Hosted events'],
      ['/book?view=index', 'Reading', 'Recommended'],
      ['/manhwa?view=index', 'Reading', 'Recommended'],
    ] as const) {
      browser('open', `${origin}${path}`)
      const cross = evaluate<{
        selected: string | null
        ghostCountDuring: number
        enteringCount: number
        maxEndMs: number
        settledGhosts: number
        settledInert: number
      }>(`(async () => {
        const pause = ${wait}; const click = ${click}; ${pointer}
        const timingOf = (a) => a.effect.getTiming();
        click(document.querySelector('[data-editorial-filter=${JSON.stringify(first)}]'));
        await pause(340);
        click(document.querySelector('[data-editorial-filter=${JSON.stringify(second)}]'));
        const ghostCountDuring = document.querySelectorAll('[data-motion-ghost-layer]').length;
        const dirAnims = document.querySelector('[data-directory]').getAnimations({ subtree: true });
        const enteringCount = dirAnims.filter(a => Number(timingOf(a).delay) > 0).length;
        const maxEndMs = Math.max(0, ...document.getAnimations().map(a => Number(timingOf(a).delay) + Number(timingOf(a).duration)));
        await pause(340);
        return {
          selected: document.querySelector('[data-editorial-filter][aria-pressed="true"]')?.textContent ?? null,
          ghostCountDuring,
          enteringCount,
          maxEndMs,
          settledGhosts: document.querySelectorAll('[data-motion-ghost-layer]').length,
          settledInert: document.querySelectorAll('[inert]').length,
        };
      })()`)
      expect({ path, ...cross }).toEqual({
        path,
        selected: second,
        ghostCountDuring: 1,
        enteringCount: cross.enteringCount,
        maxEndMs: cross.maxEndMs,
        settledGhosts: 0,
        settledInert: 0,
      })
      expect(cross.enteringCount).toBeGreaterThan(0)
      expect(cross.enteringCount).toBeLessThanOrEqual(8)
      expect(cross.maxEndMs).toBeLessThanOrEqual(300)
    }

    // 3. Compact viewport (390x844) + touch pointer
    browser('set', 'viewport', '390', '844')
    browser('open', `${origin}/projects`)
    const compact = evaluate<{
      overflow: boolean
      viewGhost: number
      filterGhost: number
      settledGhosts: number
      selected: string | null
    }>(`(async () => {
      const pause = ${wait}; const click = ${click};
      document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
      click(document.querySelector('[data-view-toggle]'));
      const viewGhost = document.querySelectorAll('[data-motion-ghost-layer]').length;
      await pause(340);
      click(document.querySelector('[data-editorial-filter="Software"]'));
      await pause(340);
      click(document.querySelector('[data-editorial-filter="Experiments"]'));
      const filterGhost = document.querySelectorAll('[data-motion-ghost-layer]').length;
      await pause(340);
      return {
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        viewGhost,
        filterGhost,
        settledGhosts: document.querySelectorAll('[data-motion-ghost-layer]').length,
        selected: document.querySelector('[data-editorial-filter][aria-pressed="true"]')?.textContent ?? null,
      };
    })()`)
    expect(compact).toEqual({
      overflow: false,
      viewGhost: 1,
      filterGhost: 1,
      settledGhosts: 0,
      selected: 'Experiments',
    })

    // 4. Writing search typing does zero layout measurement and zero animations
    browser('set', 'viewport', '1440', '900')
    browser('open', `${origin}/blogs`)
    const searchCheck = evaluate<{ rects: number; styles: number; animations: number; ghosts: number }>(`(() => {
      const input = document.querySelector('[data-archive-search]');
      const origRect = Element.prototype.getBoundingClientRect;
      const origStyle = window.getComputedStyle;
      let rects = 0; let styles = 0;
      Element.prototype.getBoundingClientRect = function() { rects++; return origRect.apply(this, arguments); };
      Object.defineProperty(window, 'getComputedStyle', { configurable: true, value: function() { styles++; return origStyle.apply(this, arguments); } });
      try {
        input.focus(); input.value = 'react'; input.dispatchEvent(new Event('input', { bubbles: true }));
        return { rects, styles, animations: document.getAnimations().length, ghosts: document.querySelectorAll('[data-motion-ghost-layer]').length };
      } finally {
        Element.prototype.getBoundingClientRect = origRect;
        Object.defineProperty(window, 'getComputedStyle', { configurable: true, value: origStyle });
      }
    })()`)
    expect(searchCheck).toEqual({ rects: 0, styles: 0, animations: 0, ghosts: 0 })
  })

  test('P1: outgoing ghosts stay renderable in views and filters without exposing hidden descendants', () => {
    browser('set', 'viewport', '1440', '900')
    browser('open', `${origin}/projects`)
    const result = evaluate<{
      boardToIndex: { cloneCount: number; allRenderable: boolean; hiddenDescendantsCount: number; allHiddenDescendantsNone: boolean }
      filteredBoardToIndex: { cloneCount: number; allRenderable: boolean; hiddenDescendantsCount: number; allHiddenDescendantsNone: boolean }
      indexToBoard: { cloneCount: number; allRenderable: boolean; allHiddenDescendantsNone: boolean }
      softToExp: { cloneCount: number; allRenderable: boolean; allHiddenDescendantsNone: boolean }
      expToSoft: { cloneCount: number; allRenderable: boolean; allHiddenDescendantsNone: boolean }
      settled: { ghostCount: number; inertCount: number; animations: number }
    }>(`(async () => {
      const pause = ${wait}; const click = ${click}; ${pointer}
      const toggle = document.querySelector('[data-view-toggle]');
      const softwareBtn = document.querySelector('[data-editorial-filter="Software"]');
      const experimentsBtn = document.querySelector('[data-editorial-filter="Experiments"]');
      const summarize = () => {
        const layer = document.querySelector('[data-motion-ghost-layer]');
        if (!layer) return { cloneCount: 0, allRenderable: false, hiddenDescendantsCount: 0, allHiddenDescendantsNone: true };
        const layerOp = Number(getComputedStyle(layer).opacity);
        const clones = [];
        for (const ch of layer.children) {
          if (ch.tagName === 'DIV' && ch.style.inset === '0px' && ch.children.length) clones.push(...ch.children);
          else clones.push(ch);
        }
        const rows = clones.map(c => {
          const cs = getComputedStyle(c); const r = c.getBoundingClientRect();
          const hiddenDesc = [...c.querySelectorAll('[hidden]')];
          return {
            ok: !c.hasAttribute('hidden') && cs.display !== 'none' && r.width > 0 && r.height > 0 && layerOp * Number(cs.opacity) > 0.05,
            hiddenCount: hiddenDesc.length,
            hiddenOk: hiddenDesc.every(h => getComputedStyle(h).display === 'none'),
          };
        });
        return {
          cloneCount: rows.length,
          allRenderable: rows.length > 0 && rows.every(r => r.ok),
          hiddenDescendantsCount: rows.reduce((s, r) => s + r.hiddenCount, 0),
          allHiddenDescendantsNone: rows.every(r => r.hiddenOk),
        };
      };
      click(toggle); await pause(30); const boardToIndex = summarize(); await pause(350);
      click(toggle); await pause(30); const indexToBoard = summarize(); await pause(350);
      click(softwareBtn); await pause(350);
      click(toggle); await pause(30); const filteredBoardToIndex = summarize(); await pause(350);
      click(experimentsBtn); await pause(30); const softToExp = summarize(); await pause(350);
      click(softwareBtn); await pause(30); const expToSoft = summarize(); await pause(350);
      return {
        boardToIndex, filteredBoardToIndex, indexToBoard, softToExp, expToSoft,
        settled: {
          ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
          inertCount: document.querySelectorAll('[inert]').length,
          animations: document.getAnimations().length,
        },
      };
    })()`)

    expect(result.boardToIndex.cloneCount).toBe(1)
    expect(result.boardToIndex.allRenderable).toBe(true)
    expect(result.boardToIndex.hiddenDescendantsCount).toBeGreaterThan(0)
    expect(result.boardToIndex.allHiddenDescendantsNone).toBe(true)

    expect(result.filteredBoardToIndex.cloneCount).toBe(1)
    expect(result.filteredBoardToIndex.allRenderable).toBe(true)
    expect(result.filteredBoardToIndex.hiddenDescendantsCount).toBeGreaterThan(result.boardToIndex.hiddenDescendantsCount)
    expect(result.filteredBoardToIndex.allHiddenDescendantsNone).toBe(true)

    expect(result.indexToBoard.cloneCount).toBeGreaterThanOrEqual(4)
    expect(result.indexToBoard.allRenderable).toBe(true)
    expect(result.indexToBoard.allHiddenDescendantsNone).toBe(true)

    expect(result.softToExp.cloneCount).toBeGreaterThan(0)
    expect(result.softToExp.allRenderable).toBe(true)
    expect(result.softToExp.allHiddenDescendantsNone).toBe(true)

    expect(result.expToSoft.cloneCount).toBeGreaterThan(0)
    expect(result.expToSoft.allRenderable).toBe(true)
    expect(result.expToSoft.allHiddenDescendantsNone).toBe(true)

    expect(result.settled).toEqual({ ghostCount: 0, inertCount: 0, animations: 0 })
  })

  test('P2: <=35ms view and filter reversals retarget from current on-screen opacity and position', () => {
    browser('set', 'viewport', '1440', '900')
    browser('open', `${origin}/projects`)
    const result = evaluate<{
      viewReversalBoard: { beforeOpacity: number; afterOpacity: number; beforeTop: number; afterTop: number; boardHidden: boolean; urlHasIndex: boolean; expanded: string | null; delays: number[] }
      viewReversalIndex: { beforeOpacity: number; afterOpacities: number[]; beforeTops: number[]; afterTops: number[]; indexVisible: boolean; urlHasIndex: boolean; focusedHeading: boolean; delays: number[] }
      filterReversal: { beforeOpacity: number; afterOpacities: number[]; beforeTops: number[]; afterTops: number[]; selected: string | null; urlCategory: string | null; delays: number[] }
      settled: { ghostCount: number; inertCount: number; animations: number; strandedOpacity: number }
    }>(`(async () => {
      const pause = ${wait}; const click = ${click}; ${pointer}
      const toggle = document.querySelector('[data-view-toggle]');
      const board = document.querySelector('[data-board]');
      const dir = document.querySelector('[data-directory]');
      const softwareBtn = document.querySelector('[data-editorial-filter="Software"]');
      const experimentsBtn = document.querySelector('[data-editorial-filter="Experiments"]');
      const timingOf = (a) => a.effect.getTiming();
      const ghosts = () => {
        const layer = document.querySelector('[data-motion-ghost-layer]');
        if (!layer) return [];
        const op = Number(getComputedStyle(layer).opacity);
        const list = [];
        for (const ch of layer.children) {
          if (ch.tagName === 'DIV' && ch.style.inset === '0px' && ch.children.length) list.push(...ch.children);
          else list.push(ch);
        }
        return list.map(c => ({ tag: c.tagName, opacity: op * Number(getComputedStyle(c).opacity), top: c.getBoundingClientRect().top }));
      };

      // board -> index -> board within 35ms
      click(toggle); await pause(30);
      const bBefore = ghosts()[0];
      click(toggle);
      const viewReversalBoard = {
        beforeOpacity: bBefore?.opacity ?? 0,
        afterOpacity: Number(getComputedStyle(board).opacity),
        beforeTop: bBefore?.top ?? -1,
        afterTop: board.getBoundingClientRect().top,
        boardHidden: board.hidden,
        urlHasIndex: location.search.includes('view=index'),
        expanded: toggle.getAttribute('aria-expanded'),
        delays: board.getAnimations().map(a => Number(timingOf(a).delay)),
      };
      await pause(350);

      // index -> board -> index within 35ms
      click(toggle); await pause(350);
      click(toggle); await pause(30);
      const iBefore = ghosts().filter(g => g.tag === 'DETAILS').slice(0, 3);
      click(toggle);
      const iRows = [...dir.querySelectorAll('[data-record]:not([hidden])')].slice(0, 3);
      const viewReversalIndex = {
        beforeOpacity: iBefore[0]?.opacity ?? 0,
        afterOpacities: iRows.map(el => Number(getComputedStyle(el).opacity)),
        beforeTops: iBefore.map(g => g.top),
        afterTops: iRows.map(el => el.getBoundingClientRect().top),
        indexVisible: !dir.hidden,
        urlHasIndex: location.search.includes('view=index'),
        focusedHeading: document.activeElement === dir.querySelector('h2'),
        delays: iRows.flatMap(el => el.getAnimations().map(a => Number(timingOf(a).delay))),
      };
      await pause(350);

      // Software -> Experiments -> Software within 35ms
      click(softwareBtn); await pause(350);
      click(experimentsBtn); await pause(30);
      const fBefore = ghosts().slice(0, 3);
      click(softwareBtn);
      const fRows = [...dir.querySelectorAll('[data-record]:not([hidden])')].slice(0, 3);
      const filterReversal = {
        beforeOpacity: fBefore[0]?.opacity ?? 0,
        afterOpacities: fRows.map(el => Number(getComputedStyle(el).opacity)),
        beforeTops: fBefore.map(g => g.top),
        afterTops: fRows.map(el => el.getBoundingClientRect().top),
        selected: document.querySelector('[data-editorial-filter][aria-pressed="true"]')?.textContent ?? null,
        urlCategory: new URLSearchParams(location.search).get('category'),
        delays: fRows.flatMap(el => el.getAnimations().map(a => Number(timingOf(a).delay))),
      };
      await pause(350);

      const visibleAfter = [...dir.querySelectorAll('[data-record]:not([hidden])')];
      return {
        viewReversalBoard, viewReversalIndex, filterReversal,
        settled: {
          ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
          inertCount: document.querySelectorAll('[inert]').length,
          animations: document.getAnimations().length,
          strandedOpacity: visibleAfter.filter(el => Number(getComputedStyle(el).opacity) < 0.99).length,
        },
      };
    })()`)

    expect(result.viewReversalBoard.boardHidden).toBe(false)
    expect(result.viewReversalBoard.urlHasIndex).toBe(false)
    expect(result.viewReversalBoard.expanded).toBe('false')
    expect(result.viewReversalBoard.beforeOpacity).toBeGreaterThan(0.1)
    expect(Math.abs(result.viewReversalBoard.afterOpacity - result.viewReversalBoard.beforeOpacity)).toBeLessThan(0.08)
    expect(Math.abs(result.viewReversalBoard.afterTop - result.viewReversalBoard.beforeTop)).toBeLessThanOrEqual(1)
    expect(result.viewReversalBoard.delays.every(d => d === 0)).toBe(true)

    expect(result.viewReversalIndex.indexVisible).toBe(true)
    expect(result.viewReversalIndex.urlHasIndex).toBe(true)
    expect(result.viewReversalIndex.focusedHeading).toBe(true)
    expect(result.viewReversalIndex.beforeOpacity).toBeGreaterThan(0.1)
    expect(result.viewReversalIndex.afterOpacities.length).toBe(3)
    for (let i = 0; i < 3; i++) {
      expect(Math.abs(result.viewReversalIndex.afterOpacities[i]! - result.viewReversalIndex.beforeOpacity)).toBeLessThan(0.08)
      expect(Math.abs(result.viewReversalIndex.afterTops[i]! - result.viewReversalIndex.beforeTops[i]!)).toBeLessThanOrEqual(1)
    }
    expect(result.viewReversalIndex.delays.every(d => d === 0)).toBe(true)

    expect(result.filterReversal.selected).toBe('Software')
    expect(result.filterReversal.urlCategory).toBe('Software')
    expect(result.filterReversal.beforeOpacity).toBeGreaterThan(0.1)
    expect(result.filterReversal.afterOpacities.length).toBe(3)
    for (let i = 0; i < 3; i++) {
      expect(Math.abs(result.filterReversal.afterOpacities[i]! - result.filterReversal.beforeOpacity)).toBeLessThan(0.08)
      expect(Math.abs(result.filterReversal.afterTops[i]! - result.filterReversal.beforeTops[i]!)).toBeLessThanOrEqual(1)
    }
    expect(result.filterReversal.delays.every(d => d === 0)).toBe(true)

    expect(result.settled).toEqual({ ghostCount: 0, inertCount: 0, animations: 0, strandedOpacity: 0 })
  })

  test('P3: cross-control view/filter transitions preserve effective opacity and rect across fading parents', () => {
    browser('set', 'viewport', '1440', '900')
    browser('open', `${origin}/projects?view=index`)
    const result = evaluate<{
      boardFadeFilter: {
        boardOpacityBefore: number
        boardTransformBefore: string
        softBeforeOpacity: number
        softGhostAfterOpacity: number
        softBeforeTop: number
        softGhostAfterTop: number
        softBeforeLeft: number
        softGhostAfterLeft: number
        expBeforeOpacity: number
        expAfterOpacity: number
        expBeforeTop: number
        expAfterTop: number
        expBeforeLeft: number
        expAfterLeft: number
      }
      returningWhileParentFading: {
        boardOpacityBefore: number
        softGhostBeforeOpacity: number
        softReturnedAfterOpacity: number
        softGhostBeforeTop: number
        softReturnedAfterTop: number
        expBeforeOpacity: number
        expGhostAfterOpacity: number
        expBeforeTop: number
        expGhostAfterTop: number
      }
      filterToIndexGhostDescendant: {
        expBeforeOpacity: number
        expGhostCloneAfterOpacity: number
        expBeforeTop: number
        expGhostCloneAfterTop: number
      }
      filterToIndexBackReversal: {
        boardGhostBeforeOpacity: number
        boardAfterOpacity: number
        boardGhostBeforeTop: number
        boardAfterTop: number
        expGhostBeforeOpacity: number
        expLiveAfterOpacity: number
        expGhostBeforeTop: number
        expLiveAfterTop: number
        expGhostBeforeLeft: number
        expLiveAfterLeft: number
        boardDuration: number
        expDuration: number
        expDelay: number
        softAnims: number
        softHidden: boolean
      }
      reversalNaturalSettle: {
        ghostCount: number
        inertCount: number
        animations: number
        boardHidden: boolean
        indexHidden: boolean
        selected: string | null
        urlCategory: string | null
        urlHasIndex: boolean
        expOpacity: number
        expTransform: string
      }
      reversalImmediateSettle: {
        ghostCount: number
        inertCount: number
        animations: number
        boardHidden: boolean
        indexHidden: boolean
        softOpacity: number
        softTransform: string
      }
      settled: { ghostCount: number; inertCount: number; animations: number; strandedOpacity: number }
    }>(`(async () => {
      const pause = ${wait}; const click = ${click}; ${pointer}
      const effOpacity = (el) => {
        let op = 1;
        let cur = el;
        while (cur && cur.nodeType === 1) {
          op *= Number(getComputedStyle(cur).opacity);
          cur = cur.parentElement;
        }
        return op;
      };
      const ghostClones = () => {
        const layer = document.querySelector('[data-motion-ghost-layer]');
        if (!layer) return [];
        const list = [];
        for (const ch of layer.children) {
          if (ch.tagName === 'DIV' && ch.style.inset === '0px' && ch.children.length) list.push(...ch.children);
          else list.push(ch);
        }
        return list;
      };

      const toggle = document.querySelector('[data-view-toggle]');
      const board = document.querySelector('[data-board]');
      const softwareBtn = document.querySelector('[data-editorial-filter="Software"]');
      const experimentsBtn = document.querySelector('[data-editorial-filter="Experiments"]');
      const softCard = board.querySelector('[data-feature-category="Software"]');
      const expCard = board.querySelector('[data-feature-category="Experiments"]');

      // 1. Unfiltered Projects index -> Back to collection -> (~35ms into board fade) -> Experiments
      click(toggle);
      await pause(50);
      const boardAnim = board.getAnimations()[0];
      if (boardAnim && (boardAnim.currentTime === null || boardAnim.currentTime < 45 || boardAnim.currentTime > 120)) {
        boardAnim.currentTime = 55;
      }
      const softBeforeRect = softCard.getBoundingClientRect();
      const expBeforeRect = expCard.getBoundingClientRect();
      const softBeforeOpacity = effOpacity(softCard);
      const expBeforeOpacity = effOpacity(expCard);
      const boardOpacityBefore = Number(getComputedStyle(board).opacity);
      const boardTransformBefore = getComputedStyle(board).transform;

      click(experimentsBtn);
      const softGhost = ghostClones()[0];
      const softGhostRect = softGhost.getBoundingClientRect();
      const expAfterRect = expCard.getBoundingClientRect();
      const boardFadeFilter = {
        boardOpacityBefore,
        boardTransformBefore,
        softBeforeOpacity,
        softGhostAfterOpacity: effOpacity(softGhost),
        softBeforeTop: softBeforeRect.top,
        softGhostAfterTop: softGhostRect.top,
        softBeforeLeft: softBeforeRect.left,
        softGhostAfterLeft: softGhostRect.left,
        expBeforeOpacity,
        expAfterOpacity: effOpacity(expCard),
        expBeforeTop: expBeforeRect.top,
        expAfterTop: expAfterRect.top,
        expBeforeLeft: expBeforeRect.left,
        expAfterLeft: expAfterRect.left,
      };

      // 2. While board is still fading in and Software ghost is fading out -> click Software
      await pause(25);
      const bAnim2 = board.getAnimations()[0];
      if (bAnim2 && (bAnim2.currentTime === null || bAnim2.currentTime < 65 || bAnim2.currentTime > 150)) {
        bAnim2.currentTime = 80;
      }
      const softGhostBefore = ghostClones()[0];
      const softGhostBeforeRect = softGhostBefore.getBoundingClientRect();
      const softGhostBeforeOpacity = effOpacity(softGhostBefore);
      const expBefore2Rect = expCard.getBoundingClientRect();
      const expBefore2Opacity = effOpacity(expCard);
      const boardOpacityBefore2 = Number(getComputedStyle(board).opacity);

      click(softwareBtn);
      const expGhost = ghostClones()[0];
      const expGhostRect = expGhost.getBoundingClientRect();
      const softReturnedRect = softCard.getBoundingClientRect();
      const returningWhileParentFading = {
        boardOpacityBefore: boardOpacityBefore2,
        softGhostBeforeOpacity,
        softReturnedAfterOpacity: effOpacity(softCard),
        softGhostBeforeTop: softGhostBeforeRect.top,
        softReturnedAfterTop: softReturnedRect.top,
        expBeforeOpacity: expBefore2Opacity,
        expGhostAfterOpacity: effOpacity(expGhost),
        expBeforeTop: expBefore2Rect.top,
        expGhostAfterTop: expGhostRect.top,
      };
      await pause(360);

      // 3. Equivalent transition: Software -> Experiments (~35ms into card fade) -> Open index
      click(experimentsBtn);
      await pause(45);
      const expAnim = expCard.getAnimations()[0];
      if (expAnim && (expAnim.currentTime === null || expAnim.currentTime < 45 || expAnim.currentTime > 110)) {
        expAnim.currentTime = 55;
      }
      const expBefore3Opacity = effOpacity(expCard);
      const expBefore3Top = expCard.getBoundingClientRect().top;

      click(toggle);
      const boardGhost = ghostClones()[0];
      const expGhostClone = [...boardGhost.querySelectorAll('article')].find(el => !el.hasAttribute('hidden'));
      const filterToIndexGhostDescendant = {
        expBeforeOpacity: expBefore3Opacity,
        expGhostCloneAfterOpacity: expGhostClone ? effOpacity(expGhostClone) : -1,
        expBeforeTop: expBefore3Top,
        expGhostCloneAfterTop: expGhostClone ? expGhostClone.getBoundingClientRect().top : -1,
      };

      // 4. Reverse Back to collection before board ghost exit finishes
      const ghostLayer = document.querySelector('[data-motion-ghost-layer]');
      const layerAnim = ghostLayer?.getAnimations()[0];
      layerAnim.currentTime = 35;
      const boardGhostBeforeRect = boardGhost.getBoundingClientRect();
      const boardGhostBeforeOpacity = effOpacity(boardGhost);
      const expGhostBeforeRect = expGhostClone.getBoundingClientRect();
      const expGhostBeforeOpacity = effOpacity(expGhostClone);

      click(toggle);
      const timingOf = (a) => a.effect.getTiming();
      const boardAfterRect = board.getBoundingClientRect();
      const expLiveAfterRect = expCard.getBoundingClientRect();
      const boardReversalAnim = board.getAnimations()[0];
      const expReversalAnim = expCard.getAnimations()[0];
      const filterToIndexBackReversal = {
        boardGhostBeforeOpacity,
        boardAfterOpacity: effOpacity(board),
        boardGhostBeforeTop: boardGhostBeforeRect.top,
        boardAfterTop: boardAfterRect.top,
        expGhostBeforeOpacity,
        expLiveAfterOpacity: effOpacity(expCard),
        expGhostBeforeTop: expGhostBeforeRect.top,
        expLiveAfterTop: expLiveAfterRect.top,
        expGhostBeforeLeft: expGhostBeforeRect.left,
        expLiveAfterLeft: expLiveAfterRect.left,
        boardDuration: boardReversalAnim ? Number(timingOf(boardReversalAnim).duration) : 0,
        expDuration: expReversalAnim ? Number(timingOf(expReversalAnim).duration) : 0,
        expDelay: expReversalAnim ? Number(timingOf(expReversalAnim).delay) : -1,
        softAnims: softCard.getAnimations().length,
        softHidden: softCard.hidden,
      };
      await pause(360);
      const dir = document.querySelector('[data-directory]');
      const reversalNaturalSettle = {
        ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
        inertCount: document.querySelectorAll('[inert]').length,
        animations: document.getAnimations().length,
        boardHidden: board.hidden,
        indexHidden: dir.hidden,
        selected: document.querySelector('[data-editorial-filter][aria-pressed="true"]')?.textContent ?? null,
        urlCategory: new URLSearchParams(location.search).get('category'),
        urlHasIndex: location.search.includes('view=index'),
        expOpacity: effOpacity(expCard),
        expTransform: getComputedStyle(expCard).transform,
      };

      // 5. Immediate settle/cleanup mid-reversal via keyboard input
      click(softwareBtn);
      await pause(40);
      const softAnim = softCard.getAnimations()[0];
      if (softAnim && (softAnim.currentTime === null || softAnim.currentTime < 20 || softAnim.currentTime > 110)) {
        softAnim.currentTime = 45;
      }
      click(toggle);
      await pause(25);
      const layer2 = document.querySelector('[data-motion-ghost-layer]');
      const layerAnim2 = layer2?.getAnimations()[0];
      if (layerAnim2 && (layerAnim2.currentTime === null || layerAnim2.currentTime < 15 || layerAnim2.currentTime > 70)) {
        layerAnim2.currentTime = 35;
      }
      click(toggle);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
      const reversalImmediateSettle = {
        ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
        inertCount: document.querySelectorAll('[inert]').length,
        animations: document.getAnimations().length,
        boardHidden: board.hidden,
        indexHidden: dir.hidden,
        softOpacity: effOpacity(softCard),
        softTransform: getComputedStyle(softCard).transform,
      };

      const visibleAfter = [...board.querySelectorAll('[data-feature-category]:not([hidden])')];
      return {
        boardFadeFilter,
        returningWhileParentFading,
        filterToIndexGhostDescendant,
        filterToIndexBackReversal,
        reversalNaturalSettle,
        reversalImmediateSettle,
        settled: {
          ghostCount: document.querySelectorAll('[data-motion-ghost-layer]').length,
          inertCount: document.querySelectorAll('[inert]').length,
          animations: document.getAnimations().length,
          strandedOpacity: visibleAfter.filter(el => effOpacity(el) < 0.99).length,
        },
      };
    })()`)

    expect(result.boardFadeFilter.boardOpacityBefore).toBeGreaterThan(0.05)
    expect(result.boardFadeFilter.boardOpacityBefore).toBeLessThan(0.9)
    expect(result.boardFadeFilter.boardTransformBefore).not.toBe('none')
    expect(Math.abs(result.boardFadeFilter.softGhostAfterOpacity - result.boardFadeFilter.softBeforeOpacity)).toBeLessThan(0.08)
    expect(Math.abs(result.boardFadeFilter.softGhostAfterTop - result.boardFadeFilter.softBeforeTop)).toBeLessThanOrEqual(1)
    expect(Math.abs(result.boardFadeFilter.softGhostAfterLeft - result.boardFadeFilter.softBeforeLeft)).toBeLessThanOrEqual(1)
    expect(Math.abs(result.boardFadeFilter.expAfterOpacity - result.boardFadeFilter.expBeforeOpacity)).toBeLessThan(0.08)
    expect(Math.abs(result.boardFadeFilter.expAfterTop - result.boardFadeFilter.expBeforeTop)).toBeLessThanOrEqual(1)
    expect(Math.abs(result.boardFadeFilter.expAfterLeft - result.boardFadeFilter.expBeforeLeft)).toBeLessThanOrEqual(1)

    expect(result.returningWhileParentFading.boardOpacityBefore).toBeGreaterThan(0.05)
    expect(result.returningWhileParentFading.boardOpacityBefore).toBeLessThan(0.95)
    expect(Math.abs(result.returningWhileParentFading.softReturnedAfterOpacity - result.returningWhileParentFading.softGhostBeforeOpacity)).toBeLessThan(0.08)
    expect(Math.abs(result.returningWhileParentFading.softReturnedAfterTop - result.returningWhileParentFading.softGhostBeforeTop)).toBeLessThanOrEqual(1)
    expect(Math.abs(result.returningWhileParentFading.expGhostAfterOpacity - result.returningWhileParentFading.expBeforeOpacity)).toBeLessThan(0.08)
    expect(Math.abs(result.returningWhileParentFading.expGhostAfterTop - result.returningWhileParentFading.expBeforeTop)).toBeLessThanOrEqual(1)

    expect(result.filterToIndexGhostDescendant.expBeforeOpacity).toBeGreaterThan(0.05)
    expect(result.filterToIndexGhostDescendant.expBeforeOpacity).toBeLessThan(0.9)
    expect(Math.abs(result.filterToIndexGhostDescendant.expGhostCloneAfterOpacity - result.filterToIndexGhostDescendant.expBeforeOpacity)).toBeLessThan(0.08)
    expect(Math.abs(result.filterToIndexGhostDescendant.expGhostCloneAfterTop - result.filterToIndexGhostDescendant.expBeforeTop)).toBeLessThanOrEqual(1)

    expect(result.filterToIndexBackReversal.boardGhostBeforeOpacity).toBeGreaterThan(0.1)
    expect(result.filterToIndexBackReversal.boardGhostBeforeOpacity).toBeLessThan(0.9)
    expect(result.filterToIndexBackReversal.expGhostBeforeOpacity).toBeGreaterThan(0.01)
    expect(result.filterToIndexBackReversal.expGhostBeforeOpacity).toBeLessThan(result.filterToIndexBackReversal.boardGhostBeforeOpacity * 0.85)
    expect(Math.abs(result.filterToIndexBackReversal.boardAfterOpacity - result.filterToIndexBackReversal.boardGhostBeforeOpacity)).toBeLessThan(0.08)
    expect(Math.abs(result.filterToIndexBackReversal.boardAfterTop - result.filterToIndexBackReversal.boardGhostBeforeTop)).toBeLessThanOrEqual(1)
    expect(Math.abs(result.filterToIndexBackReversal.expLiveAfterOpacity - result.filterToIndexBackReversal.expGhostBeforeOpacity)).toBeLessThan(0.08)
    expect(Math.abs(result.filterToIndexBackReversal.expLiveAfterTop - result.filterToIndexBackReversal.expGhostBeforeTop)).toBeLessThanOrEqual(1)
    expect(Math.abs(result.filterToIndexBackReversal.expLiveAfterLeft - result.filterToIndexBackReversal.expGhostBeforeLeft)).toBeLessThanOrEqual(1)
    expect(result.filterToIndexBackReversal.boardDuration).toBe(180)
    expect(result.filterToIndexBackReversal.expDuration).toBe(180)
    expect(result.filterToIndexBackReversal.expDelay).toBe(0)
    expect(result.filterToIndexBackReversal.softAnims).toBe(0)
    expect(result.filterToIndexBackReversal.softHidden).toBe(true)

    expect(result.reversalNaturalSettle).toEqual({
      ghostCount: 0,
      inertCount: 0,
      animations: 0,
      boardHidden: false,
      indexHidden: true,
      selected: 'Experiments',
      urlCategory: 'Experiments',
      urlHasIndex: false,
      expOpacity: 1,
      expTransform: 'none',
    })

    expect(result.reversalImmediateSettle).toEqual({
      ghostCount: 0,
      inertCount: 0,
      animations: 0,
      boardHidden: false,
      indexHidden: true,
      softOpacity: 1,
      softTransform: 'none',
    })

    expect(result.settled).toEqual({ ghostCount: 0, inertCount: 0, animations: 0, strandedOpacity: 0 })
  })
})
