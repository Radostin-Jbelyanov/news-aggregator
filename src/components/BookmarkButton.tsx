function BookmarkButton({
  saved,
  onToggle,
  className = '',
}: {
  saved: boolean
  onToggle: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      className={`icon-button bookmark ${saved ? 'bookmark-saved' : ''} ${className}`.trim()}
      aria-label={saved ? 'Remove bookmark' : 'Save article'}
      aria-pressed={saved}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onToggle()
      }}
    >
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4h10v16l-5-3-5 3z" />
      </svg>
    </button>
  )
}

export default BookmarkButton
