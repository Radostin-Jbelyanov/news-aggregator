# Newsly

Newsly is a React + TypeScript news aggregator that combines live articles from The Guardian, NewsAPI, and The New York Times into a single, filterable reading experience.

## Features

- Three news providers with a shared article model
- Keyword search
- Date, category, source, and sort filters
- Personalized My Feed
- Trending topics derived from live articles
- Saved articles and bookmarks
- Article Detail with share and publisher links
- Responsive desktop, tablet, and mobile layouts

## Tech Stack

- React
- TypeScript
- Vite
- native `fetch`
- Docker

## Data Sources

- [The Guardian Open Platform](https://open-platform.theguardian.com/)
- [NewsAPI](https://newsapi.org/)
- [New York Times Article Search API](https://developer.nytimes.com/)

## Environment Setup

Copy `.env.example` to `.env` and add your own keys:

```bash
cp .env.example .env
```

```
VITE_GUARDIAN_API_KEY=
VITE_NEWS_API_KEY=
VITE_NYT_API_KEY=
```

Do not commit `.env` or real API keys.

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Lint

```bash
npm run lint
```

## Docker

Vite inlines `VITE_*` values at **build** time, so keys must be passed as build arguments:

```bash
docker build -t newsly \
  --build-arg VITE_GUARDIAN_API_KEY=your_guardian_key \
  --build-arg VITE_NEWS_API_KEY=your_news_api_key \
  --build-arg VITE_NYT_API_KEY=your_nyt_key \
  .
```

```bash
docker run --rm -p 8080:80 newsly
```

Then open `http://localhost:8080`.

Do not copy a real `.env` file into the image. `.dockerignore` excludes `.env` and `.env.local`.

## Architecture

- `src/api/` — provider-specific fetch and response mapping
- `src/components/` — reusable UI (cards, header, sidebar, images, bookmarks)
- `src/pages/` — Home, My Feed, Trending, Saved, Article Detail
- `src/hooks/` — localStorage preferences/bookmarks and hash view state
- `src/types/` — shared `Article` model and filter helpers
- `src/utils/` — merge/feed/trending/navigation helpers
- `src/App.tsx` — application coordinator (filters, fetching, caching, page composition)

## API limitations

Provider availability, CORS rules, and rate limits depend on each developer plan. NewsAPI’s browser (CORS) policy is especially restrictive on some plans, so that source may fail in a frontend-only app while Guardian and NYT still load.

`VITE_*` credentials are included in the browser bundle. This is a frontend-only take-home implementation. A production application should normally proxy credentialed third-party requests through a backend where provider terms and architecture require it.

## Design decisions

- Normalized `Article` model so Home, My Feed, Trending, Saved, and Article Detail share one shape
- `Promise.allSettled` so one provider failure does not blank the whole feed
- URL/title deduplication after merge
- `localStorage` for bookmarks (`newsly:savedArticles`) and My Feed preferences (`newsly:feedPreferences`)
- Hash-based navigation (`#home`, `#my-feed`, `#trending`, `#saved`, `#article/...`) without a router library
