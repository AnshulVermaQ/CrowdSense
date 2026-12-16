# Crowd Management System

Responsive React and TypeScript dashboard for the Kloudspot Frontend Software Engineer assessment.

## Delivered capabilities

- JWT-based login using the Kloudspot staging API.
- Protected dashboard with live-period occupancy, footfall, dwell-time, and demographics analytics.
- Time-series occupancy and gender charts based on the staging API's UTC analytics buckets.
- Paginated entry/exit records with name, status, dwell time, and date-range filtering.
- Responsive desktop and mobile UI, loading states, error states, and accessible controls.
- All staging data calls are isolated in `src/services/`.

## Important API limitation

The provided Swagger analytics APIs are REST endpoints. The Figma prototype specifies Socket.IO with WebSocket transport, server events `alert` and `live_occupancy`, and a development socket URL of `http://localhost:4000`. `src/services/realtime.ts` implements that contract and maps incoming movement events to the dashboard and alert panel.

## Local setup

```bash
npm install
copy .env.example .env
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:8080`.

Use either supplied test account:

```text
test@test.com / 1234567890
dummy@example.com / 1234567890
```

## Environment variables

```env
VITE_API_BASE_URL=https://hiring-dev.internal.kloudspot.com
VITE_DEFAULT_SITE_ID=8bd0d580-fdac-44a4-a6e4-367253099c4e
VITE_SOCKET_URL=http://localhost:4000
```

`VITE_DEFAULT_SITE_ID` can be replaced with another site ID returned by `GET /api/sites`. The Figma socket URL is local; replace `VITE_SOCKET_URL` with the public Socket.IO server URL before deploying. Do not put a JWT or user password in `.env`.

## Production build

```bash
npm run build
```

## Vercel deployment

Deploy the frontend and Socket.IO server as two Vercel projects from this repository.

### Frontend project

Import the repository with Root Directory set to `./`, Framework Preset set to Vite, Install Command set to `npm install`, and Build Command set to `npm run build`. Add these variables for both Preview and Production:

```env
VITE_API_BASE_URL=https://hiring-dev.internal.kloudspot.com
VITE_DEFAULT_SITE_ID=8bd0d580-fdac-44a4-a6e4-367253099c4e
VITE_SOCKET_URL=https://YOUR-SOCKET-PROJECT.vercel.app
```

### Socket.IO project

Import the same repository again, this time with Root Directory set to `backend`. Use Framework Preset `Other` and Install Command `npm install`. Vercel detects `backend/api/index.js` as the backend entrypoint. Add:

```env
CLIENT_ORIGIN=https://YOUR-FRONTEND-PROJECT.vercel.app
JWT_SECRET=replace-with-a-long-random-secret
```

Deploy the socket project first, copy its `vercel.app` URL into `VITE_SOCKET_URL` in the frontend project, and redeploy the frontend.

The assessment frontend talks directly to Kloudspot's staging REST API. The separate Vercel backend serves only the Figma-specified Socket.IO live feed (`alert` and `live_occupancy`).

## Notes on staging data

The staging simulator determines available data. When it has no prior-day records, comparison labels show “No comparison data”; when it has no completed visits, dwell time can be `0m`. The supplied API does not include gender in entry/exit records, so that column is intentionally omitted from the real-data table.
