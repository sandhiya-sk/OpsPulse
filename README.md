# OpsPulse — Cloud Deployment & Incident Management

## Project Overview

OpsPulse is a MERN-stack Cloud Deployment and Incident Management Platform developed for the Frigga Cloud Labs Software Developer Intern assessment. It provides a project-level workspace for registering applications, tracking deployments and incidents, updating operational status, and reviewing dashboard metrics backed by MongoDB persistence.

The platform separates the React-based user interface from the Express API and stores application, deployment, and incident records through Mongoose. Service health shown in the dashboard is derived from application, deployment, and incident records rather than live infrastructure telemetry.

> Service health is based on the latest deployment/incident records in this MVP. It is not real infrastructure monitoring.

## Technology Stack

- MongoDB Atlas
- Mongoose
- Express.js
- React.js
- Node.js
- Axios
- Recharts
- Vite

## Features

- Dashboard summary metrics for applications, successful deployments, failed deployments, and open incidents
- Seven-day deployment activity chart
- Application creation and listing
- Application environment and repository information
- Deployment creation and status tracking
- Incident creation with severity and status values
- Incident status updates and resolution
- Deployment status updates
- Search across applications, deployments, and incidents
- MongoDB-backed persistence
- API validation and centralized error handling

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

## CodeZero-Assisted Development Activities

The following activities were completed with CodeZero assistance:

1. **Repository access verification and project file inspection** - Verified access to the `sandhiya-sk/OpsPulse` repository and inspected the React frontend, Express backend, Mongoose models, routes, configuration, and existing documentation.
2. **Architecture review** - Reviewed the end-to-end MERN architecture and identified improvement areas in API communication, data integrity, validation, and project structure.
3. **Backend validation and data-integrity audit** - Audited required fields, ObjectId handling, enum values, application references, application deletion behavior, and centralized error handling.
4. **PATCH-route implementation** - Implemented application-reference validation in the deployment and incident PATCH routes. The implementation was reviewed and independently tested.

## Validation Changes

The `PATCH /api/deployments/:id` and `PATCH /api/incidents/:id` routes now apply the following validation whenever the request includes an `application` field:

- The supplied application value must be a valid MongoDB ObjectId.
- `Application.exists()` verifies that the referenced application exists.
- A malformed or nonexistent application reference returns HTTP 400.
- Requests that do not include `application` preserve existing PATCH behavior.
- Existing `findByIdAndUpdate()` behavior and `runValidators: true` remain in place, so other Mongoose validators continue to apply.

## Testing Results

The implementation was assessed with the following manually executed API tests:

| Resource | Application ID case | Result |
|---|---|---|
| Incident | Invalid ID | HTTP 400 |
| Incident | Nonexistent ID | HTTP 400 |
| Incident | Valid ID | HTTP 200 |
| Deployment | Invalid ID | HTTP 400 |
| Deployment | Nonexistent ID | HTTP 400 |
| Deployment | Valid ID | HTTP 200 |

Both modified JavaScript files passed `node --check`:

- `server/src/routes/deployments.js`
- `server/src/routes/incidents.js`

## Limitations

- OpsPulse is a project-level deployment and incident tracking application, not a live cloud infrastructure monitoring system.
- Service health is derived from the latest deployment and incident records and is not an uptime guarantee.
- It does not currently provide real cloud-provider integrations or automated cloud deployment.
- It does not implement authentication or role-based access in the current starter.
- The API test coverage is not an automated test suite; the documented API checks were manually executed.

## Development Evidence

Screenshots of CodeZero repository inspection, architecture review, backend audit, implementation review, and API test results are maintained separately as assessment evidence. No screenshot filenames or links are included here unless they are added to the project.
