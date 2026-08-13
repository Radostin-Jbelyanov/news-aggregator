import { useEffect, useRef, useState } from 'react'
import type { Article } from '../types/article'
import { estimateReadingTime, formatPublishedDate } from '../types/article'
import ArticleImage from '../components/ArticleImage'
import BookmarkButton from '../components/BookmarkButton'

function ArticleDetail({
  article,
  saved,
  onToggleSaved,
  onBack,
  backLabel = 'Back to Home',
}: {
  article: Article
  saved: boolean
  onToggleSaved: () => void
  onBack: () => void
  backLabel?: string
}) {
  const [shareMessage, setShareMessage] = useState('')
  const shareTimer = useRef(0)
  const published = formatPublishedDate(article.publishedAt)
  const readingTime = estimateReadingTime(article.description)

  useEffect(() => {
    return () => {
      window.clearTimeout(shareTimer.current)
    }
  }, [])

  async function shareArticle() {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: article.title,
          url: article.url,
        })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
      }
    }

    try {
      await navigator.clipboard.writeText(article.url)
      setShareMessage('Link copied')
      window.clearTimeout(shareTimer.current)
      shareTimer.current = window.setTimeout(() => setShareMessage(''), 2000)
    } catch {
      setShareMessage('')
    }
  }

  return (
    <article className="article-page">
      <div className="article-toolbar">
        <button type="button" className="article-back" onClick={onBack}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6 9 12l6 6" />
          </svg>
          {backLabel}
        </button>
        <div className="article-actions">
          {shareMessage ? <span className="share-feedback" aria-live="polite">{shareMessage}</span> : null}
          <BookmarkButton saved={saved} onToggle={onToggleSaved} />
          <button type="button" className="icon-button" aria-label="Share article" onClick={() => void shareArticle()}>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12v8h16v-8" />
              <path d="M12 16V4" />
              <path d="m8 8 4-4 4 4" />
            </svg>
          </button>
        </div>
      </div>

      <div className="article-layout">
        <div className="article-copy">
          <span className="badge" data-category={article.category}>
            {article.category}
          </span>
          <h2 className="article-headline">{article.title}</h2>
          <p className="article-meta">
            <span>{article.source}</span>
            {published ? <span> · {published}</span> : null}
            {readingTime ? <span> · {readingTime}</span> : null}
            {article.author ? <span> · {article.author}</span> : null}
          </p>
        </div>
        <ArticleImage className="article-photo" src={article.imageUrl} alt={article.title} />
        <div className="article-body">
          {article.description ? <p className="article-summary">{article.description}</p> : null}
          <a
            className="read-full"
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Read full article
          </a>
        </div>
      </div>
    </article>
  )
}

export default ArticleDetail
