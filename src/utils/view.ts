export type AppView = 'home' | 'my-feed' | 'saved' | 'trending' | 'article'

export function articleHash(id: string): string {
  return `#article/${encodeURIComponent(id)}`
}

export function hashForView(view: AppView): string {
  if (view === 'my-feed') {
    return 'my-feed'
  }
  if (view === 'saved') {
    return 'saved'
  }
  if (view === 'trending') {
    return 'trending'
  }
  return 'home'
}

export function backLabelForView(view: AppView): string {
  if (view === 'my-feed') {
    return 'Back to My Feed'
  }
  if (view === 'saved') {
    return 'Back to Saved'
  }
  if (view === 'trending') {
    return 'Back to Trending'
  }
  return 'Back to Home'
}

export function parseAppHash(hash: string): { view: AppView; articleId: string | null } {
  const value = hash.replace(/^#/, '')

  if (value === 'saved') {
    return { view: 'saved', articleId: null }
  }

  if (value === 'my-feed') {
    return { view: 'my-feed', articleId: null }
  }

  if (value === 'trending') {
    return { view: 'trending', articleId: null }
  }

  if (value.startsWith('article/')) {
    try {
      return {
        view: 'article',
        articleId: decodeURIComponent(value.slice('article/'.length)),
      }
    } catch {
      return { view: 'home', articleId: null }
    }
  }

  return { view: 'home', articleId: null }
}
