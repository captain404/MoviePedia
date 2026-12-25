# MoviePedia

MoviePedia is a movie discovery and watchlist web application. It lets users search for movies
through the [OMDb API](https://www.omdbapi.com/), add results to a personal watchlist, and manage a
local demo account.

This repository is the **Angular 22** edition of the project, migrated from the original SvelteKit
implementation while preserving its features. It has also been restructured, documented, and
sanitized so that no API keys or credentials live in source control.

## Features

- **Movie discovery** — search OMDb by title and browse poster, title, year, and type.
- **Personal watchlist** — add movies, view them on your profile, and remove them at any time.
  Movies saved while logged out are merged into your account when you log in.
- **Demo authentication** — sign up, log in, log out, and delete your account. Accounts are stored
  locally in the browser, with passwords salted and hashed using PBKDF2 (Web Crypto) instead of
  plain text.
- **Route protection** — authenticated users are redirected away from login/signup; guests are
  redirected away from the profile page.
- **Responsive interface** — preserved styling from the original application, including a fixed
  background and responsive movie grid.
- **Runtime configuration** — the OMDb API key is loaded from a git-ignored config file, never
  bundled into source or committed to git.

## Screenshots

| Home / Search                           | Movie Results                                  |
| --------------------------------------- | ---------------------------------------------- |
| ![Home page](docs/screenshots/home.png) | ![Movie card](docs/screenshots/movie-card.png) |

| Login / Sign Up                         | Profile & Watchlist                           |
| --------------------------------------- | --------------------------------------------- |
| ![Auth page](docs/screenshots/auth.png) | ![Profile page](docs/screenshots/profile.png) |

## Tech Stack

- [Angular 22](https://angular.dev/) — standalone components, signals, lazy-loaded routes, zoneless
  change detection
- [TypeScript](https://www.typescriptlang.org/)
- [RxJS](https://rxjs.dev/) + `HttpClient`
- [Vitest](https://vitest.dev/) via the Angular unit-test builder
- Global CSS with component-scoped styles
- [OMDb API](https://www.omdbapi.com/) for movie data

## Project Structure

```text
.
├── docs/
│   └── screenshots/                 # Application screenshots used in this README
├── public/
│   ├── config.example.json          # Template for local runtime configuration
│   ├── favicon.png
│   └── images/
│       ├── background.jpeg
│       └── placeholder.svg
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── guards/              # authGuard, guestGuard
│   │   │   ├── models/              # Movie, User, OMDb response types
│   │   │   ├── services/            # Auth, Watchlist, Movie, Config services
│   │   │   └── utils/               # Password hashing, poster helpers
│   │   ├── features/
│   │   │   ├── auth/                # Login and signup pages
│   │   │   ├── movies/              # Movie search page + search/list/card components
│   │   │   └── profile/             # Profile and watchlist page
│   │   ├── shared/
│   │   │   └── components/header/   # Top navigation bar
│   │   ├── app.config.ts            # Application providers
│   │   ├── app.routes.ts            # Lazy-loaded routes and guards
│   │   ├── app.ts / app.html
│   │   └── app.css
│   ├── index.html
│   ├── main.ts
│   └── styles.css                   # Global styles
├── angular.json
├── package.json
├── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 24+ (tested with Node 24.20)
- npm 12+

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the OMDb API key

The API key is **not** committed to the repository. Copy the example config and add your own key
from [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx):

```bash
cp public/config.example.json public/config.json
```

Then edit `public/config.json`:

```json
{
  "omdbApiKey": "your-omdb-api-key"
}
```

`public/config.json` is listed in `.gitignore` and is loaded at runtime by `ConfigService`. Without
it, the app still runs, but searches display a message explaining that the API key is missing.

### 3. Run the development server

```bash
npm start
```

Open [http://localhost:4200](http://localhost:4200). The app reloads automatically on file changes.

### Build

```bash
npm run build
```

The production bundle is written to `dist/moviepedia/browser`.

### Tests

```bash
npm test
# or run once in CI mode
npm run test:ci
```

## How It Works

- **`MovieService`** reads the OMDb key from `ConfigService` and queries
  `https://www.omdbapi.com/?s=<keyword>`. Results are mapped to the app's `Movie` model.
- **`AuthService`** keeps the current user in an Angular signal, restores the session from
  `localStorage`, and hashes passwords with PBKDF2 before saving demo accounts.
- **`WatchlistService`** stores watchlists per username in `localStorage` and exposes the active
  user's list as a computed signal. A guest list is merged into the account on login.
- **Route guards** (`authGuard` and `guestGuard`) enforce access to `/profile` and the auth pages.
- **Components** are standalone and lazy-loaded by route; feature pages coordinate search,
  authentication, and profile actions through injected services.

## Security & Sanitization Notes

- The original hardcoded OMDb API key has been removed from the codebase. If you previously used
  that key, revoke/rotate it in your OMDb account.
- The git history in this repository was reset so the old key is not present in any commit.
- `public/config.json`, `.env`, and `.env.*` files are git-ignored.
- Demo passwords are hashed with PBKDF2 + per-user salt before being written to `localStorage`.
  This is still a client-side demo, not production-grade authentication: there is no backend,
  email verification, or secure session management. Do not use real passwords.

## License

[MIT](LICENSE)
