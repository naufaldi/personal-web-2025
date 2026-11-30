import { describe, expect, test } from 'bun:test'

const origin = process.env.MOTION_TEST_ORIGIN ?? 'http://127.0.0.1:4341'
const session = process.env.EDITORIAL_ESCAPE_SESSION ?? 'faldi-editorial-escape'

function browser(...args: string[]) {
  const result = Bun.spawnSync(['agent-browser', '--session', session, ...args], {
    stdout: 'pipe',
    stderr: 'pipe',
  })
  if (result.exitCode) throw new Error(new TextDecoder().decode(result.stderr))
  return new TextDecoder().decode(result.stdout)
}

function evaluate<T>(script: string): T {
  const singleLine = script.replace(/\s*\r?\n\s*/g, ' ').trim()
  const response = JSON.parse(browser('eval', singleLine, '--json')) as {
    success: boolean
    data: { result: T }
    error?: string
  }
  if (!response.success) throw new Error(response.error)
  return response.data.result
}

function tabToRecordSummary(recordId: string, max = 60) {
  const id = JSON.stringify(recordId)
  for (let i = 0; i < max; i++) {
    if (evaluate<boolean>(`document.activeElement === document.getElementById(${id})?.querySelector('summary')`)) return true
    browser('press', 'Tab')
  }
  return evaluate<boolean>(`document.activeElement === document.getElementById(${id})?.querySelector('summary')`)
}

