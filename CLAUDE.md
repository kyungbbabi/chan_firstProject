# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Working preferences

- The user is a Korean developer learning English. Correct errors in their English first, then answer in English with the Korean translation inline (right after each point), not in a separate block.
- Guide-only mode: explain what to change and show snippets, but do not Edit/Write project files unless the user explicitly asks (e.g. via `/init`). They apply changes themselves in IntelliJ.

## Commands

Backend (`backend/`, Spring Boot 3.4.4, Java 17, Gradle):
- Run: `./gradlew bootRun` (needs MySQL on `localhost:3306`, database `chandb`, user/password in `application.yml`)
- Build: `./gradlew build`
- Test all: `./gradlew test` — single test: `./gradlew test --tests "com.example.chanproject01.Chanproject01ApplicationTests"`. Only a context-load test exists, and it needs the MySQL DB up.

Frontend (`frontend/`, Create React App 5, React 18, MUI 5):
- Install: `npm install`; run dev server: `npm start` (port 3000)
- Build: `npm run build`; tests: `npm test`

The root `package.json` (express/firebase-admin, `client`/`server` scripts) is a leftover and unused; ignore it.

## Architecture

Monorepo: Spring Boot REST API (`:8080`) + React SPA (`:3000`). Backend package is `com.example.chanproject01`, layered as controller → service → repository → entity, with request/response DTOs under `dto/<domain>/`.

Domains: **Blog** and **Portfolio** (full CRUD, paginated list, image upload), plus **Comment** and **Like**, which are polymorphic — they attach to either a blog or portfolio via a `contentType` enum (`BLOG`/`PORTFOLIO`) + `contentId`, not via foreign keys.

Conventions that span multiple files:
- Paged list responses are wrapped DTOs with different keys per domain: `BlogPageResponseDto.posts` vs `PortfolioPageResponseDto.portfolios`, each with `totalPages`. The backend page is 0-based and `currentPage` is returned 1-based; the frontend passes `page - 1`.
- Entities store multiple content images as a JSON string in a `TEXT` column (`contentImages`); services convert to/from `List<String>` with `ObjectMapper`. Request DTOs send them as `contentImageUrls`, response DTOs return `contentImages`.
- Image upload: `ImageUploadService` writes files under `app.upload.dir` (`uploads/thumbnails|content/yyyy/MM/dd/<uuid>.ext`) and returns URLs under `app.upload.url` (`http://localhost:8080/images/...`). Each controller exposes `/upload/thumbnail` and `/upload/content`; a post is created in two steps (upload images, then POST the JSON with returned URLs). No `WebMvcConfigurer` resource handler maps `/images` to the upload dir, so uploaded images will not be served until one is added.
- CORS is configured per controller with `@CrossOrigin("http://localhost:3000")`; check the `methods` list when adding PUT/DELETE endpoints (`BlogController` historically listed only GET/POST).
- `spring.jpa.hibernate.ddl-auto: update` — schema is generated from entities; no migrations.

Frontend (`frontend/src`):
- `api/index.js` is the shared axios instance (base URL `REACT_APP_API_URL` or `http://localhost:8080`, Bearer token from `localStorage`). Domain clients live in `api/user/` (`blog.js`, `portfolio.js`, `like.js`, `auth.js`, `index.js` = user/profile). Pages call these, never axios directly.
- Global state is React Context + `useReducer` (`store/store.js`, `store/reducer.js`), not Redux despite the README. `App.js` restores the user from the stored token on mount via `userApi.getProfile()`.
- Routing is react-router v6 in `App.js`. Detail pages are inconsistent: Portfolio detail reads `?id=` from the query string, Blog detail is navigated to as `/blogdetail/:id` — keep the route definition and the `navigate(...)` calls in sync.
- `component/PostWrite.js` is a single create form with Blog/Portfolio tabs.

Known gaps: there is no auth/user controller in the backend (the frontend's `/user/profile`, login/register calls and the axios 401/refresh interceptors have no matching endpoints), and `LikeController.getUserLikesList` takes a param named `userId` that the service actually treats as `contentId`.
