import { PROVIDER_LABELS, type FeedTopic, type Provider } from '../types/article'

export type FeedPreferences = {
  categories: FeedTopic[]
  sources: Provider[]
}

export const FEED_TOPICS: FeedTopic[] = [
  'Technology',
  'Business',
  'World',
  'Science',
  'Sports',
  'Culture',
  'Health',
]

export const FEED_SOURCES: { value: Provider; label: string }[] = [
  { value: 'guardian', label: PROVIDER_LABELS.guardian },
  { value: 'newsapi', label: PROVIDER_LABELS.newsapi },
  { value: 'nyt', label: PROVIDER_LABELS.nyt },
]

export function hasFeedPreferences(preferences: FeedPreferences): boolean {
  return preferences.categories.length > 0 || preferences.sources.length > 0
}

export function sourceLabel(provider: Provider): string {
  return PROVIDER_LABELS[provider]
}
