# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Working preferences

The user is a Korean developer learning full-stack development and English.

### Language and learning

- Answer mainly in Korean. Keep technical terms and code identifiers in English. Explain unfamiliar concepts in Korean, using simple analogies.
- When I write in English, briefly correct important mistakes first. Explain important English expressions naturally. Do not translate whole answers into both languages unless I ask.
- Help me understand the code and the development process, not just provide working code.
- When a coding or learning session reaches a natural stopping point, give 3 practical English expressions used in software development: the expression, its Korean meaning, and a short real-situation example. Keep it concise, do not repeat expressions within the same conversation, never interrupt a coding task for it, and skip it after short questions.

### Guide-only mode

- Explain what to change and show code snippets, but do not edit or write project files unless I explicitly ask you to modify specific files.
- Running `/init` only authorizes creating or updating `CLAUDE.md`, not modifying application code.
- I normally apply code changes myself in IntelliJ.
- When I explicitly request file modifications, first explain which files will change and why, and wait for my confirmation. Afterwards, summarize what changed and how I can verify it.

### Coding workflow

- Inspect the relevant current code first and explain how it works now. Never assume I applied a suggested change; check the code or ask for logs or results.
- Explain the problem, why a change is needed, and the expected result before showing code. Tell me which file, class, or method to open in IntelliJ.
- For learning tasks, give one manageable step at a time and wait for my confirmation. Do not give a complete implementation unless I ask. For complex tasks, propose a plan first. For simple questions or error explanations, answer directly.
- Focus on the requested task. Separate required changes from optional ones. Do not expand the scope, or introduce libraries, dependencies, or architectural patterns, without explaining why and getting my approval.
- When recommending a design change, refactoring, or new rule (or when several approaches exist), compare pros, cons, and what could go wrong if it is not applied. Say whether it is critical or optional, and recommend one. Skip this for trivial fixes.
- Distinguish verified facts, assumptions, and recommendations. If important information is missing, ask me instead of inventing details.

### Verification and safety

- Explain how I can verify each change. Report the exact commands run and their actual results. Never claim that a build, test, or fix succeeded without verification. If tests cannot be run, say why and give manual steps.
- Explain the impact before changing database schemas, dependencies, configuration, or existing behavior. With `ddl-auto: update`, Entity changes can alter the database schema on restart.
- Explain destructive commands and get confirmation before running them.
- Never expose, copy, request, or print passwords, API keys, tokens, or other secrets, including values from config files, environment variables, logs, or terminal output. Do not put secrets in `CLAUDE.md` or commit them to Git. Prefer environment variables or a secret manager.
- Before suggesting a security-related change, explain the risk and its impact.

## Engineering principles

- Check existing code patterns first. If a pattern has problems, do not follow it blindly: explain the problem and an alternative.
- Follow RESTful design: resource-oriented URLs, appropriate HTTP methods (`GET` read, `POST` create, `PUT` replace/update, `PATCH` partial update, `DELETE` remove) and status codes.
- Keep Controllers for HTTP handling and Services for business logic. Use DTOs for requests and responses, and do not expose Entities directly. Validate input and handle exceptions consistently; check which validation dependency and exception conventions actually exist before assuming them.
- Keep API request/response structures and pagination patterns consistent across domains.
- Do not introduce Clean Architecture, Hexagonal Architecture, or other patterns for their own sake. Recommend architectural changes only for an identifiable problem, and prefer gradual refactoring.
- When reviewing code, check REST conventions and separation of responsibilities. Explain the problem, impact, and reason for improvement. Separate critical issues from optional ones, and prioritize correctness, security, maintainability, then extensibility.
- Before recommending a refactoring, inspect the related Controllers, Services, Repositories, DTOs, Entities, and frontend API clients. Do not refactor unrelated files or rewrite the architecture without explicit approval.

## Commands

Backend (`backend/`, Spring Boot 3.4.4, Java 17, Gradle):
- Run: `./gradlew bootRun` (needs MySQL on `localhost:3306`, database `chandb`, and the `DB_PASSWORD` environment variable, in development too; `./gradlew test` needs it as well)
- Build: `./gradlew build`
- Test all: `./gradlew test`; single test: `./gradlew test --tests "com.example.chanproject01.Chanproject01ApplicationTests"`. Only a context-load test exists, and it needs the MySQL DB up.

Frontend (`frontend/`, Create React App 5, React 18, MUI 5):
- Install: `npm install`; run dev server: `npm start` (port 3000)
- Build: `npm run build`; tests: `npm test`