describe('editorial Escape return-target handling', () => {
  test('keeps active filter authoritative when source record is filtered out on /speaker', () => {
    browser('set', 'media', 'light', 'reduced-motion')
    browser('set', 'viewport', '1440', '1000')
    browser('open', `${origin}/speaker`)
    browser('reload')
    browser('click', '[data-view-toggle]')
    browser('click', '#engagement-luma-devday-exchange-jakarta summary')
    browser('click', '#engagement-luma-devday-exchange-jakarta a[data-reveal="engagement-21"]')

    expect(
      evaluate<{ codexOpen: boolean; focusOnCodexSummary: boolean }>(`({
        codexOpen: document.getElementById('engagement-21')?.open ?? false,
        focusOnCodexSummary: document.activeElement === document.getElementById('engagement-21')?.querySelector('summary'),
      })`),
    ).toEqual({ codexOpen: true, focusOnCodexSummary: true })

    browser('click', '[data-editorial-filter="Ambassador roles"]')
    expect(tabToRecordSummary('engagement-21')).toBe(true)

    browser('press', 'Escape')

    const state = evaluate<{
      codexOpen: boolean
      devdayHidden: boolean
      devdayOpen: boolean
      visibleRecords: number
      ambassadorPressed: string | null
      statusText: string
      directoryHidden: boolean
      boardHidden: boolean
      focusOnCodexSummary: boolean
    }>(`({
      codexOpen: document.getElementById('engagement-21')?.open ?? false,
      devdayHidden: document.getElementById('engagement-luma-devday-exchange-jakarta')?.hidden ?? false,
      devdayOpen: document.getElementById('engagement-luma-devday-exchange-jakarta')?.open ?? false,
      visibleRecords: [...document.querySelectorAll('[data-record]')].filter(function(r){ return !r.hidden }).length,
      ambassadorPressed: document.querySelector('[data-editorial-filter="Ambassador roles"]')?.getAttribute('aria-pressed') ?? null,
      statusText: document.querySelector('[data-editorial-status]')?.textContent ?? '',
      directoryHidden: document.querySelector('[data-directory]')?.hidden ?? true,
      boardHidden: document.querySelector('[data-board]')?.hidden ?? false,
      focusOnCodexSummary: document.activeElement === document.getElementById('engagement-21')?.querySelector('summary'),
    })`)

    expect(state).toEqual({
      codexOpen: false,
      devdayHidden: true,
      devdayOpen: false,
      visibleRecords: 4,
      ambassadorPressed: 'true',
      statusText: '4 entries. Ambassador roles.',
      directoryHidden: false,
      boardHidden: true,
      focusOnCodexSummary: true,
    })
  })

  test('preserves valid role-to-event Escape focus return on /speaker', () => {
    browser('set', 'media', 'light', 'reduced-motion')
    browser('set', 'viewport', '1440', '1000')
    browser('open', `${origin}/speaker`)
    browser('reload')
    browser('click', '[data-view-toggle]')
    browser('click', '[data-editorial-filter="Ambassador roles"]')
    browser('click', '#engagement-21 summary')
    browser('click', '#engagement-21 a[data-reveal="engagement-luma-devday-exchange-jakarta"]')

    browser('press', 'Escape')

    const state = evaluate<{
      devdayOpen: boolean
      codexHidden: boolean
      codexOpen: boolean
      directoryHidden: boolean
      focusOnRoleEventLink: boolean
    }>(`({
      devdayOpen: document.getElementById('engagement-luma-devday-exchange-jakarta')?.open ?? false,
      codexHidden: document.getElementById('engagement-21')?.hidden ?? true,
      codexOpen: document.getElementById('engagement-21')?.open ?? false,
      directoryHidden: document.querySelector('[data-directory]')?.hidden ?? true,
      focusOnRoleEventLink: document.activeElement === document.querySelector('#engagement-21 a[data-reveal="engagement-luma-devday-exchange-jakarta"]'),
    })`)

    expect(state).toEqual({
      devdayOpen: false,
      codexHidden: false,
      codexOpen: true,
      directoryHidden: false,
      focusOnRoleEventLink: true,
    })
  })

  test('preserves valid board return handling on /speaker and /book', () => {
    browser('set', 'media', 'light', 'reduced-motion')
    browser('set', 'viewport', '1440', '1000')
    browser('open', `${origin}/speaker`)
    browser('reload')
    browser('click', '[data-board] a[data-reveal="engagement-luma-cursor-aug"]')
    browser('press', 'Escape')

    expect(
      evaluate<{ boardHidden: boolean; anyOpen: boolean; focusOnTrigger: boolean }>(`({
        boardHidden: document.querySelector('[data-board]')?.hidden ?? true,
        anyOpen: [...document.querySelectorAll('[data-record]')].some(function(r){ return r.open }),
        focusOnTrigger: document.activeElement === document.querySelector('[data-board] a[data-reveal="engagement-luma-cursor-aug"]'),
      })`),
    ).toEqual({ boardHidden: false, anyOpen: false, focusOnTrigger: true })

    browser('open', `${origin}/book`)
    browser('reload')
    browser('click', '[data-board] a[data-reveal]')
    browser('press', 'Escape')

    expect(
      evaluate<{ boardHidden: boolean; anyOpen: boolean; focusOnTrigger: boolean }>(`({
        boardHidden: document.querySelector('[data-board]')?.hidden ?? true,
        anyOpen: [...document.querySelectorAll('[data-record]')].some(function(r){ return r.open }),
        focusOnTrigger: Boolean(document.activeElement?.matches('[data-board] a[data-reveal]')),
      })`),
    ).toEqual({ boardHidden: false, anyOpen: false, focusOnTrigger: true })
  })

  test('falls back to closed record summary when board source no longer matches active state', () => {
    browser('set', 'media', 'light', 'reduced-motion')
    browser('set', 'viewport', '1440', '1000')
    browser('open', `${origin}/speaker`)
    browser('reload')
    browser('click', '[data-board] a[data-reveal="engagement-luma-cursor-aug"]')
    evaluate(`(function(){
      var feature = document.querySelector('[data-board] a[data-reveal="engagement-luma-cursor-aug"]').closest('[data-feature-category]');
      feature.hidden = true;
    })()`)
    browser('press', 'Escape')

    expect(
      evaluate<{
        recordOpen: boolean
        directoryHidden: boolean
        boardHidden: boolean
        focusOnSummary: boolean
      }>(`({
        recordOpen: document.getElementById('engagement-luma-cursor-aug')?.open ?? false,
        directoryHidden: document.querySelector('[data-directory]')?.hidden ?? true,
        boardHidden: document.querySelector('[data-board]')?.hidden ?? false,
        focusOnSummary: document.activeElement === document.getElementById('engagement-luma-cursor-aug')?.querySelector('summary'),
      })`),
    ).toEqual({
      recordOpen: false,
      directoryHidden: false,
      boardHidden: true,
      focusOnSummary: true,
    })
  })
})
