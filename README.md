# OpsPulse — Cloud Deployment & Incident Management

A MERN-stack internship assessment project for tracking applications, deployments, incidents, and service health.

## Stack
- React + Vite
- Node.js + Express
- MongoDB + Mongoose
- Recharts
- Axios

## Features in this starter
- Dashboard summary and deployment trend chart
- Application CRUD
- Deployment creation and status tracking
- Incident creation, severity, status updates, and resolution
- Search and status filters
- API validation and centralized error handling
- MongoDB-backed persistence

> Service health is based on the latest deployment/incident records in this MVP. It is not real infrastructure monitoring.

## Requirements
- Node.js 20 or newer
- npm
- MongoDB Atlas connection string or local MongoDB

## Setup

### 1. Backend
```powershell
cd server
Copy-Item .env.example .env
npm install
```
Edit `server/.env` and set `MONGODB_URI`. Then:
```powershell
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Frontend
Open a second terminal:
```powershell
cd client
npm install
npm run dev
```
Open the URL printed by Vite (usually `http://localhost:5173`).

## Environment variables
`server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database>
CLIENT_URL=http://localhost:5173
```

Do not commit `.env`. Never put database credentials in frontend code.

## API routes
- `GET /api/health`
- `GET, POST /api/applications`
- `GET, PATCH, DELETE /api/applications/:id`
- `GET, POST /api/deployments`
- `PATCH /api/deployments/:id`
- `GET, POST /api/incidents`
- `PATCH /api/incidents/:id`

## Suggested testing
1. Start MongoDB and both applications.
2. Add an application.
3. Create a deployment for that application.
4. Create an incident and change its status to Resolved.
5. Refresh the page and confirm records remain in MongoDB.
6. Test invalid form values and an unavailable API.

## Code0 development log
Complete this section with real activities as you use Code0. Do not claim work you did not perform.

| Activity | What Code0 suggested/did | What I independently checked | Outcome |
|---|---|---|---|
| Project structure | To be completed | To be completed | To be completed |
| API implementation | To be completed | To be completed | To be completed |
| MongoDB models | To be completed | To be completed | To be completed |
| React integration | To be completed | To be completed | To be completed |
| Debugging/testing | To be completed | To be completed | To be completed |

## Known limitations
- No real cloud-provider integrations or live infrastructure metrics.
- No authentication/role-based access in this starter.
- Service health is an application-level summary, not an uptime guarantee.