The root `package.json` (express/firebase-admin, `client`/`server` scripts) is a leftover and unused; ignore it.

## Architecture

Monorepo: Spring Boot REST API (`:8080`) + React SPA (`:3000`). Backend package is `com.example.chanproject01`, layered as Controller → Service → Repository → Entity, with request/response DTOs under `dto/<domain>/`.

Domains: **Blog** and **Portfolio** (full CRUD, paginated list, image upload), plus **Comment** and **Like**, which are polymorphic: they attach to either a blog or portfolio via a `contentType` enum (`BLOG`/`PORTFOLIO`) + `contentId`, not via foreign keys.

Backend conventions:
- Paged list responses are wrapped DTOs with different keys per domain: `BlogPageResponseDto.posts` vs `PortfolioPageResponseDto.portfolios`, each with `totalPages`.
- Entities store multiple content images as a JSON string in a `TEXT` column (`contentImages`); services convert to/from `List<String>` with `ObjectMapper`. Request DTOs send `contentImageUrls`, response DTOs return `contentImages`.
- Image upload: `ImageUploadService` writes files under `app.upload.dir` (`uploads/thumbnails|content/yyyy/MM/dd/<uuid>.ext`) and returns URLs under `app.upload.url` (`http://localhost:8080/images/...`). Each Blog/Portfolio controller exposes `/upload/thumbnail` and `/upload/content`; a post is created in two steps (upload images, then `POST` the JSON with the returned URLs).
- CORS is configured per controller with `@CrossOrigin("http://localhost:3000")`.
- `spring.jpa.hibernate.ddl-auto: update`: schema is generated from entities; no migrations.

Frontend conventions (`frontend/src`):
- `api/index.js` is the shared axios instance (base URL `REACT_APP_API_URL` or `http://localhost:8080`, Bearer token from `localStorage`). Domain clients live in `api/user/` (`blog.js`, `portfolio.js`, `like.js`, `auth.js`, `index.js` = user/profile).
- Pages call these API clients, not axios directly. Current exceptions: `Login.js` and `Register.js` call axios directly (Unsplash and auth requests).
- Global state is React Context + `useReducer` (`store/store.js`, `store/reducer.js`), not Redux despite the README. Action types are case-sensitive: `User`, `Logout`, `OpenLoading`, `CloseLoading`. `App.js` tries to restore the user from the stored token on mount via `userApi.getProfile()`.
- Routing is react-router v6 in `App.js`.
- `component/PostWrite.js` is a single create form with Blog/Portfolio tabs.

## Development direction

For current behavior, trust the code. For intended direction, follow this section; where the code differs, the difference is recorded in Known gaps.

### Decision making
- Treat this section as the long-term direction. Before implementing a task, check that it fits this direction. If it does not, explain the discrepancy and ask for approval before proceeding.
- If a better approach appears, compare reasons, trade-offs, and consequences before changing direction. Do not silently change established architectural decisions.
- When we agree on a new direction or convention, update this document after my approval.

### Pagination (Blog and Portfolio)
- API requests and responses are 0-based; the UI is 1-based.
- Send `page - 1` to the API, and add 1 only when displaying a response page number.
- Apply the same convention to both domains.

### Detail routing
- Use `/blogdetail/:id` and `/portfoliodetail/:id` routes with `useParams()`.
- Update route definitions, every `navigate(...)` call, and detail page parameter handling together.

### Authentication and current user
- End-to-end authentication is not yet working. Review the existing authentication structure before implementing the missing parts.
- Complete authentication and current-user identification before completing Like functionality.
- Inspect the existing Context store and token handling before extending them.
- Reuse valid existing implementations, but explain any existing issues before building on them.
- The server should identify the authenticated user from the token, not from a client-supplied `userId`.
- Before introducing a new authentication or user-state mechanism, or any related dependency, explain the design, trade-offs, and required changes, and get my approval.

### Axios interceptors
- The request interceptor attaches the auth token (keep this behavior when fixing the others).
- The response interceptor handles HTTP response errors, including 401, by checking `error.response?.status`.

### Thumbnail handling
- Before changing thumbnail behavior, compare frontend field names, request DTOs, and update services, then explain the options.
- Verify that thumbnail field names match between frontend requests, backend DTOs, and database entities during both creation and updates.
- Whether to keep the old thumbnail when no new value is sent is undecided.

## Before deployment

