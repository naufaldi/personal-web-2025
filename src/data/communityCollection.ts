import { mentorSpeakerEngagements } from '@/data/mentorSpeaker'
import type { MentorSpeakerItem } from '@/data/mentorSpeaker'
import type { ImageMetadata } from 'astro'
import cursorSpeaker from '@/assets/collected/events/cursor-aug-speaker.webp'
import cursorAudience from '@/assets/collected/events/cursor-aug-audience.webp'
import codexWorking from '@/assets/collected/events/codex-build-working.webp'
import codexGroup from '@/assets/collected/events/codex-build-group.webp'
import community from '@/assets/collected/community.jpg'

export const COMMUNITY_FILTERS = [
  'All',
  'Ambassador roles',
  'Hosted events',
  'Workshops',
  'Talks',
  'Mentoring',
  'Community',
] as const

export type CommunityFilter = (typeof COMMUNITY_FILTERS)[number]
export type CommunityCategory = 'Ambassador roles' | 'Workshops' | 'Talks' | 'Mentoring' | 'Community'

export interface CommunityRelationRef {
  id: string
  eventName: string
  date: string
}

export interface CommunityEntry extends Omit<MentorSpeakerItem, 'category'> {
  category: CommunityCategory
  filterCategories: Exclude<CommunityFilter, 'All'>[]
  filterValue: string
  kindLabel: string
  isAmbassador: boolean
  isHostedEvent: boolean
  ambassadorRole?: CommunityRelationRef
  hostedEvents: CommunityRelationRef[]
}

const resolveBaseCategory = (entry: MentorSpeakerItem): Exclude<CommunityCategory, 'Ambassador roles'> =>
  entry.category ?? (entry.type === 'mentoring' ? 'Mentoring' : entry.type === 'voluntary' ? 'Community' : /workshop/i.test(entry.eventName) ? 'Workshops' : 'Talks')

export const buildCommunityEntries = (items: readonly MentorSpeakerItem[]): CommunityEntry[] => {
  const byId = new Map<string, MentorSpeakerItem>()
  for (const item of items) {
    if (byId.has(item.id)) {
      throw new Error(`Duplicate community engagement id: ${item.id}`)
    }
    byId.set(item.id, item)
  }

  const hostedEventsByRole = new Map<string, CommunityRelationRef[]>()

  for (const item of items) {
    const isAmbassador = item.entryKind === 'ambassador'
    const isHostedEvent = item.hosted === true

    if (isAmbassador && isHostedEvent) {
      throw new Error(`Ambassador role cannot also be marked as a hosted event: ${item.id}`)
    }
    if (isAmbassador && item.ambassadorRoleId) {
      throw new Error(`Ambassador role cannot reference another ambassador role: ${item.id}`)
    }
    if (item.ambassadorRoleId) {
      const target = byId.get(item.ambassadorRoleId)
      if (!target) {
        throw new Error(`Missing ambassador role ${item.ambassadorRoleId} referenced by ${item.id}`)
      }
      if (target.entryKind !== 'ambassador') {
        throw new Error(`Engagement ${item.id} references non-ambassador entry ${item.ambassadorRoleId}`)
      }
      if (!isHostedEvent) {
        throw new Error(`Ambassador-linked event ${item.id} must be marked hosted`)
      }
      const list = hostedEventsByRole.get(target.id) ?? []
      list.push({ id: item.id, eventName: item.eventName, date: item.date })
      hostedEventsByRole.set(target.id, list)
    }
  }

  return items.map((entry) => {
    const isAmbassador = entry.entryKind === 'ambassador'
    const isHostedEvent = entry.hosted === true
    const category: CommunityCategory = isAmbassador ? 'Ambassador roles' : resolveBaseCategory(entry)
    const filterCategories: Exclude<CommunityFilter, 'All'>[] = isAmbassador
      ? ['Ambassador roles']
      : isHostedEvent
        ? ['Hosted events', category]
        : [category]
    const kindLabel = isAmbassador
      ? 'Ambassador role'
      : isHostedEvent
        ? `Hosted event · ${category}`
        : category
    const roleTarget = entry.ambassadorRoleId ? byId.get(entry.ambassadorRoleId) : undefined

    return {
      ...entry,
      category,
      filterCategories,
      filterValue: filterCategories.join('|'),
      kindLabel,
      isAmbassador,
      isHostedEvent,
      ambassadorRole: roleTarget
        ? { id: roleTarget.id, eventName: roleTarget.eventName, date: roleTarget.date }
        : undefined,
      hostedEvents: hostedEventsByRole.get(entry.id) ?? [],
    }
  })
}

export const communityEntries: CommunityEntry[] = buildCommunityEntries(mentorSpeakerEngagements)

interface FeaturedEntry { entry: CommunityEntry; placement: string; image?: ImageMetadata; alt?: string; label: string }
const selection = [
  { id: 'luma-cursor-aug', placement: 'gathering', image: cursorSpeaker, alt: 'Speaker holding a microphone beside a presentation screen at the Cursor Jakarta workshop', label: 'From PRD to deployment' },
  { id: '5', placement: 'mentoring', image: community, alt: 'A community gathering around a cafe table', label: 'Share and grow' },
  { id: '11', placement: 'notes', label: 'Conversations in public' },
  { id: '3', placement: 'workshop', label: 'Code & conversation' },
  { id: 'luma-codex-build', placement: 'people', image: codexGroup, alt: 'Five participants posing together at the Codex Build Week event', label: 'Building with others' },
]
export const featuredCommunity: FeaturedEntry[] = selection.map(({ id, ...feature }) => {
  const entry = communityEntries.find(entry => entry.id === id)
  if (!entry) throw new Error(`Missing featured community record: ${id}`)
  return { ...feature, entry }
})

export const communityPhotos: Record<string, { image: ImageMetadata; alt: string; caption: string }[]> = {
  'luma-cursor-aug': [
    { image: cursorSpeaker, alt: 'Speaker holding a microphone beside a presentation screen', caption: 'Cursor Jakarta workshop / 1 August 2026' },
    { image: cursorAudience, alt: 'Participants seated in the workshop room', caption: 'Working through ideas together' },
  ],
  'luma-codex-build': [
    { image: codexWorking, alt: 'Participants building on laptops around a table', caption: 'OpenAI Build Week Jakarta / 18 July 2026' },
    { image: codexGroup, alt: 'Five participants posing together at the event', caption: 'People behind the projects' },
  ],
}
