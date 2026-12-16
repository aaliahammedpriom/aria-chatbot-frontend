# Aria AI — Chatbot App with API Integration

Frontend Developer Technical Assessment for **Arizona Simple Solution LLC**.

- **Live Demo**: https://magnificent-biscuit-2d0fb6.netlify.app/
- **GitHub Repo**: https://github.com/aaliahammedpriom/aria-chatbot-frontend

## Tech Stack
- **Framework**: Next.js (App Router) + React + TypeScript (`strict: true`)
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios (`axiosPublic` + `axiosPrivate` with Bearer token & 401 redirect interceptors)
- **Icons**: Lucide React
- **Testing**: Jest + React Testing Library

## Features Implemented
- **Public Home (`/`)**: Fetches `/api/public/home` without authentication, renders features, stats, and announcements with loading skeleton, error state, Retry button, and Log in CTA.
- **Login (`/login`)**: Authenticates against `/api/auth/login`, stores Bearer token, and displays expired-session notices on 401 redirects.
- **Protected Dashboard (`/dashboard`)**: Guarded by `ProtectedRoute`; displays user profile, stats, and recent activity from `/api/dashboard` with loading and error/retry states.
- **Protected Chat (`/chat`)**: Loads chat history from `/api/messages` (with `localStorage` fallback), sends messages to `/api/chat`, shows typing indicator, auto-scrolls, disables send while loading/empty, and provides a Retry button on 500 errors.
- **401 Handling**: Axios response interceptor clears the token and redirects to `/login?expired=1` on any 401 response.

## Setup & Running Locally
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Scripts
- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm test` — Run unit tests
- `npm run lint` — Run ESLint

## Trade-offs & Notes
- Used standard `/api/chat` with typing indicator and Retry support instead of `/api/chat/stream` SSE to keep error/retry handling deterministic.
- Token is stored in `localStorage` for client-side Axios interceptor access.
