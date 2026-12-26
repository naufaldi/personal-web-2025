import type { ImageMetadata } from 'astro'
import aiIn24Hours from '@/assets/videos/ai-in-24-hours.jpg'
import makingOfAiIn24Hours from '@/assets/videos/making-of-ai-in-24-hours.jpg'
import besokPagi from '@/assets/videos/besok-pagi.jpg'

export type AiVideoRole = 'Result' | 'Making-of'

export interface AiVideo {
  id: string
  postId: string
  role: AiVideoRole
  title: string
  postedAt: string
  postedLabel: string
  duration: string
  durationIso: string
  orientation: 'portrait' | 'landscape'
  poster: ImageMetadata
  posterAlt: string
  language: string
  summary: string
  detailsHeading: string
  details: readonly string[]
  moments?: readonly { at: string; seconds: number; label: string }[]
}

export const writtenTutorialPath = '/blogs/cara-bikin-video-ai-dengan-codex-dan-elevenlabs'

export const xPostUrl = (postId: string) => `https://x.com/naufaldi/status/${postId}`

export const featuredVideos = [
  {
    id: 'ai-in-24-hours',
    postId: '2135315514872447446',
    role: 'Result',
    title: 'AI in 24 Hours',
    postedAt: '2026-12-22',
    postedLabel: '22 Dec 2026',
    duration: '2:00',
    durationIso: 'PT2M',
    orientation: 'portrait',
    poster: aiIn24Hours,
    posterAlt: 'Title card of AI in 24 Hours: an AI-generated Faldi host at a microphone, dated 22 Dec 2026',
    language: 'Indonesian',
    summary: 'Six AI model updates landed within 24 hours, so I summarised them in two minutes. The whole video is made with AI.',
    detailsHeading: 'Made with',
    details: [
      'GPT-6.3 Astra in Codex for orchestration and motion',
      'ElevenLabs for the voice',
      'Muse Video 2 for the Host Faldi V2 footage',
    ],
  },
  {
    id: 'making-of-ai-in-24-hours',
    postId: '2135933956512235627',
    role: 'Making-of',
    title: 'How I made AI in 24 Hours',
    postedAt: '2026-12-24',
    postedLabel: '24 Dec 2026',
    duration: '5:00',
    durationIso: 'PT5M',
    orientation: 'portrait',
    poster: makingOfAiIn24Hours,
    posterAlt: 'The AI-generated Faldi host explaining the workflow at a microphone',
    language: 'Indonesian',
    summary: 'A five-minute, step-by-step walkthrough of the workflow behind AI in 24 Hours: voice-over, voice changes and audio revisions done by chatting with Codex through the ElevenCreative MCP. The tutorial itself was made with the same workflow.',
    detailsHeading: 'What it shows',
    details: [
      'How I chat with Codex',
      'Combining Skills with the MCP',
      'Setting up the ElevenCreative MCP in Codex',
      'When to use Text to Speech or Voice Changer',
      'Checking the credit estimate before generating',
      'Revising audio from an earlier project',
    ],
    moments: [
      { at: '2:25', seconds: 145, label: 'Asking Codex to find a voice through ElevenCreative' },
      { at: '3:20', seconds: 200, label: 'Voice Changer on the Muse clip’s own audio, so its pauses stay in place' },
    ],
  },
] as const satisfies readonly AiVideo[]

export const workflowStack = [
  ['Script and storyboard', 'GPT-6.3 Astra'],
  ['Footage', 'Muse Video'],
  ['Motion graphics', 'JavaScript'],
  ['Music and sound effects', 'Python'],
  ['Voice-over and Voice Changer', 'ElevenLabs'],
  ['Editing and rendering', 'FFmpeg'],
] as const

export const moreVideos = [
  {
    id: 'besok-pagi',
    postId: '2134144367594295524',
    role: 'Result',
    title: 'Besok Pagi',
    postedAt: '2026-12-19',
    postedLabel: '19 Dec 2026',
    duration: '1:06',
    durationIso: 'PT1M6S',
    orientation: 'landscape',
    poster: besokPagi,
    posterAlt: 'A still from Besok Pagi: a shop worker holds a brown envelope while a man in an orange jacket looks on',
    language: 'Indonesian',
    summary: 'A one-minute short drama with GPT-6.3 Astra in Codex as the director and Muse Video 2 in Higgsfield generating the video and dialogue. The steps are written in the post itself.',
    detailsHeading: 'How it was made, from the post',
    details: [
      'Astra studied a reference video for when the camera moves and when it holds on the listener, saved as a Codex skill',
      'A 10-second opening scene, then an Astra storyboard for the one-minute cut',
      'Three extensions of 18, 21 and 11 seconds, each continuing the previous clip',
      '60 credits for 60 seconds; the envelope close-up at 0:42 is reused in editing to fix continuity',
    ],
  },
] as const satisfies readonly AiVideo[]
