import { useEffect, useRef, useState } from 'react'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import ArticleDetail from './pages/ArticleDetail'
import Home from './pages/Home'
import SavedArticles from './pages/SavedArticles'
import MyFeed from './pages/MyFeed'
import Trending from './pages/Trending'
import type { Article, Category, DateRange, LoadStatus, SortBy, SourceFilter } from './types/article'
import { filterByPublishedAt, mergeArticles, rangeStart, sortArticles, sourceFilterLabel } from './types/article'
import { feedFetches, filterFeedArticles } from './utils/feed'
import { fulfilledArticleGroups, providerFetches } from './utils/providers'
import { trendingFetches } from './utils/trendingLogic'
import { useSavedArticles } from './hooks/useSavedArticles'
import { useFeedPreferences } from './hooks/useFeedPreferences'
import { useHashView } from './hooks/useHashView'
import { backLabelForView, hashForView, type AppView } from './utils/view'

function emptyResultsMessage(query: string, source: SourceFilter): string {
  if (query) {
    return `No articles found for "${query}".`
  }
  if (source !== 'all') {
    return `No articles found from ${sourceFilterLabel(source)}.`
  }
  return 'No articles found.'
}

function App() {
  const [articles, setArticles] = useState<Article[]>([])
  const [status, setStatus] = useState<Exclude<LoadStatus, 'idle'>>('loading')
  const [errorMessage, setErrorMessage] = useState('Unable to load articles right now.')
  const [searchInput, setSearchInput] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [dateRange, setDateRange] = useState<DateRange>('any')
  const [selectedCategory, setSelectedCategory] = useState<Category>('all')
  const [appliedCategory, setAppliedCategory] = useState<Category>('all')
  const [selectedSource, setSelectedSource] = useState<SourceFilter>('all')
  const [appliedSource, setAppliedSource] = useState<SourceFilter>('all')
  const [selectedSort, setSelectedSort] = useState<SortBy>('recent')
  const [appliedSort, setAppliedSort] = useState<SortBy>('recent')
  const { view, articleId } = useHashView()
  const { saved, isSaved, toggleSaved } = useSavedArticles()
  const { preferences, hasPreferences, toggleCategory, toggleSource } = useFeedPreferences()
  const [openedArticle, setOpenedArticle] = useState<Article | null>(null)
  const [feedArticles, setFeedArticles] = useState<Article[]>([])
  const [feedStatus, setFeedStatus] = useState<LoadStatus>('idle')
  const [customizingFeed, setCustomizingFeed] = useState(false)
  const feedCache = useRef({ key: '', articles: [] as Article[] })
  const [trendingArticles, setTrendingArticles] = useState<Article[]>([])
  const [trendingStatus, setTrendingStatus] = useState<LoadStatus>('idle')
  const [trendingTopic, setTrendingTopic] = useState<string | null>(null)
  const [detailReturn, setDetailReturn] = useState<AppView>('home')
  const trendingCache = useRef({ loaded: false, articles: [] as Article[] })

  useEffect(() => {
    const controller = new AbortController()

    async function loadArticles() {
      setStatus('loading')

      const results = await Promise.allSettled(
        providerFetches(submittedQuery, dateRange, appliedCategory, appliedSource, controller.signal),
      )

      if (controller.signal.aborted) {
        return
      }

      const { groups, allAborted } = fulfilledArticleGroups(results)

      if (groups.length === 0) {
        if (allAborted) {
          return
        }
        setErrorMessage('Unable to load articles right now.')
        setStatus('error')
        return
      }

      const items = filterByPublishedAt(mergeArticles(...groups), rangeStart(dateRange))

      if (items.length === 0) {
        setStatus('empty')
        return
      }

      setArticles(items)
      setStatus('ready')
    }

    void loadArticles()

    return () => {
      controller.abort()
    }
  }, [submittedQuery, dateRange, appliedCategory, appliedSource])

  useEffect(() => {
    if (view !== 'my-feed' || !hasPreferences) {
      return
    }

    const key = JSON.stringify(preferences)
    const controller = new AbortController()

    async function loadFeed() {
      if (feedCache.current.key === key) {
        const cached = feedCache.current.articles
        await Promise.resolve()
        if (controller.signal.aborted) {
          return
        }
        setFeedArticles(cached)
        setFeedStatus(cached.length > 0 ? 'ready' : 'empty')
        return
      }

      await Promise.resolve()
      if (controller.signal.aborted) {
        return
      }
      setFeedStatus('loading')

      const results = await Promise.allSettled(feedFetches(preferences, controller.signal))

      if (controller.signal.aborted) {
        return
      }

      const { groups, allAborted } = fulfilledArticleGroups(results)

      if (groups.length === 0) {
        if (allAborted) {
          return
        }
        setFeedStatus('error')
        return
      }

      const items = filterFeedArticles(mergeArticles(...groups), preferences)
      feedCache.current = { key, articles: items }
      setFeedArticles(items)
      setFeedStatus(items.length > 0 ? 'ready' : 'empty')
    }

    void loadFeed()

    return () => {
      controller.abort()
    }
  }, [view, hasPreferences, preferences])

  useEffect(() => {
    if (view !== 'trending') {
      return
    }

    const homeUnfiltered =
      submittedQuery === '' &&
      dateRange === 'any' &&
      appliedCategory === 'all' &&
      appliedSource === 'all' &&
      status === 'ready'
    const controller = new AbortController()

    async function loadTrending() {
      if (trendingCache.current.loaded) {
        const cached = trendingCache.current.articles
        await Promise.resolve()
        if (controller.signal.aborted) {
          return
        }
        setTrendingArticles(cached)
        setTrendingStatus(cached.length > 0 ? 'ready' : 'empty')
        return
      }

      if (homeUnfiltered) {
        await Promise.resolve()
        if (controller.signal.aborted) {
          return
        }
        trendingCache.current = { loaded: true, articles }
        setTrendingArticles(articles)
        setTrendingStatus(articles.length > 0 ? 'ready' : 'empty')
        return
      }

      await Promise.resolve()
      if (controller.signal.aborted) {
        return
      }
      setTrendingStatus('loading')

      const results = await Promise.allSettled(trendingFetches(controller.signal))

      if (controller.signal.aborted) {
        return
      }

      const { groups, allAborted } = fulfilledArticleGroups(results)

      if (groups.length === 0) {
        if (allAborted) {
          return
        }
        setTrendingStatus('error')
        return
      }

      const items = mergeArticles(...groups)
      trendingCache.current = { loaded: true, articles: items }
      setTrendingArticles(items)
      setTrendingStatus(items.length > 0 ? 'ready' : 'empty')
    }

    void loadTrending()

    return () => {
      controller.abort()
    }
  }, [view, submittedQuery, dateRange, appliedCategory, appliedSource, status, articles])

  function applyFilters() {
    const nextQuery = searchInput.trim()
    if (
      selectedCategory === appliedCategory &&
      selectedSource === appliedSource &&
      nextQuery === submittedQuery &&
      selectedSort === appliedSort
    ) {
      return
    }
    setSubmittedQuery(nextQuery)
    setAppliedCategory(selectedCategory)
    setAppliedSource(selectedSource)
    setAppliedSort(selectedSort)
  }

  function clearAll() {
    setSearchInput('')
    setSubmittedQuery('')
    setDateRange('any')
    setSelectedCategory('all')
    setAppliedCategory('all')
    setSelectedSource('all')
    setAppliedSource('all')
    setSelectedSort('recent')
    setAppliedSort('recent')
  }

  function rememberArticle(article: Article) {
    setOpenedArticle(article)
    if (view !== 'article') {
      setDetailReturn(view)
    }
  }

  function goBackFromArticle() {
    window.location.hash = hashForView(detailReturn)
  }

  function goHome() {
    window.location.hash = 'home'
  }

  const selectedArticle = articleId
    ? (openedArticle?.id === articleId
      ? openedArticle
      : (articles.find((article) => article.id === articleId) ??
        feedArticles.find((article) => article.id === articleId) ??
        trendingArticles.find((article) => article.id === articleId) ??
        saved.find((article) => article.id === articleId) ??
        null))
    : null

  return (
    <div className="page">
      <Header
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={() => {
          setSubmittedQuery(searchInput.trim())
          goHome()
        }}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedSource={selectedSource}
        onSourceChange={setSelectedSource}
        onApplyFilters={applyFilters}
        view={view}
      />
      <div className={`layout${view === 'home' ? '' : ' layout-page'}`}>
        {view === 'home' ? (
          <Sidebar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedSource={selectedSource}
            onSourceChange={setSelectedSource}
            sortBy={selectedSort}
            onSortByChange={setSelectedSort}
            onApplyFilters={applyFilters}
            onClearAll={clearAll}
          />
        ) : null}
        <main className="main">
          {view === 'my-feed' ? (
            <MyFeed
              articles={feedArticles}
              status={feedStatus}
              preferences={preferences}
              customizing={customizingFeed}
              onToggleCustomize={() => setCustomizingFeed((open) => !open)}
              onToggleCategory={toggleCategory}
              onToggleSource={toggleSource}
              isSaved={isSaved}
              onToggleSaved={toggleSaved}
              onOpen={rememberArticle}
            />
          ) : view === 'trending' ? (
            <Trending
              pool={trendingArticles}
              selectedTopic={trendingTopic}
              status={trendingStatus}
              onSelectTopic={setTrendingTopic}
              isSaved={isSaved}
              onToggleSaved={toggleSaved}
              onOpen={rememberArticle}
            />
          ) : view === 'saved' ? (
            <SavedArticles
              articles={saved}
              isSaved={isSaved}
              onToggleSaved={toggleSaved}
              onOpen={rememberArticle}
              onHome={goHome}
            />
          ) : view === 'article' ? (
            selectedArticle ? (
              <ArticleDetail
                article={selectedArticle}
                saved={isSaved(selectedArticle.id)}
                onToggleSaved={() => toggleSaved(selectedArticle)}
                onBack={goBackFromArticle}
                backLabel={backLabelForView(detailReturn)}
              />
            ) : status === 'loading' ? (
              <p className="status-message">Loading articles…</p>
            ) : (
              <div className="saved-empty">
                <p className="saved-empty-title">This article is no longer available.</p>
                <button type="button" className="text-button" onClick={goHome}>
                  Back to Home
                </button>
              </div>
            )
          ) : (
            <Home
              articles={sortArticles(articles, appliedSort)}
              status={status}
              errorMessage={errorMessage}
              emptyMessage={emptyResultsMessage(submittedQuery, appliedSource)}
              isSaved={isSaved}
              onToggleSaved={toggleSaved}
              onOpen={rememberArticle}
            />
          )}
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Primary">
        <a
          href="#home"
          className={`bottom-nav-item${view === 'home' ? ' bottom-nav-item-active' : ''}`}
          aria-current={view === 'home' ? 'page' : undefined}
        >
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 11 12 4l8 7v9H4z" />
            <path d="M10 20v-6h4v6" />
          </svg>
          Home
        </a>
        <a
          href="#my-feed"
          className={`bottom-nav-item${view === 'my-feed' ? ' bottom-nav-item-active' : ''}`}
          aria-current={view === 'my-feed' ? 'page' : undefined}
        >
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 6h14M5 12h10M5 18h7" />
          </svg>
          My Feed
        </a>
        <a
          href="#trending"
          className={`bottom-nav-item${view === 'trending' ? ' bottom-nav-item-active' : ''}`}
          aria-current={view === 'trending' ? 'page' : undefined}
        >
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 16 9 11l4 4 7-8" />
            <path d="M16 7h4v4" />
          </svg>
          Trending
        </a>
        <a
          href="#saved"
          className={`bottom-nav-item${view === 'saved' ? ' bottom-nav-item-active' : ''}`}
          aria-current={view === 'saved' ? 'page' : undefined}
        >
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 4h10v16l-5-3-5 3z" />
          </svg>
          Saved
        </a>
        <a href="#home" className="bottom-nav-item">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 19c1.5-3 4-4.5 7-4.5S17.5 16 19 19" />
          </svg>
          Profile
        </a>
      </nav>
    </div>
  )
}

export default App
