import type { Article } from '../types/article'
import { formatRelativeTime } from '../types/article'
import { articleHash } from '../utils/view'
import ArticleImage from './ArticleImage'
import BookmarkButton from './BookmarkButton'

function ArticleCard({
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
    <article className="card">
      <a className="card-open" href={articleHash(article.id)} onClick={onOpen}>
        <ArticleImage className="card-image" src={article.imageUrl} alt="" />
        <div className="card-body">
          <span className="badge" data-category={article.category}>
            {article.category}
          </span>
          <h3 className="card-title">{article.title}</h3>
          <p className="meta">
            {article.source}
            {relativeTime ? ` • ${relativeTime}` : ''}
          </p>
        </div>
      </a>
      <BookmarkButton className="card-bookmark" saved={saved} onToggle={onToggleSaved} />
    </article>
  )
}

export default ArticleCard
