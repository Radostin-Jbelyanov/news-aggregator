import type { Article } from '../types/article'
import { formatRelativeTime } from '../types/article'
import { articleHash } from '../utils/view'
import ArticleImage from './ArticleImage'
import BookmarkButton from './BookmarkButton'

function CompactArticle({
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
    <article className="compact">
      <a className="compact-open" href={articleHash(article.id)} onClick={onOpen}>
        <ArticleImage className="compact-image" src={article.imageUrl} alt="" />
        <div className="compact-body">
          <span className="badge" data-category={article.category}>
            {article.category}
          </span>
          <h3 className="compact-title">{article.title}</h3>
          <p className="meta">
            {article.source}
            {relativeTime ? ` • ${relativeTime}` : ''}
          </p>
        </div>
      </a>
      <BookmarkButton saved={saved} onToggle={onToggleSaved} />
    </article>
  )
}

export default CompactArticle