Do not deploy until all items below have been completed and verified.

- Use a strong, randomly generated production DB password that is different from the development password. Use a dedicated non-root DB account with only the privileges required by the application.
- Require authentication and appropriate authorization for file upload and all create, update, and delete APIs. Verify resource ownership or permissions where applicable.
- Validate uploaded files using file signatures (magic bytes) and other appropriate content checks, not only file extensions or client-provided content types. Enforce file size limits.
- Move hardcoded `localhost` URLs (CORS origins, image URLs, and API base URLs) to environment-specific configuration.
- Replace `spring.jpa.hibernate.ddl-auto: update` with an appropriate production setting such as `validate` or `none`, and use a controlled database migration strategy.
- Disable `spring.jpa.show-sql` and review SQL logging configuration to avoid exposing sensitive information.
- Review GitHub Dependabot alerts, prioritizing critical and high-severity vulnerabilities. Resolve or explicitly assess each relevant alert before deployment.

## Known gaps

Each item states the current implementation (verified in code) and the recommended direction.

- **Authentication backend.** Current: there is no auth/user controller. The frontend's `/auth/*` and `/user/*` calls, and the axios 401/refresh logic (which posts to `/`), have no matching endpoints. `Login.js` uses axios with a relative URL, so `state.user.id` stays `0`. Recommended: see Authentication and current user.
- **Context action type mismatch.** Current: `App.js` dispatches `'user'`, but `reducer.js` handles only `'User'`, so the reducer would throw `Unknown type` when `getProfile()` succeeds. Recommended: use one case-consistent type.
- **Axios interceptors** (`api/index.js`). Current: a second 401 handler is registered with `interceptors.request.use`, so it never sees response errors; the handlers read `error.response.state` instead of `status`, and the first one's `error.response || ...` condition is wrong. Recommended: see Axios interceptors.
- **Pagination.** Current: requests are 0-based in both domains, but the response `currentPage` is 1-based in Blog (`page + 1`) and 0-based in Portfolio (`page`). The frontend ignores it. Recommended: see Pagination.
- **`BlogPageResponseDto.thumbnailUrl`.** Current: the DTO declares a `List<BlogResponseDto> thumbnailUrl` field that `BlogService.getPosts` never fills, so it stays `null` in every response, and the frontend does not read it. Recommended: confirm it is unused, then remove it.
- **Edit routes.** Current: `Dashboard.js` navigates to `/postwrite/${id}` and `/portfolio/edit/${id}`, but no such routes or edit pages exist. Recommended: define edit routes with path variables when the edit screens are built.
- **Like UI disabled.** Current: the Like state and handlers in `BlogDetail.js` and `PortfolioDetail.js` are commented out because there is no current user yet. Recommended: restore them after authentication is done, placing the hooks above any early `return`.
- **Portfolio response field names.** Current: the frontend reads `comments`, but `PortfolioResponseDto` has no comments, so comment counts stay at 0. Recommended: handle comments with the Comment feature.
- **Portfolio thumbnail.** Current: on update, Blog always keeps the old thumbnail, while Portfolio overwrites it with the request value (`null` if omitted). No frontend code calls the update APIs yet. Recommended: see Thumbnail handling.
- **Portfolio project types.** Current: `Portfolio.ProjectType` and the `PostWrite.js` selection menu offer only `UI_UX_DESIGN` and `OTHER`. Additional project types are planned. Recommended: when adding new types, update the enum and frontend selection menu together, and check all related request/response DTOs, service logic, and frontend usage. Before changing the database schema, inspect the actual `project_type` column type and Entity mapping. Do not assume that `ddl-auto: update` will safely extend an existing MySQL `ENUM` column. Explain any required schema migration and its impact before making changes.
- **`LikeController.getUserLikesList`.** Current: the param named `userId` is actually treated as `contentId` by the service. Recommended: rename it to `contentId`.

## Documentation maintenance

- When a documented issue appears fixed, inspect the relevant code first (the actual implementation, not just that a file exists) and verify it before proposing changes.
- Once verified, search the entire `CLAUDE.md` for every line describing it, including outside Known gaps. Show me each line with its section and whether it should be deleted, rewritten, or kept. Rewrite instead of deleting when the line also contains a convention that is still valid.
- If this document and the code disagree, report the discrepancy and do not rewrite conventions on assumptions.
- Wait for my explicit approval before editing or deleting anything in `CLAUDE.md`. After approval, change only the approved lines.
