import type { Article, Category, Provider } from '../types/article'
import type { FeedPreferences } from './feedPreferences'
import { fetchGuardianArticles } from '../api/guardian'
import { fetchNewsApiArticles } from '../api/newsApi'
import { fetchNytArticles } from '../api/nyt'

function fetchProvider(
  provider: Provider,
  category: Category,
  signal: AbortSignal,
): Promise<Article[]> {
  if (provider === 'guardian') {
    return fetchGuardianArticles('', 'any', category, signal)
  }
  if (provider === 'newsapi') {
    return fetchNewsApiArticles('', 'any', category, signal)
  }
  return fetchNytArticles('', 'any', category, signal)
}

export function feedFetches(preferences: FeedPreferences, signal: AbortSignal): Promise<Article[]>[] {
  const providers: Provider[] =
    preferences.sources.length > 0 ? preferences.sources : ['guardian', 'newsapi', 'nyt']
  const topics = preferences.categories
  const fetches: Promise<Article[]>[] = []

  for (const provider of providers) {
    if (provider === 'newsapi' && topics.length > 0) {
      for (const topic of topics) {
        fetches.push(fetchNewsApiArticles('', 'any', topic, signal))
      }
      continue
    }

    if (topics.length === 1) {
      fetches.push(fetchProvider(provider, topics[0], signal))
      continue
    }

    fetches.push(fetchProvider(provider, 'all', signal))
  }

  return fetches
}

export function filterFeedArticles(articles: Article[], preferences: FeedPreferences): Article[] {
  const topicSet = new Set(preferences.categories.map((topic) => topic.toLowerCase()))
  const sourceSet = new Set(preferences.sources)

  return articles.filter((article) => {
    const sourceOk = sourceSet.size === 0 || sourceSet.has(article.provider)
    const topicOk = topicSet.size === 0 || topicSet.has(article.category.toLowerCase())
    return sourceOk && topicOk
  })
}
