# Technical Recovery Report

## 1. Intended frontend framework and missing configuration files

The frontend is intended to be a **Next.js App Router** application using React, TypeScript, Tailwind CSS, shadcn/ui-style components, and Vercel AI SDK routes.

Evidence:
- `app/layout.tsx`, nested `app/**/page.tsx`, and `app/api/**/route.ts` follow Next.js App Router conventions.
- Components import `next/link`, `next/navigation`, `next/font/google`, and `next/server`.
- `app/globals.css` uses Tailwind v4-style `@import 'tailwindcss';`.
- UI components follow shadcn/ui patterns under `components/ui`.

Missing root configuration and manifest files:
- `package.json`
- package lockfile: `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, or `bun.lockb`
- `next.config.js`, `next.config.mjs`, or `next.config.ts`
- `tsconfig.json`
- `postcss.config.js` or `postcss.config.mjs`
- likely `components.json` for shadcn/ui metadata
- optional but expected: `.env.local`

Also missing from the Next app:
- `app/page.tsx` is not present, so `/` has no route even though landing components exist in `components/landing`.
- Several imported `components/ui/*` files are missing. Existing files include only `accordion`, `alert`, `alert-dialog`, `aspect-ratio`, `avatar`, `badge`, `breadcrumb`, `button`, `button-group`, `calendar`, `card`, `carousel`, `chart`, `checkbox`, `collapsible`, and `command`.
- Missing imported UI files include `dialog`, `dropdown-menu`, `input`, `label`, `progress`, `scroll-area`, `select`, `separator`, `sheet`, `sonner`, `spinner`, `table`, `tabs`, `textarea`, and `toast`.

## 2. Required npm dependencies based on imports

Core framework/build dependencies:
- `next`
- `react`
- `react-dom`
- `typescript`
- `tailwindcss`
- likely `@tailwindcss/postcss` if using Tailwind CSS v4 with PostCSS

Runtime application dependencies:
- `ai`
- `@ai-sdk/react`
- a concrete AI model provider package or gateway integration compatible with `AI_MODEL = 'google/gemini-2.5-flash'`
- `mongoose`
- `zod`
- `socket.io`
- `socket.io-client`
- `framer-motion`
- `lucide-react`
- `recharts`
- `next-themes`
- `sonner`
- `@xyflow/react`
- `jspdf`
- `clsx`
- `tailwind-merge`
- `class-variance-authority`
- `cmdk`
- `embla-carousel-react`
- `react-day-picker`

Radix UI dependencies currently imported by existing components:
- `@radix-ui/react-accordion`
- `@radix-ui/react-alert-dialog`
- `@radix-ui/react-aspect-ratio`
- `@radix-ui/react-avatar`
- `@radix-ui/react-checkbox`
- `@radix-ui/react-collapsible`
- `@radix-ui/react-slot`

Radix/UI-adjacent dependencies likely required after restoring missing shadcn files:
- `@radix-ui/react-dialog`
- `@radix-ui/react-dropdown-menu`
- `@radix-ui/react-label`
- `@radix-ui/react-progress`
- `@radix-ui/react-scroll-area`
- `@radix-ui/react-select`
- `@radix-ui/react-separator`
- `@radix-ui/react-tabs`
- possibly `@radix-ui/react-tooltip` if tooltips are added later

## 3. Required Python dependencies based on imports

Python backend imports indicate a Flask + PyMongo API.

Required third-party Python packages:
- `Flask`
- `pymongo`
- `bcrypt`
- `PyJWT`
- `google-generativeai`

Notes:
- `bson` is imported, but should come from `pymongo`; do not install the separate `bson` package unless there is a specific reason.
- Standard library imports include `os`, `datetime`, `functools`, and `typing`.
- No `requirements.txt`, `pyproject.toml`, or Python app entrypoint exists.

## 4. Required environment variables

Frontend / Next.js:
- `MONGODB_URI` - required by `lib/db/mongodb.ts`; API routes using `connectDB()` throw if it is absent.
- `NEXT_PUBLIC_SOCKET_URL` - optional; used by `components/notifications/notification-provider.tsx` to connect Socket.IO. If empty, realtime notifications are skipped.

Python / Flask:
- `JWT_SECRET` - required by `services/auth_service.py` through `current_app.config["JWT_SECRET"]`.
- `GEMINI_API_KEY` - optional for `services/ai_service.py`; without it, Python AI service returns deterministic mock responses.

Likely AI SDK environment:
- The Next.js AI routes call `generateText()` / `streamText()` with `AI_MODEL = 'google/gemini-2.5-flash'`. Depending on the intended Vercel AI SDK provider setup, this may also require a provider key such as `GOOGLE_GENERATIVE_AI_API_KEY`, `GEMINI_API_KEY`, or an AI Gateway configuration. The current code does not explicitly import/configure a provider.

## 5. Database technology used

The repository uses **MongoDB** in both stacks:
- Next.js API routes use `mongoose` through `lib/db/mongodb.ts` and schemas in `lib/db/models.ts`.
- Python Flask routes use PyMongo-style access through `current_app.db`, `models/__init__.py`, and `services/db_helper.py`.

Collections/models include users, startups, investors, mentors, notifications, chat messages/chats, business plans, and pitch decks.

## 6. How to run frontend and backend locally

The project cannot run as-is because the root manifests and backend entrypoint are missing. After restoring them, the likely local workflow is:

Frontend:
1. Create `package.json`, `tsconfig.json`, `next.config.*`, and PostCSS/Tailwind config as needed.
2. Install the npm dependencies listed above.
3. Create `.env.local` with at least `MONGODB_URI`.
4. Run the frontend with:

```bash
npm install
npm run dev
```

Expected local URL:

```text
http://localhost:3000
```

Backend:
1. Create `requirements.txt` or `pyproject.toml`.
2. Create a Flask entrypoint such as `app.py` or an app factory that:
   - initializes `Flask`
   - configures `JWT_SECRET`
   - connects `pymongo.MongoClient` from `MONGODB_URI`
   - assigns `app.db`
   - calls `models.init_db(app)`
   - registers all blueprints from `routes/*_routes.py`
3. Run with something like:

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
flask --app app run --port 5000
```

Expected backend URL after an entrypoint exists:

```text
http://localhost:5000
```

Important: the current frontend mostly calls Next.js API routes under `/api/*`, not the Flask routes, so the Python backend may be legacy, parallel, or intended for a separate API surface.

## 7. Possible runtime errors after setup

Likely first failures:
- `Module not found: Can't resolve '@/components/ui/input'` and similar errors for the missing shadcn/ui files listed above.
- `Module not found: Can't resolve '@/components/ui/sonner'` from `app/layout.tsx`.
- `Module not found: Can't resolve '@/components/ui/dialog'` from `components/ui/command.tsx` and `app/founder/team/page.tsx`.
- `/` route returns a Next.js not-found page because `app/page.tsx` is missing.
- `Please define the MONGODB_URI environment variable` from `connectDB()` when hitting DB-backed API routes without env setup.
- Next.js AI routes may fail because `generateText` and `streamText` receive `AI_MODEL as never`, a string constant, instead of an explicitly configured AI SDK model/provider object unless the installed AI SDK version/gateway supports that pattern.
- `parseJsonResponse()` in `lib/api/errors.ts` can throw if the model returns prose, malformed JSON, or fenced text that is not valid JSON.
- Socket.IO server support is incomplete. `app/api/notifications/route.ts` declares `io` but never initializes a Socket.IO server, and comments say a custom server is required.
- Python routes cannot run because no Flask entrypoint currently creates `app`, `app.db`, config, CORS, or blueprint registration.
- Python auth will raise a `KeyError` for missing `JWT_SECRET`.
- Python DB helpers will raise `RuntimeError("MongoDB not connected")` if `current_app.db` is unset.
- Several files contain mojibake characters such as `â€”`, `âœ“`, and `Â·`, indicating encoding corruption in display strings/comments.
- Many client components use browser globals safely inside effects, but TypeScript may require DOM types for `SpeechRecognition`, `SpeechRecognitionEvent`, and `SpeechRecognitionErrorEvent`.
- There are `__pycache__` files committed in source directories; not a runtime crash, but a cleanup/config hygiene issue.
