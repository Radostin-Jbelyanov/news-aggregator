import { useEffect, useState } from 'react'
import { isProvider, type FeedTopic, type Provider } from '../types/article'
import { type FeedPreferences, FEED_TOPICS, hasFeedPreferences } from '../utils/feedPreferences'

const STORAGE_KEY = 'newsly:feedPreferences'

const emptyPreferences: FeedPreferences = {
  categories: [],
  sources: [],
}

function isFeedTopic(value: unknown): value is FeedTopic {
  return FEED_TOPICS.some((topic) => topic === value)
}

function readPreferences(): FeedPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return emptyPreferences
    }

    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      return emptyPreferences
    }

    const item = parsed as Record<string, unknown>
    const categories = Array.isArray(item.categories)
      ? item.categories.filter(isFeedTopic).filter((topic, index, list) => list.indexOf(topic) === index)
      : []
    const sources = Array.isArray(item.sources)
      ? item.sources.filter(isProvider).filter((source, index, list) => list.indexOf(source) === index)
      : []

    return { categories, sources }
  } catch {
    return emptyPreferences
  }
}

function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

export function useFeedPreferences() {
  const [preferences, setPreferences] = useState<FeedPreferences>(readPreferences)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
    } catch {
      return
    }
  }, [preferences])

  function toggleCategory(topic: FeedTopic) {
    setPreferences((current) => ({
      ...current,
      categories: toggleValue(current.categories, topic),
    }))
  }

  function toggleSource(source: Provider) {
    setPreferences((current) => ({
      ...current,
      sources: toggleValue(current.sources, source),
    }))
  }

  return {
    preferences,
    hasPreferences: hasFeedPreferences(preferences),
    toggleCategory,
    toggleSource,
  }
}
