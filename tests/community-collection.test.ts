import { describe, expect, test } from 'bun:test'
import { mentorSpeakerEngagements, type MentorSpeakerItem } from '../src/data/mentorSpeaker'
import {
  COMMUNITY_FILTERS,
  buildCommunityEntries,
  communityEntries,
  featuredCommunity,
} from '../src/data/communityCollection'

describe('community collection mapping and integrity', () => {
  test('exposes distinct ambassador and hosted event filters alongside existing categories', () => {
    expect([...COMMUNITY_FILTERS]).toEqual([
      'All',
      'Ambassador roles',
      'Hosted events',
      'Workshops',
      'Talks',
      'Mentoring',
      'Community',
    ])
  })

  test('maps ambassador roles 19, 20, 21, 22 with verified titles, dates, and linked events', () => {
    const byId = new Map(communityEntries.map((entry) => [entry.id, entry]))

    const codex = byId.get('21')!
    expect(codex.eventName).toBe('Codex Developer Ambassador')
    expect(codex.date).toBe('April 2026 - Present')
    expect(codex.isAmbassador).toBe(true)
    expect(codex.isHostedEvent).toBe(false)
    expect(codex.filterCategories).toEqual(['Ambassador roles'])
    expect(codex.hostedEvents.map((e) => e.id)).toEqual([
      'luma-devday-exchange-jakarta',
      'luma-astra',
    ])

    const cursor = byId.get('20')!
    expect(cursor.eventName).toBe('Cursor Developer Ambassador')
    expect(cursor.date).toBe('January 2026 - Present')
    expect(cursor.isAmbassador).toBe(true)
    expect(cursor.hostedEvents).toEqual([])

    const minimax = byId.get('19')!
    expect(minimax.eventName).toBe('MiniMax Developer Ambassador')
    expect(minimax.date).toBe('December 2025 - Present')
    expect(minimax.isAmbassador).toBe(true)
    expect(minimax.hostedEvents).toEqual([])

    const spacexai = byId.get('22')!
    expect(spacexai.eventName).toBe('SpaceXAI Ambassador')
    expect(spacexai.date).toBe('')
    expect(spacexai.date).not.toMatch(/present|ongoing/i)
    expect(spacexai.isAmbassador).toBe(true)
    expect(spacexai.isHostedEvent).toBe(false)
    expect(spacexai.filterCategories).toEqual(['Ambassador roles'])
    expect(spacexai.hostedEvents.map((e) => e.id)).toEqual(['luma-grok'])
  })

  test('marks all 16 dated host/co-host events as hosted irrespective of format and links only verified roles', () => {
    const byId = new Map(communityEntries.map((entry) => [entry.id, entry]))
    const expectedHostedIds = [
      'luma-devday-exchange-jakarta',
      'luma-astraflow',
      'luma-astra',
      'luma-grok',
      'luma-enterprise',
      'luma-cursor-aug',
      'luma-codex-build',
      'luma-models',
      'luma-codex-june',
      'luma-video',
      'luma-nix',
      'luma-cafe',
      'luma-cursor-jan',
      'luma-cursor-dec',
      '13',
      '14',
    ]

    const actualHostedIds = communityEntries.filter((entry) => entry.isHostedEvent).map((entry) => entry.id)
    expect(actualHostedIds).toEqual(expectedHostedIds)

    for (const id of expectedHostedIds) {
      const entry = byId.get(id)!
      expect(entry.filterCategories).toContain('Hosted events')
      expect(entry.filterCategories.length).toBe(2)
      expect(entry.kindLabel).toStartWith('Hosted event · ')
    }

    const devday = byId.get('luma-devday-exchange-jakarta')!
    expect(devday.eventName).toBe('DevDay Exchange Community: Jakarta')
    expect(devday.date).toBe('15 November 2026')
    expect(devday.venue).toBe('Garuda Spark Innovation Hub, fX Sudirman')
    expect(devday.category).toBe('Community')
    expect(devday.type).toBe('voluntary')
    expect(devday.filterCategories).toEqual(['Hosted events', 'Community'])
    expect(devday.kindLabel).toBe('Hosted event · Community')
    expect(devday.ambassadorRole?.id).toBe('21')
    expect(devday.role).toContain('Moderator and organizer; co-host with')
    expect(devday.links?.website).toBe('https://luma.com/dtu7sxtr')
    expect(devday.links?.linkedin).toBe(
      'https://www.linkedin.com/posts/naufaldirafif_thank-you-november-bulan-ini-beneran-hectic-activity-7530886949511872512-GAPo',
    )

    const astraflow = byId.get('luma-astraflow')!
    expect(astraflow.eventName).toBe('How to Start Building an AI SaaS for Enterprise with AstraFlow')
    expect(astraflow.date).toBe('10 October 2026')
    expect(astraflow.venue).toBe('Zoom')
    expect(astraflow.role).toBe('Co-host with UCLOUD Global')
    expect(astraflow.category).toBe('Workshops')
    expect(astraflow.type).toBe('voluntary')
    expect(astraflow.filterCategories).toEqual(['Hosted events', 'Workshops'])
    expect(astraflow.kindLabel).toBe('Hosted event · Workshops')
    expect(astraflow.ambassadorRole).toBeUndefined()
    expect(astraflow.links?.website).toBe('https://luma.com/c0socj8g')

    const astra = byId.get('luma-astra')!
    expect(astra.ambassadorRole?.id).toBe('21')
    expect(astra.links?.website).toBe('https://luma.com/a7x5kjwz')

    const grok = byId.get('luma-grok')!
    expect(grok.date).toBe('4 October 2026')
    expect(grok.venue).toBe('Ganara Art FX Sudirman, Jakarta')
    expect(grok.role).toBe('Co-host and speaker')
    expect(grok.category).toBe('Workshops')
    expect(grok.filterCategories).toEqual(['Hosted events', 'Workshops'])
    expect(grok.kindLabel).toBe('Hosted event · Workshops')
    expect(grok.ambassadorRole?.id).toBe('22')
    expect(grok.links?.website).toBe('https://luma.com/spacexai-zb6b')

    const uninferredIds = expectedHostedIds.filter(
      (id) => id !== 'luma-devday-exchange-jakarta' && id !== 'luma-astra' && id !== 'luma-grok',
    )
    for (const id of uninferredIds) {
      expect(byId.get(id)!.ambassadorRole).toBeUndefined()
    }
  })

  test('classifies November 2026 judging and IDSW organizing entries as unhosted volunteer Community without ambassador affiliation', () => {
    const byId = new Map(communityEntries.map((entry) => [entry.id, entry]))
    const novRecapUrl =
      'https://www.linkedin.com/posts/naufaldirafif_thank-you-november-bulan-ini-beneran-hectic-activity-7530886949511872512-GAPo'

    const seaLab = byId.get('openai-sea-lab-2026')!
    expect(seaLab.eventName).toBe('OpenAI x SEA Lab')
    expect(seaLab.date).toBe('7 November 2026')
    expect(seaLab.type).toBe('voluntary')
    expect(seaLab.category).toBe('Community')
    expect(seaLab.filterCategories).toEqual(['Community'])
    expect(seaLab.kindLabel).toBe('Community')
    expect(seaLab.role).toBe('Judge')
    expect(seaLab.isHostedEvent).toBe(false)
    expect(seaLab.isAmbassador).toBe(false)
    expect(seaLab.ambassadorRole).toBeUndefined()
    expect(seaLab.links?.linkedin).toBe(novRecapUrl)

    const idsw = byId.get('idsw-2026')!
    expect(idsw.eventName).toBe('IDSW 2026')
    expect(idsw.date).toBe('21–22 November 2026')
    expect(idsw.type).toBe('voluntary')
    expect(idsw.category).toBe('Community')
    expect(idsw.filterCategories).toEqual(['Community'])
    expect(idsw.kindLabel).toBe('Community')
    expect(idsw.role).toBe('Organizing team (marketing, social media, documentation & event operations)')
    expect(idsw.venue).toBeUndefined()
    expect(idsw.isHostedEvent).toBe(false)
    expect(idsw.isAmbassador).toBe(false)
    expect(idsw.ambassadorRole).toBeUndefined()
    expect(idsw.links?.linkedin).toBe(novRecapUrl)
  })

  test('keeps speaker-only, mentoring, volunteer entries 9, 10, 12, and featured selections preserved', () => {
    const byId = new Map(communityEntries.map((entry) => [entry.id, entry]))

    for (const speakerOnlyId of ['1', '2', '3', '4', '11']) {
      const entry = byId.get(speakerOnlyId)!
      expect(entry.isHostedEvent).toBe(false)
      expect(entry.isAmbassador).toBe(false)
      expect(entry.filterCategories).not.toContain('Hosted events')
    }

    for (const volunteerId of ['9', '10', '12']) {
      const entry = byId.get(volunteerId)!
      expect(entry.category).toBe('Community')
      expect(entry.filterCategories).toEqual(['Community'])
      expect(entry.isHostedEvent).toBe(false)
      expect(entry.isAmbassador).toBe(false)
    }

    expect(featuredCommunity.map((item) => item.entry.id)).toEqual([
      'luma-cursor-aug',
      '5',
      '11',
      '3',
      'luma-codex-build',
    ])
    expect(communityEntries.length).toBe(mentorSpeakerEngagements.length)
  })

  test('enforces build-time relationship integrity', () => {
    const validBase: MentorSpeakerItem[] = [
      { id: 'r1', eventName: 'Role', brief: 'Role brief', date: '', type: 'voluntary', entryKind: 'ambassador' },
      { id: 'e1', eventName: 'Event', brief: 'Event brief', date: '1 May 2026', type: 'voluntary', hosted: true, ambassadorRoleId: 'r1' },
    ]
    expect(() => buildCommunityEntries(validBase)).not.toThrow()

    expect(() =>
      buildCommunityEntries([
        { id: 'e1', eventName: 'Event', brief: 'Event brief', date: '1 May 2026', type: 'voluntary', hosted: true, ambassadorRoleId: 'missing' },
      ]),
    ).toThrow(/Missing ambassador role/)

    expect(() =>
      buildCommunityEntries([
        { id: 'v1', eventName: 'Volunteer', brief: 'Brief', date: '2020', type: 'voluntary' },
        { id: 'e1', eventName: 'Event', brief: 'Event brief', date: '1 May 2026', type: 'voluntary', hosted: true, ambassadorRoleId: 'v1' },
      ]),
    ).toThrow(/non-ambassador/)

    expect(() =>
      buildCommunityEntries([
        { id: 'r1', eventName: 'Role', brief: 'Role brief', date: '', type: 'voluntary', entryKind: 'ambassador' },
        { id: 'e1', eventName: 'Event', brief: 'Event brief', date: '1 May 2026', type: 'speaker', ambassadorRoleId: 'r1' },
      ]),
    ).toThrow(/must be marked hosted/)

    expect(() =>
      buildCommunityEntries([
        { id: 'dup', eventName: 'One', brief: 'Brief', date: '2026', type: 'speaker' },
        { id: 'dup', eventName: 'Two', brief: 'Brief', date: '2026', type: 'speaker' },
      ]),
    ).toThrow(/Duplicate/)
  })
})
