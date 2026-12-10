# parts-web

Web client for an auto parts catalog: browse by category, pick your vehicle, search by part number or text. Includes a small admin for managing parts. Backend: [parts-api](https://github.com/llianand94/vue-api-ssr-pet-project).

**Stack:** Vue 3 (`<script setup>`, TypeScript), Vue Router, Pinia, Vite, Express (SSR), Unhead, Vitest.

## Features

- **Server-side rendering** of the public pages: canonical URLs, meta tags, JSON-LD (`Product`, `BreadcrumbList`), `sitemap.xml`, `robots.txt`.
- **Part page** with all part numbers and a specifications table (also in the JSON-LD).
- **Search** by part number (spaces and dashes are ignored: `0 986-494 105` finds `0986494105`) and by text, with the match highlighted. A part page links back to the results it was opened from.
- **My vehicle** filter, remembered in a cookie.
- **Admin** (`/admin`, client-only, behind a login):
  - **Dashboard:** quick actions, "needs attention" counts (parts without a price, part numbers, specifications or vehicles) that open the matching filtered list, parts per category, recently changed parts.
  - **Parts list:** search, category and "missing data" filters kept in the URL, paging with a remembered page size, delete with a confirm dialog, and a Back button that returns to where you came from.
  - **Part form:** part numbers, specifications, slug suggestion, fitment editor, and a warning before leaving with unsaved changes.
  - **CSV import** (`/admin/import`): upload a file to add or update parts in bulk; a summary and a table of the rows that were skipped, with the reason.

## Setup

The API must be running first (see its README).

```bash
npm install
cp .env.example .env   # set VITE_API_URL and VITE_SITE_URL
npm run dev            # http://localhost:5173
```

| Variable        | Description                                                                    |
| --------------- | ------------------------------------------------------------------------------ |
| `VITE_API_URL`  | Absolute URL of the API including `/api`: the server renders pages in Node     |
| `VITE_SITE_URL` | Public origin, no trailing slash; used for canonical links and structured data |
| `VITE_DEMO_EMAIL`, `VITE_DEMO_PASSWORD` | Optional. A public read-only demo account (role `DEMO` in the API), offered on the admin login page. They end up in the browser bundle: never the real admin |

`PORT` changes the server port (default 5173).

## Scripts

| Command              | Description                                      |
| -------------------- | ------------------------------------------------ |
| `npm run dev`        | SSR server with Vite middleware and hot reload   |
| `npm run build`      | Type-check, then build the client and the server |
| `npm start`          | Serve the production build from `dist/`          |
| `npm test`           | Unit tests (Vitest)                              |
| `npm run type-check` | `vue-tsc`                                        |

## Structure

```
server.ts        Express server: dev (Vite) and production runtimes
src/
  api/           API calls (one `apiCall` wrapper for server and browser)
  components/    feature components (admin/ holds the admin ones)
  config/        constants and settings
  hooks/         composables (list query, confirm dialog, vehicle)
  layouts/       public and admin layouts
  router/        public and admin routes
  stores/        Pinia stores (created per request on the server)
  ui/            generic UI (pagination, highlight, breadcrumbs)
  utils/         pure helpers, covered by tests
  views/         pages
```

## Notes

- Pages are a function of the URL (`?q=`, `?category=`, `?page=`, `?limit=`), so links are shareable and canonical.
- The admin is not server-rendered, so its state (for example the saved page size) may live in the browser; public pages never depend on it.
