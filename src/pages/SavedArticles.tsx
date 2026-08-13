import type { Article } from '../types/article'
import ArticleCard from '../components/ArticleCard'

function SavedArticles({
  articles,
  isSaved,
  onToggleSaved,
  onOpen,
  onHome,
}: {
  articles: Article[]
  isSaved: (id: string) => boolean
  onToggleSaved: (article: Article) => void
  onOpen: (article: Article) => void
  onHome: () => void
}) {
  return (
    <section className="section saved-section">
      <div className="section-head">
        <h2 className="section-title">Saved</h2>
        <button type="button" className="text-button" onClick={onHome}>
          Back to Home
        </button>
      </div>
      {articles.length === 0 ? (
        <div className="saved-empty">
          <p className="saved-empty-title">No saved articles yet</p>
          <p className="saved-empty-copy">Bookmark articles to read them later.</p>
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

export default SavedArticles
