import type { Article } from '../types/article'
import { providerFetches } from './providers'

export type TrendingTopic = {
  label: string
  score: number
}

const STOP_WORDS = new Set([
  'about', 'after', 'against', 'also', 'been', 'before', 'being', 'between',
  'could', 'from', 'have', 'into', 'just', 'like', 'more', 'most', 'only',
  'other', 'over', 'said', 'says', 'should', 'some', 'such', 'than', 'that',
  'their', 'them', 'then', 'there', 'these', 'they', 'this', 'those', 'through',
  'under', 'until', 'very', 'were', 'what', 'when', 'where', 'which', 'while',
  'will', 'with', 'would', 'your', 'year', 'years', 'make', 'made', 'back',
  'first', 'last', 'next', 'still', 'since', 'amid', 'among', 'across',
])

const CANONICAL: Record<string, string> = {
  ai: 'Artificial Intelligence',
  'artificial intelligence': 'Artificial Intelligence',
  climate: 'Climate',
  'climate change': 'Climate',
  apple: 'Apple',
  technology: 'Technology',
  business: 'Business',
  world: 'World',
  science: 'Science',
  sports: 'Sports',
  sport: 'Sports',
  culture: 'Culture',
  health: 'Health',
}

const PHRASES = [
  'artificial intelligence',
  'climate change',
  'stock market',
]

function recencyWeight(publishedAt: string): number {
  const time = Date.parse(publishedAt)
  if (Number.isNaN(time)) {
    return 1
  }

  const hours = Math.max(0, (Date.now() - time) / 3_600_000)
  if (hours <= 24) {
    return 3
  }
  if (hours <= 72) {
    return 2
  }
  if (hours <= 168) {
    return 1.4
  }
  return 1
}

function titleCase(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function canonicalLabel(value: string): string {
  const key = value.trim().toLowerCase()
  return CANONICAL[key] ?? titleCase(value.trim())
}

function addScore(scores: Map<string, number>, label: string, amount: number) {
  const key = canonicalLabel(label)
  if (!key) {
    return
  }
  scores.set(key, (scores.get(key) ?? 0) + amount)
}

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOP_WORDS.has(word))
}

export function trendingFetches(signal: AbortSignal): Promise<Article[]>[] {
  return providerFetches('', 'any', 'all', 'all', signal)
}

export function deriveTrendingTopics(articles: Article[]): TrendingTopic[] {
  const scores = new Map<string, number>()
  const mentions = new Map<string, number>()

  function bump(label: string, amount: number) {
    const key = canonicalLabel(label)
    addScore(scores, key, amount)
    mentions.set(key, (mentions.get(key) ?? 0) + 1)
  }

  for (const article of articles) {
    const weight = recencyWeight(article.publishedAt)
    if (article.category.trim()) {
      bump(article.category, weight * 2)
    }

    const haystack = `${article.title} ${article.description}`.toLowerCase()
    for (const phrase of PHRASES) {
      if (haystack.includes(phrase)) {
        bump(phrase, weight * 2.5)
      }
    }

    const titleTokens = tokens(article.title)
    for (const word of titleTokens) {
      bump(word, weight)
    }

    for (let index = 0; index < titleTokens.length - 1; index += 1) {
      bump(`${titleTokens[index]} ${titleTokens[index + 1]}`, weight * 1.6)
    }
  }

  return [...scores.entries()]
    .map(([label, score]) => ({ label, score, count: mentions.get(label) ?? 0 }))
    .filter((topic) => topic.count >= 2 || topic.score >= 4)
    .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label))
    .slice(0, 8)
    .map(({ label, score }) => ({ label, score }))
}

export function articleMatchesTopic(article: Article, topic: string): boolean {
  const needle = topic.trim().toLowerCase()
  if (!needle) {
    return true
  }

  if (canonicalLabel(article.category).toLowerCase() === needle) {
    return true
  }

  const haystack = `${article.category} ${article.title} ${article.description}`.toLowerCase()
  if (haystack.includes(needle)) {
    return true
  }

  if (needle === 'artificial intelligence') {
    return /\bai\b/.test(haystack)
  }

  return false
}

export function rankTrendingArticles(articles: Article[], topic: string | null): Article[] {
  const scored = articles.map((article) => {
    const recency = recencyWeight(article.publishedAt)
    const matched = topic ? articleMatchesTopic(article, topic) : true
    const relevance = topic ? (matched ? 4 : 0) : 1
    const time = Date.parse(article.publishedAt)
    return {
      article,
      score: recency * relevance,
      time: Number.isNaN(time) ? 0 : time,
    }
  })

  const visible = topic ? scored.filter((item) => item.score > 0) : scored
  return visible
    .sort((a, b) => b.score - a.score || b.time - a.time)
    .map((item) => item.article)
}
