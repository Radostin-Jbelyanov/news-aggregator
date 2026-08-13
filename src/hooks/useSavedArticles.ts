import { useEffect, useState } from 'react'
import { isProvider, type Article } from '../types/article'

const STORAGE_KEY = 'newsly:savedArticles'

function toSavedArticle(value: unknown): Article | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const item = value as Record<string, unknown>
  if (typeof item.id !== 'string' || !item.id.trim()) {
    return null
  }
  if (typeof item.title !== 'string' || !item.title.trim()) {
    return null
  }
  if (typeof item.url !== 'string' || !item.url.trim()) {
    return null
  }
  if (!isProvider(item.provider)) {
    return null
  }
  if (typeof item.publishedAt !== 'string' || !item.publishedAt) {
    return null
  }

  return {
    id: item.id,
    title: item.title,
    url: item.url,
    imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : '',
    source: typeof item.source === 'string' && item.source ? item.source : 'Unknown',
    provider: item.provider,
    category: typeof item.category === 'string' && item.category ? item.category : 'World',
    publishedAt: item.publishedAt,
    description: typeof item.description === 'string' ? item.description : '',
    author: typeof item.author === 'string' ? item.author : '',
  }
}

function readSavedArticles(): Article[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    const seen = new Set<string>()
    const articles: Article[] = []
    for (const item of parsed) {
      const article = toSavedArticle(item)
      if (!article || seen.has(article.id)) {
        continue
      }
      seen.add(article.id)
      articles.push(article)
    }
    return articles
  } catch {
    return []
  }
}

export function useSavedArticles() {
  const [saved, setSaved] = useState<Article[]>(readSavedArticles)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
    } catch {
      return
    }
  }, [saved])

  function isSaved(id: string): boolean {
    return saved.some((article) => article.id === id)
  }

  function toggleSaved(article: Article) {
    setSaved((current) => {
      if (current.some((item) => item.id === article.id)) {
        return current.filter((item) => item.id !== article.id)
      }
      return [article, ...current]
    })
  }

  return { saved, isSaved, toggleSaved }
}
