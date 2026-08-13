import { useMemo } from 'react'
import type { Article, LoadStatus } from '../types/article'
import ArticleCard from '../components/ArticleCard'
import { deriveTrendingTopics, rankTrendingArticles } from '../utils/trendingLogic'

function Trending({
  pool,
  selectedTopic,
  status,
  onSelectTopic,
  isSaved,
  onToggleSaved,
  onOpen,
}: {
  pool: Article[]
  selectedTopic: string | null
  status: LoadStatus
  onSelectTopic: (topic: string | null) => void
  isSaved: (id: string) => boolean
  onToggleSaved: (article: Article) => void
  onOpen: (article: Article) => void
}) {
  const topics = useMemo(() => deriveTrendingTopics(pool), [pool])
  const articles = useMemo(() => rankTrendingArticles(pool, selectedTopic), [pool, selectedTopic])
  const emptyTitle = selectedTopic ? 'No articles found for this topic' : 'No trending articles right now'
  const emptyCopy = selectedTopic
    ? 'Try another trending topic.'
    : 'Check back soon for the latest stories.'

  return (
    <section className="section trending-page">
      <div className="section-head">
        <h2 className="section-title">Trending</h2>
      </div>
      <p className="trending-lede">Discover what people are talking about right now.</p>

      {topics.length > 0 ? (
        <div className="trending-topic-row">
          <button
            type="button"
            className={`feed-choice${selectedTopic === null ? ' feed-choice-active' : ''}`}
            aria-pressed={selectedTopic === null}
            onClick={() => onSelectTopic(null)}
          >
            All Trending
          </button>
          {topics.map((topic) => {
            const selected = selectedTopic === topic.label
            return (
              <button
                key={topic.label}
                type="button"
                className={`feed-choice${selected ? ' feed-choice-active' : ''}`}
                aria-pressed={selected}
                onClick={() => onSelectTopic(topic.label)}
              >
                {topic.label}
              </button>
            )
          })}
        </div>
      ) : null}

      <div className="section-head">
        <h3 className="section-title">Trending Now</h3>
      </div>

      {status === 'loading' || status === 'idle' ? (
        <p className="status-message">Loading articles…</p>
      ) : status === 'error' ? (
        <p className="status-message">Unable to load articles right now.</p>
      ) : articles.length === 0 ? (
        <div className="saved-empty">
          <p className="saved-empty-title">{emptyTitle}</p>
          <p className="saved-empty-copy">{emptyCopy}</p>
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

export default Trending
