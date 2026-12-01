import { mentorSpeakerEngagements } from '@/data/mentorSpeaker'
import type { MentorSpeakerItem } from '@/data/mentorSpeaker'
import type { ImageMetadata } from 'astro'
import cursorSpeaker from '@/assets/collected/events/cursor-aug-speaker.webp'
import cursorAudience from '@/assets/collected/events/cursor-aug-audience.webp'
import codexWorking from '@/assets/collected/events/codex-build-working.webp'
import codexGroup from '@/assets/collected/events/codex-build-group.webp'
import community from '@/assets/collected/community.jpg'
import devdayPanel from '@/assets/collected/events/devday-2026-panel.webp'
import idswGroup from '@/assets/collected/events/idsw-2026-group.webp'
import astraflowCover from '@/assets/collected/events/astraflow-cover.webp'
import grokBotCover from '@/assets/collected/events/grok-bot-jakarta-cover.webp'
import astraCommonsCover from '@/assets/collected/events/astra-commons-jakarta-cover.webp'
import enterpriseLlmCover from '@/assets/collected/events/enterprise-llm-cover.webp'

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
  calendar?: MentorSpeakerItem['calendar']
}

export interface CommunityEntry extends Omit<MentorSpeakerItem, 'category'> {
  category: CommunityCategory
  filterCategories: Exclude<CommunityFilter, 'All'>[]
  filterValue: string
  kindLabel: string
  isAmbassador: boolean
  isHostedEvent: boolean
  /** On the organizing team: listed under Hosted events without claiming the host role. */
  isOrganizedEvent: boolean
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
  const aliases = new Set<string>()
  for (const item of items) {
    for (const alias of item.fragmentAliases ?? []) {
      if (byId.has(alias) || aliases.has(alias)) {
        throw new Error(`Fragment alias ${alias} on ${item.id} collides with another engagement id or alias`)
      }
      aliases.add(alias)
    }
  }

  const hostedEventsByRole = new Map<string, CommunityRelationRef[]>()

  for (const item of items) {
    const isAmbassador = item.entryKind === 'ambassador'
    const isHostedEvent = item.hosted === true

    if (isAmbassador && isHostedEvent) {
      throw new Error(`Ambassador role cannot also be marked as a hosted event: ${item.id}`)
    }
    if (item.organized && (isAmbassador || isHostedEvent)) {
      throw new Error(`Organizing-team engagement cannot also be an ambassador role or hosted event: ${item.id}`)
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
    const isOrganizedEvent = entry.organized === true
    const category: CommunityCategory = isAmbassador ? 'Ambassador roles' : resolveBaseCategory(entry)
    const filterCategories: Exclude<CommunityFilter, 'All'>[] = isAmbassador
      ? ['Ambassador roles']
      : isHostedEvent || isOrganizedEvent
        ? ['Hosted events', category]
        : [category]
    const kindLabel = isAmbassador
      ? 'Ambassador role'
      : isHostedEvent
        ? `Hosted event · ${category}`
        : isOrganizedEvent
          ? `Organizing team · ${category}`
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
      isOrganizedEvent,
      ambassadorRole: roleTarget
        ? { id: roleTarget.id, eventName: roleTarget.eventName, date: roleTarget.date, calendar: roleTarget.calendar }
        : undefined,
      hostedEvents: hostedEventsByRole.get(entry.id) ?? [],
    }
  })
}

export const communityEntries: CommunityEntry[] = buildCommunityEntries(mentorSpeakerEngagements)

/** A role is current when its date says so ("Present" or "Current"); anything else is historical. */
export const isCurrentRole = (entry: Pick<CommunityEntry, 'date'>): boolean => /\b(present|current)\b/i.test(entry.date)

/** Ambassador roles in canonical data order, rendered on the board when the Ambassador roles filter is active. */
export const ambassadorRoles: CommunityEntry[] = communityEntries.filter((entry) => entry.isAmbassador)

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']

/**
 * Sortable timestamp for an event date such as "15 November 2026" or "21–22 November 2026".
 * A day range sorts by its last day; a month-only date sorts by its first day.
 */
export const eventDateValue = (date: string): number | undefined => {
  const match = /(?:(\d{1,2})\s+)?(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})/i.exec(date)
  if (!match) return undefined
  return Date.UTC(Number(match[3]), MONTHS.indexOf(match[2].toLowerCase()), match[1] ? Number(match[1]) : 1)
}

/** Every hosted or organizing-team record, newest first. Judge-only and other roles stay out. */
export const buildHostedTimeline = (entries: readonly CommunityEntry[]): CommunityEntry[] =>
  entries
    .filter((entry) => entry.filterCategories.includes('Hosted events'))
    .map((entry) => {
      const value = eventDateValue(entry.date)
      if (value === undefined) throw new Error(`Hosted event ${entry.id} needs a parseable date: ${entry.date}`)
      return { entry, value }
    })
    .sort((a, b) => b.value - a.value)
    .map(({ entry }) => entry)

export const hostedTimeline: CommunityEntry[] = buildHostedTimeline(communityEntries)
export const HOSTED_BOARD_LIMIT = 6
/** Newest hosted results shown on the filtered board; older matches stay in the index. */
export const hostedBoard: CommunityEntry[] = hostedTimeline.slice(0, HOSTED_BOARD_LIMIT)
export const olderHostedCount = hostedTimeline.length - hostedBoard.length

export const hostedBoardPhotos: Record<string, { image: ImageMetadata; alt: string; artwork?: true }> = {
  'idsw-2026': { image: idswGroup, alt: 'Seven people posing in front of the blue IDSW backdrop' },
  'luma-devday-exchange-jakarta': { image: devdayPanel, alt: 'Five panelists on the DevDay stage seen from behind the seated audience' },
  'luma-astraflow': { image: astraflowCover, alt: 'Blue glass servers and a UCLOUD Global logo on the AstraFlow event cover', artwork: true },
  'luma-grok': { image: grokBotCover, alt: 'Grok Bot Meetup Jakarta poster with colorful characters and organizer logos', artwork: true },
  'luma-astra': { image: astraCommonsCover, alt: 'Astra Commons event cover with a spiral of stars on a black background', artwork: true },
  'luma-enterprise': { image: enterpriseLlmCover, alt: 'Enterprise LLM Architecture event cover with blue server illustrations', artwork: true },
}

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
