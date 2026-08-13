import type { AppView } from '../utils/view'
import type { Category, DateRange, SourceFilter } from '../types/article'
import { toCategory, toDateRange, toSourceFilter } from '../types/article'

function Header({
  searchValue,
  onSearchChange,
  onSearchSubmit,
  dateRange,
  onDateRangeChange,
  selectedCategory,
  onCategoryChange,
  selectedSource,
  onSourceChange,
  onApplyFilters,
  view,
}: {
  searchValue: string
  onSearchChange: (value: string) => void
  onSearchSubmit: () => void
  dateRange: DateRange
  onDateRangeChange: (value: DateRange) => void
  selectedCategory: Category
  onCategoryChange: (value: Category) => void
  selectedSource: SourceFilter
  onSourceChange: (value: SourceFilter) => void
  onApplyFilters: () => void
  view: AppView
}) {
  return (
    <header className="header">
      <button type="button" className="icon-button menu-button" aria-label="Open menu">
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <a href="#home" className="logo">
        <span className="logo-mark">N</span>
        <h1>Newsly</h1>
      </a>

      <nav className="nav" aria-label="Primary">
        <a
          href="#home"
          className={`nav-link${view === 'home' ? ' nav-link-active' : ''}`}
          aria-current={view === 'home' ? 'page' : undefined}
        >
          Home
        </a>
        <a
          href="#my-feed"
          className={`nav-link${view === 'my-feed' ? ' nav-link-active' : ''}`}
          aria-current={view === 'my-feed' ? 'page' : undefined}
        >
          My Feed
        </a>
        <a
          href="#trending"
          className={`nav-link${view === 'trending' ? ' nav-link-active' : ''}`}
          aria-current={view === 'trending' ? 'page' : undefined}
        >
          Trending
        </a>
        <a
          href="#saved"
          className={`nav-link${view === 'saved' ? ' nav-link-active' : ''}`}
          aria-current={view === 'saved' ? 'page' : undefined}
        >
          Saved
        </a>
      </nav>

      <div className="search-row">
        <form
          className="search"
          onSubmit={(event) => {
            event.preventDefault()
            onSearchSubmit()
          }}
        >
          <label className="sr-only" htmlFor="site-search">
            Search articles, topics or sources
          </label>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="site-search"
            type="search"
            placeholder="Search articles, topics or sources..."
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          <kbd>⌘K</kbd>
        </form>
        <button type="button" className="icon-button filter-button" aria-label="Filters" onClick={onApplyFilters}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
        </button>
      </div>

      <div className="header-actions">
        <button type="button" className="icon-button search-toggle" aria-label="Search" onClick={onSearchSubmit}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>
        <button type="button" className="icon-button theme-button" aria-label="Toggle theme">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" />
          </svg>
        </button>
        <button type="button" className="icon-button" aria-label="Notifications">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 9a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
            <path d="M10 20a2 2 0 0 0 4 0" />
          </svg>
          <span className="notification-badge">2</span>
        </button>
        <button type="button" className="avatar" aria-label="Account" />
      </div>

      <div className="quick-filters">
        <label className="chip-field">
          <span className="sr-only">Date</span>
          <select
            value={dateRange}
            onChange={(event) => onDateRangeChange(toDateRange(event.target.value))}
          >
            <option value="any">Any time</option>
            <option value="day">Past 24 hours</option>
            <option value="week">Past 7 days</option>
            <option value="month">Past 30 days</option>
          </select>
        </label>
        <label className="chip-field">
          <span className="sr-only">Category</span>
          <select
            value={selectedCategory}
            onChange={(event) => onCategoryChange(toCategory(event.target.value))}
          >
            <option value="all">All categories</option>
            <option value="Business">Business</option>
            <option value="Technology">Technology</option>
            <option value="Science">Science</option>
            <option value="Sports">Sports</option>
            <option value="Culture">Culture</option>
            <option value="World">World</option>
          </select>
        </label>
        <label className="chip-field source-filter">
          <span className="sr-only">Source</span>
          <select
            value={selectedSource}
            onChange={(event) => onSourceChange(toSourceFilter(event.target.value))}
          >
            <option value="all">All sources</option>
            <option value="guardian">The Guardian</option>
            <option value="newsapi">NewsAPI</option>
            <option value="nyt">The New York Times</option>
          </select>
        </label>
        <button type="button" className="icon-button" aria-label="Filter settings" onClick={onApplyFilters}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
        </button>
      </div>
    </header>
  )
}

export default Header
