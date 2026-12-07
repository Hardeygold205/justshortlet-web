# JustShortlet web (Next.js 15 · Tailwind 4 · TanStack Query · Zustand · Zod)

    cp .env.example .env.local
    npm install && npm run dev

## Structure
- `src/lib/api/client.ts`      fetch client: auth header, shared token refresh, ApiError
- `src/lib/api/endpoints.ts`   every guest/host backend path (no admin routes)
- `src/lib/api/services`       authApi, usersApi, propertiesApi, bookingsApi, uploadsApi
- `src/lib/auth/session.ts`    token storage (remember me => localStorage, else sessionStorage) + SSR cookie hint
- `src/stores/auth.store.tsx`  Zustand auth store (status: loading | authenticated | guest)
- `src/providers`              React Query, auth store, Google OAuth, toasts, /users/me bootstrap
- `src/lib/validations`        Zod schemas (mirror backend rules)
- `src/components/{ui,layouts,sections,auth,stays}`  UI kit, navbar/footer, landing sections, guards, domain components
- `src/constants`              routes, nav/footer links, copy, dummy stays

## Adding a feature
endpoint in `endpoints.ts` -> function in `services` -> component/page using `useQuery` / `useMutation`.
# justshortlet-web
