import { handleImageErrors } from '@/astro/scripts/imageErrors'

const EMBED_ORIGIN = 'https://platform.twitter.com'
const EMBED_TIMEOUT_MS = 10_000

interface EmbedMessage {
  'twttr.embed'?: { method?: string; params?: { height?: number }[] }
}

const players = new Set<{ frame: HTMLIFrameElement; ready: () => void }>()

function parseEmbedMessage(data: unknown): EmbedMessage | null {
  if (typeof data !== 'string') return typeof data === 'object' && data !== null ? data as EmbedMessage : null
  try {
    return JSON.parse(data) as EmbedMessage
  } catch {
    return null
  }
}

window.addEventListener('message', event => {
  if (event.origin !== EMBED_ORIGIN || !event.source) return
  const player = [...players].find(candidate => candidate.frame.contentWindow === event.source)
  const embed = parseEmbedMessage(event.data)?.['twttr.embed']
  if (!player || !embed) return
  const height = embed.params?.[0]?.height
  if (embed.method === 'twttr.private.resize' && typeof height === 'number' && height > 0) {
    player.frame.style.height = `${Math.ceil(height)}px`
    player.ready()
  }
  if (embed.method === 'twttr.private.rendered') player.ready()
})

function estimatedHeight(width: number, portrait: boolean) {
  return Math.round(width * (portrait ? 16 / 9 : 9 / 16) + 320)
}

function setUpPiece(piece: HTMLElement) {
  const media = piece.querySelector<HTMLElement>('[data-video-media]')
  const button = piece.querySelector<HTMLButtonElement>('[data-video-play]')
  const status = piece.querySelector<HTMLElement>('[data-video-status]')
  const poster = piece.querySelector<HTMLAnchorElement>('[data-video-poster]')
  const { postId, title } = piece.dataset
  if (!media || !button || !status || !poster || !postId || !title) return
  const postUrl = poster.href
  button.hidden = false
  poster.tabIndex = -1
  poster.setAttribute('aria-hidden', 'true')

  button.addEventListener('click', () => {
    const frame = document.createElement('iframe')
    frame.src = `${EMBED_ORIGIN}/embed/Tweet.html?id=${postId}&dnt=true&theme=light&lang=en`
    frame.title = `${title}, original post on X`
    frame.className = 'video-embed'
    frame.allow = 'fullscreen; picture-in-picture'
    frame.style.height = `${estimatedHeight(media.clientWidth, piece.classList.contains('video-piece--portrait'))}px`
    let settled = false
    const timer = window.setTimeout(() => fail(), EMBED_TIMEOUT_MS)
    const ready = () => {
      if (settled) return
      settled = true
      piece.classList.add('is-ready')
      requestAnimationFrame(() => {
        const rect = frame.getBoundingClientRect()
        if (rect.bottom > window.innerHeight) frame.scrollIntoView({ block: rect.height > window.innerHeight ? 'center' : 'end' })
      })
      window.clearTimeout(timer)
      status.hidden = true
      status.textContent = ''
    }
    const fail = () => {
      if (settled) return
      settled = true
      players.delete(player)
      media.replaceChildren(poster, button)
      piece.classList.remove('is-playing')
      button.hidden = false
      const link = document.createElement('a')
      link.href = postUrl
      link.textContent = 'Watch it on X ↗'
      status.replaceChildren('The X player did not load here. ', link)
      status.hidden = false
    }
    const player = { frame, ready }
    status.textContent = 'Loading the X player…'
    status.hidden = false
    button.hidden = true
    piece.classList.add('is-playing')
    media.replaceChildren(frame)
    players.add(player)
    frame.focus({ preventScroll: true })
  })
}

handleImageErrors(document)
document.querySelectorAll<HTMLElement>('[data-video]').forEach(setUpPiece)
