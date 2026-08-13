import fallbackImage from '../assets/climate.jpg'
import type { Article, Category, DateRange } from '../types/article'
import { rangeStart, stripHtml } from '../types/article'

type GuardianFields = {
  thumbnail?: string
  trailText?: string
  byline?: string
}

type GuardianResult = {
  id: string
  webTitle: string
  webUrl: string
  webPublicationDate: string
  sectionName?: string
  fields?: GuardianFields
}

type GuardianSearchResponse = {
  response: {
    status: string
    results: GuardianResult[]
  }
}

function mapCategory(sectionName: string): string {
  const section = sectionName.toLowerCase()

  if (section.includes('environment') || section.includes('climate')) {
    return 'Climate'
  }
  if (section.includes('technology')) {
    return 'Technology'
  }
  if (section.includes('business') || section.includes('money')) {
    return 'Business'
  }
  if (
    section.includes('world') ||
    section.includes('uk news') ||
    section.includes('us news') ||
    section.includes('australia') ||
    section.includes('politics')
  ) {
    return 'World'
  }
  if (section.includes('science')) {
    return 'Science'
  }
  if (section.includes('health') || section.includes('wellbeing') || section.includes('medical')) {
    return 'Health'
  }
  if (
    section.includes('culture') ||
    section.includes('film') ||
    section.includes('music') ||
    section.includes('books') ||
    section.includes('art')
  ) {
    return 'Culture'
  }
  if (section.includes('travel')) {
    return 'Travel'
  }
  if (section.includes('sport') || section.includes('football')) {
    return 'Sports'
  }

  return sectionName
}

function mapArticle(result: GuardianResult): Article | null {
  if (!result.id || !result.webTitle || !result.webUrl || !result.webPublicationDate) {
    return null
  }

  return {
    id: result.id,
    title: result.webTitle,
    url: result.webUrl,
    imageUrl: result.fields?.thumbnail ?? fallbackImage,
    source: 'The Guardian',
    provider: 'guardian',
    category: mapCategory(result.sectionName ?? ''),
    publishedAt: result.webPublicationDate,
    description: stripHtml(result.fields?.trailText ?? ''),
    author: stripHtml(result.fields?.byline ?? ''),
  }
}

export async function fetchGuardianArticles(
  query = '',
  dateRange: DateRange = 'any',
  category: Category = 'all',
  signal?: AbortSignal,
): Promise<Article[]> {
  const apiKey = import.meta.env.VITE_GUARDIAN_API_KEY

  if (!apiKey) {
    throw new Error('The Guardian API key is not configured.')
  }

  const params = new URLSearchParams({
    'api-key': apiKey,
    'show-fields': 'thumbnail,trailText,byline',
    'page-size': '12',
    'order-by': 'newest',
  })

  const trimmed = query.trim()
  if (trimmed) {
    params.set('q', trimmed)
  }

  const from = rangeStart(dateRange)
  if (from) {
    params.set('from-date', from.toISOString().slice(0, 10))
  }

  const sections: Partial<Record<Exclude<Category, 'all'>, string>> = {
    Business: 'business',
    Technology: 'technology',
    Science: 'science',
    Sports: 'sport',
    Culture: 'culture',
    World: 'world',
  }

  if (category === 'Health') {
    if (!trimmed) {
      params.set('q', 'health')
    }
  } else if (category !== 'all') {
    const section = sections[category]
    if (section) {
      params.set('section', section)
    }
  }

  const response = await fetch(`https://content.guardianapis.com/search?${params}`, { signal })

  if (!response.ok) {
    throw new Error('Unable to load articles right now.')
  }

  const data = (await response.json()) as GuardianSearchResponse

  if (data.response?.status !== 'ok' || !Array.isArray(data.response.results)) {
    throw new Error('Unable to load articles right now.')
  }

  return data.response.results.flatMap((result) => {
    const article = mapArticle(result)
    return article ? [article] : []
  })
}
