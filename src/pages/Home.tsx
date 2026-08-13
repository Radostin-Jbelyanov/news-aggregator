import HeroArticle from '../components/HeroArticle'
import CompactArticle from '../components/CompactArticle'
import ArticleCard from '../components/ArticleCard'
import type { Article, LoadStatus } from '../types/article'

function Home({
  articles,
  status,
  errorMessage,
  emptyMessage,
  isSaved,
  onToggleSaved,
  onOpen,
}: {
  articles: Article[]
  status: LoadStatus
  errorMessage: string
  emptyMessage: string
  isSaved: (id: string) => boolean
  onToggleSaved: (article: Article) => void
  onOpen: (article: Article) => void
}) {
  const heroStory = articles[0]
  const compactStories = articles.slice(1, 4)
  const moreStories = articles.slice(4, 8)

  if (status === 'loading' || status === 'idle') {
    return (
      <>
        <p className="status-message">Loading articles…</p>
        <HomeTrendingTopics />
      </>
    )
  }

  if (status === 'error') {
    return (
      <>
        <p className="status-message">{errorMessage}</p>
        <HomeTrendingTopics />
      </>
    )
  }

  if (status === 'empty') {
    return (
      <>
        <p className="status-message">{emptyMessage}</p>
        <HomeTrendingTopics />
      </>
    )
  }

  return (
    <>
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">Top Stories</h2>
          <button type="button" className="text-button">
            View all
          </button>
        </div>
        <div className="top-stories">
          {heroStory ? (
            <HeroArticle
              article={heroStory}
              saved={isSaved(heroStory.id)}
              onToggleSaved={() => onToggleSaved(heroStory)}
              onOpen={() => onOpen(heroStory)}
            />
          ) : null}
          {compactStories.length > 0 ? (
            <div className="compact-list">
              {compactStories.map((article) => (
                <CompactArticle
                  key={article.id}
                  article={article}
                  saved={isSaved(article.id)}
                  onToggleSaved={() => onToggleSaved(article)}
                  onOpen={() => onOpen(article)}
                />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {moreStories.length > 0 ? (
        <section className="section">
          <div className="section-head">
            <h2 className="section-title">More For You</h2>
            <button type="button" className="text-button">
              View all
            </button>
          </div>
          <div className="more-grid">
            {moreStories.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                saved={isSaved(article.id)}
                onToggleSaved={() => onToggleSaved(article)}
                onOpen={() => onOpen(article)}
              />
            ))}
          </div>
        </section>
      ) : null}

      <HomeTrendingTopics />
    </>
  )
}

function HomeTrendingTopics() {
  return (
    <section className="section trending-section">
      <div className="section-head">
        <h2 className="section-title">Trending Topics</h2>
      </div>
      <div className="trending-row">
        <button type="button" className="topic-chip">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3 9.5 9.5 3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5z" />
          </svg>
          Artificial Intelligence
        </button>
        <button type="button" className="topic-chip">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 19c4-1 6-6 6-10 3 1 6 4 6 8 0 3-2 5-5 5-4 0-7-1-7-3z" />
            <path d="M9 9c1-3 3-5 6-6" />
          </svg>
          Climate Change
        </button>
        <button type="button" className="topic-chip">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />
            <path d="M12 7c1-2 3-3 4-3" />
          </svg>
          Apple
        </button>
        <button type="button" className="topic-chip">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 16 9 11l4 4 7-8" />
            <path d="M16 7h4v4" />
          </svg>
          Stock Market
        </button>
        <button type="button" className="topic-chip">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
          </svg>
          Space
        </button>
        <button type="button" className="topic-chip">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 4h10v12H5z" />
            <path d="m8 8 2 2 4-4" />
            <path d="M9 16v4M7 20h4" />
          </svg>
          Elections
        </button>
        <button type="button" className="topic-chip">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-7-4.5-7-11a7 7 0 0 1 14 0c0 6.5-7 11-7 11z" />
          </svg>
          Ukraine
        </button>
        <button type="button" className="topic-more" aria-label="More topics">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
      </div>
    </section>
  )
}

export default Home
