import type { Article, Category, DateRange, SourceFilter } from '../types/article'
import { fetchGuardianArticles } from '../api/guardian'
import { fetchNewsApiArticles } from '../api/newsApi'
import { fetchNytArticles } from '../api/nyt'

export function providerFetches(
  query: string,
  dateRange: DateRange,
  category: Category,
  source: SourceFilter,
  signal: AbortSignal,
): Promise<Article[]>[] {
  const fetches: Promise<Article[]>[] = []

  if (source === 'all' || source === 'guardian') {
    fetches.push(fetchGuardianArticles(query, dateRange, category, signal))
  }
  if (source === 'all' || source === 'newsapi') {
    fetches.push(fetchNewsApiArticles(query, dateRange, category, signal))
  }
  if (source === 'all' || source === 'nyt') {
    fetches.push(fetchNytArticles(query, dateRange, category, signal))
  }

  return fetches
}

export function fulfilledArticleGroups(results: PromiseSettledResult<Article[]>[]): {
  groups: Article[][]
  allAborted: boolean
} {
  const groups = results
    .filter((result): result is PromiseFulfilledResult<Article[]> => result.status === 'fulfilled')
    .map((result) => result.value)

  const allAborted =
    groups.length === 0 &&
    results.every(
      (result) =>
        result.status === 'rejected' &&
        result.reason instanceof DOMException &&
        result.reason.name === 'AbortError',
    )

  return { groups, allAborted }
}
