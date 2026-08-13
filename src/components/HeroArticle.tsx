import type { Article } from '../types/article'
import { formatRelativeTime } from '../types/article'
import { articleHash } from '../utils/view'
import ArticleImage from './ArticleImage'
import BookmarkButton from './BookmarkButton'

function HeroArticle({
  article,
  saved,
  onToggleSaved,
  onOpen,
}: {
  article: Article
  saved: boolean
  onToggleSaved: () => void
  onOpen: () => void
}) {
  const relativeTime = formatRelativeTime(article.publishedAt)

  return (
    <article className="hero">
      <a
        className="hero-open"
        href={articleHash(article.id)}
        aria-label={article.title}
        onClick={onOpen}
      />
      <ArticleImage className="hero-image" src={article.imageUrl} alt="" />
      <div className="hero-overlay">
        <div className="hero-top">
          <span className="badge" data-category={article.category}>
            {article.category}
          </span>
          <BookmarkButton className="hero-bookmark" saved={saved} onToggle={onToggleSaved} />
        </div>
        <h3 className="hero-title">{article.title}</h3>
        <p className="meta">
          {article.source}
          {relativeTime ? ` • ${relativeTime}` : ''}
        </p>
        <div className="hero-controls" aria-hidden="true">
          <div className="dots">
            <button type="button" className="dot dot-active" tabIndex={-1} />
            <button type="button" className="dot" tabIndex={-1} />
            <button type="button" className="dot" tabIndex={-1} />
            <button type="button" className="dot" tabIndex={-1} />
          </div>
          <div className="hero-arrows">
            <button type="button" className="hero-arrow" tabIndex={-1}>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 6 9 12l6 6" />
              </svg>
            </button>
            <button type="button" className="hero-arrow" tabIndex={-1}>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export default HeroArticle
