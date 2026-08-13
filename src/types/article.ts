export type DateRange = 'any' | 'day' | 'week' | 'month'

export type SortBy = 'recent' | 'oldest'

export type Category =
  | 'all'
  | 'Business'
  | 'Technology'
  | 'Science'
  | 'Sports'
  | 'Culture'
  | 'World'
  | 'Health'

export type FeedTopic = Exclude<Category, 'all'>

export type Provider = 'guardian' | 'newsapi' | 'nyt'

export type SourceFilter = 'all' | Provider

export type LoadStatus = 'idle' | 'loading' | 'error' | 'empty' | 'ready'

export const PROVIDER_LABELS: Record<Provider, string> = {
  guardian: 'The Guardian',
  newsapi: 'NewsAPI',
  nyt: 'The New York Times',
}

export function isProvider(value: unknown): value is Provider {
  return value === 'guardian' || value === 'newsapi' || value === 'nyt'
}

export type Article = {
  id: string
  title: string
  url: string
  imageUrl: string
  source: string
  provider: Provider
  category: string
  publishedAt: string
  description: string
  author: string
}

export function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function formatPublishedDate(publishedAt: string): string {
  const date = new Date(publishedAt)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export function estimateReadingTime(text: string): string | null {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  if (words === 0) {
    return null
  }

  const minutes = Math.max(1, Math.round(words / 200))
  return `${minutes} min read`
}

export function formatRelativeTime(publishedAt: string): string {
  const time = Date.parse(publishedAt)
  if (Number.isNaN(time)) {
    return ''
  }

  const diff = Date.now() - time
  const minutes = Math.max(0, Math.floor(diff / 60000))

  if (minutes < 60) {
    return `${Math.max(1, minutes)}m ago`
  }

  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return `${hours}h ago`
  }

  return `${Math.floor(hours / 24)}d ago`
}

export function mergeArticles(...groups: Article[][]): Article[] {
  const seen = new Set<string>()
  const merged: Article[] = []

  for (const articles of groups) {
    for (const article of articles) {
      const url = article.url.trim().toLowerCase().replace(/\/+$/, '')
      const key = url || article.title.trim().toLowerCase()
      if (!key || seen.has(key)) {
        continue
      }
      seen.add(key)
      merged.push(article)
    }
  }

  return merged.sort((a, b) => {
    const aTime = Date.parse(a.publishedAt)
    const bTime = Date.parse(b.publishedAt)
    return (Number.isNaN(bTime) ? 0 : bTime) - (Number.isNaN(aTime) ? 0 : aTime)
  })
}

export function toCategory(value: string): Category {
  if (
    value === 'Business' ||
    value === 'Technology' ||
    value === 'Science' ||
    value === 'Sports' ||
    value === 'Culture' ||
    value === 'World' ||
    value === 'Health'
  ) {
    return value
  }
  return 'all'
}

export function toDateRange(value: string): DateRange {
  if (value === 'day' || value === 'week' || value === 'month') {
    return value
  }
  return 'any'
}

export function toSortBy(value: string): SortBy {
  if (value === 'oldest') {
    return 'oldest'
  }
  return 'recent'
}

export function sortArticles(articles: Article[], sortBy: SortBy): Article[] {
  const direction = sortBy === 'oldest' ? 1 : -1
  return [...articles].sort((a, b) => {
    const aTime = Date.parse(a.publishedAt)
    const bTime = Date.parse(b.publishedAt)
    const aValue = Number.isNaN(aTime) ? 0 : aTime
    const bValue = Number.isNaN(bTime) ? 0 : bTime
    return (aValue - bValue) * direction
  })
}

export function toSourceFilter(value: string): SourceFilter {
  if (isProvider(value)) {
    return value
  }
  return 'all'
}

export function sourceFilterLabel(source: SourceFilter): string {
  if (source === 'all') {
    return 'All sources'
  }
  return PROVIDER_LABELS[source]
}

export function rangeStart(range: DateRange): Date | null {
  if (range === 'any') {
    return null
  }

  const start = new Date()
  const days = range === 'day' ? 1 : range === 'week' ? 7 : 30
  start.setTime(start.getTime() - days * 24 * 60 * 60 * 1000)
  return start
}

export function filterByPublishedAt(articles: Article[], from: Date | null): Article[] {
  if (!from) {
    return articles
  }

  const fromTime = from.getTime()
  return articles.filter((article) => {
    const time = Date.parse(article.publishedAt)
    return !Number.isNaN(time) && time >= fromTime
  })
}
