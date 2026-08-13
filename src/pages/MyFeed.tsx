import type { Article, FeedTopic, LoadStatus, Provider } from '../types/article'
import ArticleCard from '../components/ArticleCard'
import {
  FEED_SOURCES,
  FEED_TOPICS,
  hasFeedPreferences,
  sourceLabel,
  type FeedPreferences,
} from '../utils/feedPreferences'

function MyFeed({
  articles,
  status,
  preferences,
  customizing,
  onToggleCustomize,
  onToggleCategory,
  onToggleSource,
  isSaved,
  onToggleSaved,
  onOpen,
}: {
  articles: Article[]
  status: LoadStatus
  preferences: FeedPreferences
  customizing: boolean
  onToggleCustomize: () => void
  onToggleCategory: (topic: FeedTopic) => void
  onToggleSource: (source: Provider) => void
  isSaved: (id: string) => boolean
  onToggleSaved: (article: Article) => void
  onOpen: (article: Article) => void
}) {
  const hasPreferences = hasFeedPreferences(preferences)

  return (
    <section className="section feed-section">
      <div className="section-head">
        <h2 className="section-title">My Feed</h2>
        <button type="button" className="text-button" onClick={onToggleCustomize}>
          Customize feed
        </button>
      </div>

      {hasPreferences ? (
        <div className="feed-chips">
          {preferences.categories.map((topic) => (
            <span key={topic} className="feed-chip">
              {topic}
            </span>
          ))}
          {preferences.sources.map((source) => (
            <span key={source} className="feed-chip">
              {sourceLabel(source)}
            </span>
          ))}
        </div>
      ) : null}

      {customizing ? (
        <div className="feed-customize">
          <div className="feed-customize-group">
            <h3 className="feed-customize-label">Topics</h3>
            <div className="feed-chips">
              {FEED_TOPICS.map((topic) => {
                const selected = preferences.categories.includes(topic)
                return (
                  <button
                    key={topic}
                    type="button"
                    className={`feed-choice${selected ? ' feed-choice-active' : ''}`}
                    aria-pressed={selected}
                    onClick={() => onToggleCategory(topic)}
                  >
                    {topic}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="feed-customize-group">
            <h3 className="feed-customize-label">Sources</h3>
            <div className="feed-chips">
              {FEED_SOURCES.map((source) => {
                const selected = preferences.sources.includes(source.value)
                return (
                  <button
                    key={source.value}
                    type="button"
                    className={`feed-choice${selected ? ' feed-choice-active' : ''}`}
                    aria-pressed={selected}
                    onClick={() => onToggleSource(source.value)}
                  >
                    {source.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      ) : null}

      {!hasPreferences ? (
        <div className="saved-empty">
          <p className="saved-empty-title">Personalize your feed</p>
          <p className="saved-empty-copy">Choose the topics and sources you want to follow.</p>
          <button type="button" className="apply-button feed-empty-button" onClick={onToggleCustomize}>
            Customize feed
          </button>
        </div>
      ) : status === 'loading' || status === 'idle' ? (
        <p className="status-message">Loading articles…</p>
      ) : status === 'error' ? (
        <p className="status-message">Unable to load articles right now.</p>
      ) : status === 'empty' || articles.length === 0 ? (
        <div className="saved-empty">
          <p className="saved-empty-title">No matching articles</p>
          <p className="saved-empty-copy">Try adding more topics or sources.</p>
        </div>
      ) : (
        <div className="saved-grid">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              saved={isSaved(article.id)}
              onToggleSaved={() => onToggleSaved(article)}
              onOpen={() => onOpen(article)}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default MyFeed
