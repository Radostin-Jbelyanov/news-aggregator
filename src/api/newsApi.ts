import fallbackImage from '../assets/climate.jpg'
import type { Article, Category, DateRange } from '../types/article'
import { filterByPublishedAt, rangeStart, stripHtml } from '../types/article'

type NewsApiSource = {
  name: string | null
}

type NewsApiItem = {
  title: string | null
  url: string | null
  urlToImage: string | null
  publishedAt: string | null
  description: string | null
  author: string | null
  content: string | null
  source: NewsApiSource
}

type NewsApiResponse = {
  status: string
  articles: NewsApiItem[]
}

const newsApiHeadlinesCategory: Partial<Record<Exclude<Category, 'all'>, string>> = {
  Business: 'business',
  Technology: 'technology',
  Science: 'science',
  Sports: 'sports',
  World: 'general',
  Health: 'health',
}

const newsApiQueryTerm: Record<Exclude<Category, 'all'>, string> = {
  Business: 'business',
  Technology: 'technology',
  Science: 'science',
  Sports: 'sports',
  Culture: 'culture OR arts',
  World: 'world',
  Health: 'health',
}

function newsApiSearchQuery(keyword: string, category: Category): string {
  const categoryQuery = category === 'all' ? '' : newsApiQueryTerm[category]
  if (keyword && categoryQuery) {
    return `(${keyword}) AND (${categoryQuery})`
  }
  return keyword || categoryQuery
}

function mapArticle(item: NewsApiItem, category: Category): Article | null {
  if (!item.title || item.title === '[Removed]' || !item.url || !item.publishedAt) {
    return null
  }

  return {
    id: item.url,
    title: item.title,
    url: item.url,
    imageUrl: item.urlToImage ?? fallbackImage,
    source: item.source?.name || 'Unknown',
    provider: 'newsapi',
    category: category === 'all' ? 'World' : category,
    publishedAt: item.publishedAt,
    description: stripHtml(item.description || item.content || '').replace(/\[\+\d+\s+chars\]$/i, '').trim(),
    author: stripHtml(item.author ?? ''),
  }
}

export async function fetchNewsApiArticles(
  query = '',
  dateRange: DateRange = 'any',
  category: Category = 'all',
  signal?: AbortSignal,
): Promise<Article[]> {
  const apiKey = import.meta.env.VITE_NEWS_API_KEY

  if (!apiKey) {
    throw new Error('Unable to load articles right now.')
  }

  const trimmed = query.trim()
  const from = rangeStart(dateRange)
  const headlinesCategory = category === 'all' ? undefined : newsApiHeadlinesCategory[category]
  const useEverything = Boolean(trimmed) || (category !== 'all' && !headlinesCategory)
  const searchQuery = newsApiSearchQuery(trimmed, useEverything ? category : 'all')

  const params = useEverything
    ? new URLSearchParams({
        q: searchQuery,
        sortBy: 'publishedAt',
        pageSize: '12',
      })
    : new URLSearchParams({
        country: 'us',
        pageSize: '12',
      })

  if (!useEverything && headlinesCategory) {
    params.set('category', headlinesCategory)
  }

  if (useEverything && from) {
    params.set('from', from.toISOString())
  }

  const endpoint = useEverything ? 'everything' : 'top-headlines'

  const response = await fetch(`https://newsapi.org/v2/${endpoint}?${params}`, {
    headers: {
      'X-Api-Key': apiKey,
    },
    signal,
  })

  if (!response.ok) {
    throw new Error('Unable to load articles right now.')
  }

  const data = (await response.json()) as NewsApiResponse

  if (data.status !== 'ok' || !Array.isArray(data.articles)) {
    throw new Error('Unable to load articles right now.')
  }

  const articles = data.articles.flatMap((item) => {
    const article = mapArticle(item, category)
    return article ? [article] : []
  })

  if (!useEverything) {
    return filterByPublishedAt(articles, from)
  }

  return articles
}
