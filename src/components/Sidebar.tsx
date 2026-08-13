import { sources } from '../data/data'
import type { Category, DateRange, SortBy, SourceFilter } from '../types/article'
import { toCategory, toDateRange, toSortBy, toSourceFilter } from '../types/article'

function Sidebar({
  searchValue,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  selectedCategory,
  onCategoryChange,
  selectedSource,
  onSourceChange,
  sortBy,
  onSortByChange,
  onApplyFilters,
  onClearAll,
}: {
  searchValue: string
  onSearchChange: (value: string) => void
  dateRange: DateRange
  onDateRangeChange: (value: DateRange) => void
  selectedCategory: Category
  onCategoryChange: (value: Category) => void
  selectedSource: SourceFilter
  onSourceChange: (value: SourceFilter) => void
  sortBy: SortBy
  onSortByChange: (value: SortBy) => void
  onApplyFilters: () => void
  onClearAll: () => void
}) {
  return (
    <aside className="sidebar">
      <form
        className="panel"
        onSubmit={(event) => {
          event.preventDefault()
          onApplyFilters()
        }}
      >
        <div className="panel-head">
          <h2 className="section-title">Filters</h2>
          <button type="button" className="text-button" onClick={onClearAll}>
            Clear all
          </button>
        </div>

        <label className="field">
          <span className="field-label">Search keyword</span>
          <span className="input-wrap">
            <svg className="field-icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              className="input input-icon"
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </span>
        </label>

        <label className="field">
          <span className="field-label">Date</span>
          <span className="input-wrap">
            <svg className="field-icon" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="4" y="5" width="16" height="16" rx="2" />
              <path d="M8 3v4M16 3v4M4 11h16" />
            </svg>
            <select
              className="input input-icon"
              value={dateRange}
              onChange={(event) => onDateRangeChange(toDateRange(event.target.value))}
            >
              <option value="any">Any time</option>
              <option value="day">Past 24 hours</option>
              <option value="week">Past 7 days</option>
              <option value="month">Past 30 days</option>
            </select>
          </span>
        </label>

        <label className="field">
          <span className="field-label">Category</span>
          <span className="input-wrap">
            <select
              className="input"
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
          </span>
        </label>

        <label className="field">
          <span className="field-label">Source</span>
          <span className="input-wrap">
            <select
              className="input"
              value={selectedSource}
              onChange={(event) => onSourceChange(toSourceFilter(event.target.value))}
            >
              <option value="all">All sources</option>
              <option value="guardian">The Guardian</option>
              <option value="newsapi">NewsAPI</option>
              <option value="nyt">The New York Times</option>
            </select>
          </span>
        </label>

        <label className="field">
          <span className="field-label">Sort by</span>
          <span className="input-wrap">
            <select className="input" value={sortBy} onChange={(event) => onSortByChange(toSortBy(event.target.value))}>
              <option value="recent">Most recent</option>
              <option value="oldest">Oldest</option>
            </select>
          </span>
        </label>

        <button type="submit" className="apply-button">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
          Apply Filters
        </button>
      </form>

      <section className="panel">
        <div className="panel-head">
          <h2 className="section-title">Your Sources</h2>
          <button type="button" className="text-button">
            Edit
          </button>
        </div>
        <ul className="source-list">
          {sources.map((source) => (
            <li key={source.name} className="source-item">
              <span className="source-mark" style={{ background: source.color }}>
                {source.name[0]}
              </span>
              <span className="source-name">{source.name}</span>
              <svg className="star" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m12 3 2.6 6.6H21l-5.2 4 2 6.4L12 16.8 6.2 20l2-6.4L3 9.6h6.4z" />
              </svg>
            </li>
          ))}
        </ul>
        <button type="button" className="text-button">
          + Add more sources
        </button>
      </section>
    </aside>
  )
}

export default Sidebar
