import { beforeEach, describe, expect, test } from 'bun:test'

const origin = process.env.MOTION_TEST_ORIGIN ?? 'http://127.0.0.1:4341'
function browser(...args: string[]) {
  const result = Bun.spawnSync(['agent-browser', '--session', 'faldi-video-tests', ...args], { stdout: 'pipe', stderr: 'pipe' })
  if (result.exitCode) throw new Error(new TextDecoder().decode(result.stderr))
  return new TextDecoder().decode(result.stdout)
}
function evaluate<T>(script: string): T {
  const response = JSON.parse(browser('eval', script, '--json')) as { success: boolean; data: { result: T }; error?: string }
  if (!response.success) throw new Error(response.error)
  return response.data.result
}
const wait = `(ms)=>new Promise(resolve=>setTimeout(resolve,ms))`
const thirdPartyRequests = `performance.getEntriesByType('resource').filter(entry => /twitter\\.com|twimg\\.com|x\\.com/.test(entry.name)).length`

describe('AI videos showcase in a real browser', () => {
  beforeEach(() => {
    browser('network', 'unroute')
    browser('set', 'viewport', '1280', '800')
  })

  test('the primary navigation reaches the showcase and nothing third-party loads before a click', () => {
    browser('open', `${origin}/`)
    browser('click', 'nav[aria-label="Primary"] a[href="/videos"]')
    browser('wait', '--load', 'networkidle')
    const state = evaluate<{ path: string; current: string | null; frames: number; requests: number; first: string | null }>(`({
      path: location.pathname,
      current: document.querySelector('nav[aria-label="Primary"] a[href="/videos"]').getAttribute('aria-current'),
      frames: document.querySelectorAll('iframe').length,
      requests: ${thirdPartyRequests},
      first: document.querySelector('[data-video] h2')?.textContent ?? null,
    })`)
    expect(state).toEqual({ path: '/videos', current: 'page', frames: 0, requests: 0, first: 'AI in 24 Hours' })
  }, 20000)

  test('the play control sits on the first poster above the fold and the loaded video stays in view', () => {
    browser('open', `${origin}/videos`)
    const control = evaluate<{ visible: boolean; aboveFold: boolean; onPoster: boolean; label: string }>(`(() => {
      const card = document.querySelector('[data-video="ai-in-24-hours"]');
      const button = card.querySelector('[data-video-play]');
      const poster = card.querySelector('[data-video-poster]').getBoundingClientRect();
      const rect = button.getBoundingClientRect();
      const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
      return { visible: !button.hidden && rect.width > 0, aboveFold: rect.bottom <= innerHeight, onPoster: x >= poster.left && x <= poster.right && y >= poster.top && y <= poster.bottom, label: button.textContent.trim() };
    })()`)
    expect(control).toEqual({ visible: true, aboveFold: true, onPoster: true, label: expect.stringContaining('X post') })
    const loaded = evaluate<{ ready: boolean; bottomInView: boolean }>(`(async()=>{
      const pause=${wait};
      const card=document.querySelector('[data-video="ai-in-24-hours"]');
      card.querySelector('[data-video-play]').click();
      for (let i=0;i<32&&!card.classList.contains('is-ready');i++) await pause(250);
      await pause(300);
      const frame=card.querySelector('iframe').getBoundingClientRect();
      return {ready:card.classList.contains('is-ready'),bottomInView:frame.bottom<=innerHeight+1&&frame.bottom>0};
    })()`)
    expect(loaded).toEqual({ ready: true, bottomInView: true })
  }, 30000)

  test('the poster play control loads the official X post player and moves focus to it', () => {
    browser('open', `${origin}/videos`)
    const state = evaluate<{ src: string; focused: boolean; linkVisible: boolean }>(`(async()=>{
      const pause=${wait};
      const card=document.querySelector('[data-video="ai-in-24-hours"]');
      const button=card.querySelector('[data-video-play]');
      button.focus();button.click();await pause(300);
      const frame=card.querySelector('iframe');
      const link=card.querySelector('a[href="https://x.com/naufaldi/status/2135315514872447446"]:not([data-video-poster])');
      return {src:frame?.src??'',focused:document.activeElement===frame,linkVisible:!!link&&link.getClientRects().length>0};
    })()`)
    expect(state.src).toStartWith('https://platform.twitter.com/embed/Tweet.html?id=2135315514872447446')
    expect(state.src).toContain('dnt=true')
    expect(state.focused).toBe(true)
    expect(state.linkVisible).toBe(true)
    const loaded = evaluate<{ statusHidden: boolean; poster: boolean; height: number }>(`(async()=>{
      const pause=${wait};
      const card=document.querySelector('[data-video="ai-in-24-hours"]');
      for (let i=0;i<32&&!card.classList.contains('is-ready');i++) await pause(250);
      return {statusHidden:card.querySelector('[data-video-status]').hidden,poster:!!card.querySelector('[data-video-poster]'),height:card.querySelector('iframe').getBoundingClientRect().height};
    })()`)
    expect(loaded.statusHidden).toBe(true)
    expect(loaded.poster).toBe(false)
    expect(loaded.height).toBeGreaterThan(400)
  }, 30000)

  test('a blocked X player tells the visitor and keeps the original post one click away', () => {
    browser('network', 'route', 'https://platform.twitter.com/**', '--abort')
    browser('open', `${origin}/videos`)
    const state = evaluate<{ message: string; hidden: boolean; link: string | null }>(`(async()=>{
      const pause=${wait};
      const card=document.querySelector('[data-video="making-of-ai-in-24-hours"]');
      card.querySelector('[data-video-play]').click();
      await pause(11000);
      const status=card.querySelector('[data-video-status]');
      return {message:status.textContent.trim(),hidden:status.hidden,link:status.querySelector('a')?.getAttribute('href')??null};
    })()`)
    expect(state.hidden).toBe(false)
    expect(state.message).toContain('Watch it on X')
    expect(state.link).toBe('https://x.com/naufaldi/status/2135933956512235627')
  }, 30000)
})
