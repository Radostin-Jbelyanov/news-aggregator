import fallbackImage from '../assets/climate.jpg'
import type { Article, Category, DateRange } from '../types/article'
import { rangeStart, stripHtml } from '../types/article'

type NytHeadline = {
  main: string
}

type NytImage = {
  url?: string
}

type NytMultimedia =
  | NytImage[]
  | {
      default?: NytImage
      thumbnail?: NytImage
    }

type NytByline = {
  original?: string
}

type NytDoc = {
  _id: string
  web_url: string
  pub_date: string
  section_name?: string
  headline: NytHeadline
  source?: string
  abstract?: string
  snippet?: string
  lead_paragraph?: string
  byline?: NytByline
  multimedia?: NytMultimedia
}

type NytSearchResponse = {
  status: string
  response: {
    docs: NytDoc[]
  }
}

function nytImageUrl(multimedia: NytMultimedia | undefined): string {
  let url: string | undefined

  if (Array.isArray(multimedia)) {
    url = multimedia.find((item) => item.url)?.url
  } else {
    url = multimedia?.default?.url ?? multimedia?.thumbnail?.url
  }

  if (!url) {
    return fallbackImage
  }

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  return `https://www.nytimes.com/${url.replace(/^\/+/, '')}`
}

function mapArticle(doc: NytDoc): Article | null {
  if (!doc._id || !doc.headline?.main || !doc.web_url || !doc.pub_date) {
    return null
  }

  return {
    id: doc._id,
    title: doc.headline.main,
    url: doc.web_url,
    imageUrl: nytImageUrl(doc.multimedia),
    source: doc.source || 'The New York Times',
    provider: 'nyt',
    category: doc.section_name || 'World',
    publishedAt: doc.pub_date,
    description: stripHtml(doc.abstract || doc.snippet || doc.lead_paragraph || ''),
    author: stripHtml(doc.byline?.original ?? ''),
  }
}

export async function fetchNytArticles(
  query = '',
  dateRange: DateRange = 'any',
  category: Category = 'all',
  signal?: AbortSignal,
): Promise<Article[]> {
  const apiKey = import.meta.env.VITE_NYT_API_KEY

  if (!apiKey) {
    throw new Error('Unable to load articles right now.')
  }

  const params = new URLSearchParams({
    'api-key': apiKey,
    sort: 'newest',
  })

  const trimmed = query.trim()
  if (trimmed) {
    params.set('q', trimmed)
  }

  const from = rangeStart(dateRange)
  if (from) {
    params.set('begin_date', from.toISOString().slice(0, 10).replaceAll('-', ''))
  }

  const sections: Record<Exclude<Category, 'all'>, string> = {
    Business: 'Business',
    Technology: 'Technology',
    Science: 'Science',
    Sports: 'Sports',
    Culture: 'Arts',
    World: 'World',
    Health: 'Health',
  }

  if (category !== 'all') {
    params.set('fq', `section_name:("${sections[category]}")`)
  }

  const response = await fetch(
    `https://api.nytimes.com/svc/search/v2/articlesearch.json?${params}`,
    { signal },
  )

  if (!response.ok) {
    throw new Error('Unable to load articles right now.')
  }

  const data = (await response.json()) as NytSearchResponse

  if (data.status !== 'OK' || !Array.isArray(data.response?.docs)) {
    throw new Error('Unable to load articles right now.')
  }

  return data.response.docs.flatMap((doc) => {
    const article = mapArticle(doc)
    return article ? [article] : []
  })
}
