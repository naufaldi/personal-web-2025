import { afterAll, beforeAll, expect, test } from 'bun:test'

const origin = process.env.MOTION_TEST_ORIGIN ?? 'http://127.0.0.1:4341'
function browser(...args: string[]) {
  const result = Bun.spawnSync(['agent-browser', '--session', 'faldi-reading-title-tests', ...args])
  if (result.exitCode) throw new Error(result.stderr.toString())
  return result.stdout.toString().trim()
}
function evaluate<T>(script: string): T {
  return (JSON.parse(browser('eval', script, '--json')) as { data: { result: T } }).data.result
}
interface Reveal { transition: boolean; titleGroup: boolean; groupDuration: number | null; titleVisible: boolean; runMs: number | null; nameAfter: string | null }

const recorder = `window.__reveal=null;
addEventListener('pagereveal',event=>{
  const title=()=>document.querySelector('.reading-intro h1');
  if(!event.viewTransition){window.__reveal={transition:false,titleGroup:false,groupDuration:null,titleVisible:!!title()&&getComputedStyle(title()).opacity==='1',runMs:null,nameAfter:null};return}
  event.viewTransition.ready.then(()=>{
    const started=performance.now();
    const group=document.getAnimations().find(a=>a.effect.pseudoElement==='::view-transition-group(reading-title)');
    window.__reveal={transition:true,titleGroup:!!group,groupDuration:group?group.effect.getTiming().duration:null,titleVisible:!!title(),runMs:null,nameAfter:null};
    if(sessionStorage.getItem('interrupt-title')){sessionStorage.removeItem('interrupt-title');document.dispatchEvent(new KeyboardEvent('keydown',{key:'Tab',bubbles:true}))}
    event.viewTransition.finished.finally(()=>{window.__reveal.runMs=performance.now()-started;requestAnimationFrame(()=>{window.__reveal.nameAfter=title()?getComputedStyle(title()).viewTransitionName:null})});
  }).catch(()=>{window.__reveal={transition:false,titleGroup:false,groupDuration:null,titleVisible:!!title(),runMs:null,nameAfter:null}});
});`

let socket: WebSocket
let send: <T>(method: string, params?: object, sessionId?: string) => Promise<T>
let sessionId = ''
let identifier = ''

beforeAll(async () => {
  browser('set', 'media', 'light')
  browser('set', 'viewport', '1280', '800')
  const url = `${origin}/blogs?reading-title`
  browser('open', url)
  socket = new WebSocket(browser('get', 'cdp-url'))
  await new Promise<void>(resolve => { socket.onopen = () => resolve() })
  let id = 0
  const pending = new Map<number, (value: unknown) => void>()
  socket.onmessage = event => {
    const message = JSON.parse(String(event.data)) as { id: number; result: unknown }
    pending.get(message.id)?.(message.result)
    pending.delete(message.id)
  }
  send = <T>(method: string, params: object = {}, session?: string) => new Promise<T>(resolve => {
    pending.set(++id, value => resolve(value as T))
    socket.send(JSON.stringify({ id, method, params, sessionId: session }))
  })
  const { targetInfos } = await send<{ targetInfos: { type: string; url: string; targetId: string }[] }>('Target.getTargets')
  const target = targetInfos.find(target => target.type === 'page' && target.url === url)!
  sessionId = (await send<{ sessionId: string }>('Target.attachToTarget', { targetId: target.targetId, flatten: true })).sessionId
  await send('Page.enable', {}, sessionId)
  identifier = (await send<{ identifier: string }>('Page.addScriptToEvaluateOnNewDocument', { source: recorder }, sessionId)).identifier
})

afterAll(async () => {
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier }, sessionId)
  socket.close()
  browser('set', 'media', 'light')
})

const settled = () => evaluate<Reveal>(`new Promise(resolve=>{const check=()=>window.__reveal&&(!window.__reveal.transition||window.__reveal.nameAfter!==null)?resolve(window.__reveal):setTimeout(check,50);check()})`)

test('a pointer click on a blog title carries that title into the article heading, then releases it', () => {
  browser('open', `${origin}/blogs`)
  const href = evaluate<string>(`document.querySelector('.writing-artifact--lead').getAttribute('href')`)
  browser('click', '.writing-artifact--lead h2')
  const reveal = settled()
  expect(evaluate<string>('location.pathname')).toBe(href)
  expect(reveal.transition).toBe(true)
  expect(reveal.titleGroup).toBe(true)
  expect(reveal.groupDuration).toBe(380)
  expect(reveal.runMs).toBeGreaterThan(300)
  expect(reveal.nameAfter).toBe('none')
})

test('keep-reading links morph into the next article and any key press cuts the motion short', () => {
  browser('wait', '--fn', 'document.getAnimations().length === 0', '--timeout', '2500')
  evaluate(`sessionStorage.setItem('interrupt-title','1')`)
  const href = evaluate<string>(`document.querySelector('.reading-next-link').getAttribute('href')`)
  browser('scrollintoview', '.reading-next-link')
  browser('click', '.reading-next-link .reading-next-title')
  const reveal = settled()
  expect(evaluate<string>('location.pathname')).toBe(href)
  expect(reveal.titleGroup).toBe(true)
  expect(reveal.runMs).toBeLessThan(150)
  expect(reveal.nameAfter).toBe('none')
})

test('keyboard activation opens the article immediately with no title movement', () => {
  browser('open', `${origin}/blogs`)
  browser('focus', '.writing-artifact--lead')
  browser('press', 'Enter')
  browser('wait', '.reading-intro h1')
  const reveal = settled()
  expect(reveal.titleGroup).toBe(false)
  expect(reveal.transition).toBe(false)
  expect(reveal.titleVisible).toBe(true)
})

test('reduced motion opens the article with the title in place and no title movement', () => {
  browser('set', 'media', 'light', 'reduced-motion')
  browser('open', `${origin}/blogs`)
  browser('click', '.writing-artifact--lead h2')
  browser('wait', '.reading-intro h1')
  const reveal = settled()
  expect(reveal.titleGroup).toBe(false)
  expect(reveal.transition).toBe(false)
  expect(reveal.titleVisible).toBe(true)
  browser('set', 'media', 'light')
})
