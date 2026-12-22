# Spyfall Clone

A fast, mobile-first implementation of Spyfall that supports both Spyfall 1 and Spyfall 2 location sets, built with Next.js, React, and Redis.

Play instantly with friends in real-time with no accounts or setup required.

---

## Purpose

The goal of this project is to make playing Spyfall with friends quick and easy. The UI is designed to be highly intuitive, clean, and fast to learn so that anyone can join a lobby, understand the interface instantly, and start playing with their friends.

---

## Live Demo

**Play it here:** [spyfall.aidencarrera.com](https://spyfall.aidencarrera.com/)

---

## Features

- **Instant Lobbies:** Start a game and invite players with a 6-character room code or link.
- **Spyfall 1 + 2 Support:** Includes both classic and expanded location sets for variety across games.
- **Fast Sync (Redis state + realtime push):** Game settings, timer, and roles stay synced across all devices, with polling as an automatic fallback.
- **Easy Reconnects:** Rejoin active games automatically if you disconnect or close your tab.
- **Host Controls:** Host can customize settings, adjust the timer, select locations, and assign roles.
- **Mobile Friendly:** Tap-to-reveal cards to hide your role, and an interactive grid to cross off locations.

---

## Tech Stack

- **Framework:** Next.js 16
- **Frontend Library:** React 19
- **Database / State Store:** Upstash Redis
- **Realtime Updates:** Pusher Channels (optional)
- **Styling:** Tailwind CSS v4
- **Language:** TypeScript

---

## Getting Started

### Prerequisites

- **Node.js 26 LTS**, pinned in [`.node-version`](.node-version) (read by fnm and most Node version managers)
- **pnpm 12**, pinned by the `packageManager` field in [`package.json`](package.json)
- **Upstash Redis** database
- **Pusher Channels** app (optional, for instant updates)

### Setup

1. **Clone the project:**

   ```sh
   git clone https://github.com/AidenCarrera/spyfall-clone.git
   cd spyfall-clone
   ```

2. **Install Node.js and pnpm:**

   ```sh
   fnm use --install-if-missing   # reads .node-version
   npm install -g pnpm            # skip if pnpm is already installed
   ```

   pnpm switches to the version pinned in `package.json` automatically.

3. **Install dependencies:**

   ```sh
   pnpm install
   ```

4. **Configure environment variables:**
   Copy the example template (`cp` works in PowerShell and POSIX shells). `.env.local` is gitignored, so keep real credentials only there:

   ```sh
   cp .env.example .env.local
   ```

   Add your Upstash Redis credentials to `.env.local`. They are required, and the server throws on startup without them:

   ```env
   UPSTASH_REDIS_REST_URL="your-redis-url"
   UPSTASH_REDIS_REST_TOKEN="your-redis-token"
   ```

   Optionally add your Pusher Channels credentials so lobby updates are pushed to players instantly. Without them the lobby polls for updates instead:

   ```env
   PUSHER_APP_ID="your-app-id"
   PUSHER_SECRET="your-secret"
   NEXT_PUBLIC_PUSHER_KEY="your-key"
   NEXT_PUBLIC_PUSHER_CLUSTER="your-cluster"
   ```

   `SITE_URL` is optional. It sets the canonical URL used in metadata, `robots.txt`, and `sitemap.xml`, and defaults to the production domain.

5. **Run the app:**

   ```sh
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command             | Description                                                           |
| ------------------- | --------------------------------------------------------------------- |
| `pnpm dev`          | Start the development server                                          |
| `pnpm build`        | Create a production build (also type-checks)                          |
| `pnpm start`        | Serve the production build                                            |
| `pnpm lint`         | Lint with Oxlint                                                      |
| `pnpm typecheck`    | Generate Next.js route types, then type-check with `tsc`              |
| `pnpm format`       | Format all files with Prettier                                        |
| `pnpm format:check` | Check formatting without writing                                      |
| `pnpm test`         | Run the unit tests with Vitest (no Redis needed)                      |
| `pnpm check`        | Run `format:check`, `lint`, `typecheck`, and `test` (run before a PR) |

---

## Rules

1. **Host a Game:** Start a lobby and share the 6-character room code or link.
2. **Setup:** Customize the round timer, number of spies, and location packs.
3. **Start:** The host starts the match once everyone has joined.
4. **Play:**
   - **Spies:** Your card says "Spy". Listen to questions to guess the secret location.
   - **Non-Spies:** You will see the secret location. Ask clever questions to expose the spy without giving away the location.
5. **Cross off:** Tap locations in the reference grid to keep track of suspects.

---

## License

MIT
