# Stayfinder

**Student:** Pranav Magdum | **Domain:** Full Stack  
**Repository:** [github.com/pranavm1126/airbnb-clone-prj](https://github.com/pranavm1126/airbnb-clone-prj)  
**Live link:** Not deployed yet; run locally at `http://localhost:5173/`.

## 1. Overview

Stayfinder is a full-stack stays and bookings platform focused on stays across India, with prices displayed in Indian rupees. Guests can browse and filter live listings, book available dates, manage trips, and review completed stays. Hosts can publish and maintain listings and see guest bookings.

The React/Vite frontend is in `client/`, and the Express/MongoDB API is in `server/`.

## 2. Tech stack

- React 19.3.1, TypeScript 7.1.2, Vite 8.4.6, React Router 7.18.8, Lucide React 0.468.0
- Node.js 20.19+ (verified with 22.24.0), Express 5.3.0, MongoDB 8.2, Mongoose 9.13.6
- `jsonwebtoken` 9.0.3 for JWT authentication and `bcryptjs` 3.0.3 for password hashing
- Mapbox GL JS 3.37.1 for the listing map
- Zod 4.6.7 for request validation and Supertest 7.3.2 for API tests

## 3. Features

- [x] Guest/host registration, sign-in, and protected API routes
- [x] Listing search by city, property type, guest count, price, and dates
- [x] Responsive listing grid, detail pages with distinct demo-stay photos, and loading/empty/error states
- [x] Host listing creation, editing, and deletion
- [x] Booking creation, date-overlap prevention, and cancellation
- [x] Reviews restricted to completed stays, with listing rating averages
- [x] Host dashboard with listings and guest bookings
- [x] Mapbox listing map (requires a public Mapbox token)
- [x] OpenAPI definition and backend tests
- [x] Vercel SPA rewrite and Render service blueprint

## 4. Screenshots

<img width="1916" height="972" alt="image" src="https://github.com/user-attachments/assets/c1208f53-3fcf-4c15-aa2e-68a1de0c01b7" />
<img width="1907" height="1015" alt="image" src="https://github.com/user-attachments/assets/4f77043c-fea2-45f9-837c-e70e5255f458" />


## 5. Getting started

### Requirements

- Node.js 20.19 or newer (required by the patched MongoDB driver)
- A local MongoDB service or MongoDB Atlas
- A Mapbox public access token to display the interactive map

### Install

From the project root:

```powershell
Push-Location client
npm install
Pop-Location
Push-Location server
npm install
Pop-Location
Copy-Item client\.env.example client\.env
Copy-Item server\.env.example server\.env
```

Set `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN` in `server/.env`. Set `VITE_API_URL` and, optionally, `VITE_MAPBOX_TOKEN` in `client/.env`. For local MongoDB, configure the service's `mongod.cfg` with:

```yaml
replication:
  replSetName: rs0
```

Restart the MongoDB service, then initialize the single-node replica set once in `mongosh` or the MongoDB Compass shell:

```javascript
rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "127.0.0.1:27017" }] })
```

Use `mongodb://127.0.0.1:27017/stayfinder?replicaSet=rs0` for `MONGODB_URI`. Booking transactions require a replica set; MongoDB Atlas is also supported. The map can be hidden or used without a token; the rest of the app does not require Mapbox.

Run the API and frontend in separate terminals:

```powershell
Set-Location server
npm run dev
```

```powershell
Set-Location client
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Create a host account and publish the first listing from the Host dashboard. The API listens on port 5000 by default.

To add the included sample stays to your connected local database, run:

```powershell
Set-Location server
npm run seed:stays
```

The seed command is safe to rerun: it adds missing sample listings, updates the original non-Indian demo stays to Indian destinations, and avoids duplicates. If a host account already exists, the stays are assigned to that account; otherwise they use a non-login demo host. Listing and booking prices are treated as INR.

Production build and checks:

```powershell
Set-Location client
npm run build
npm run lint
```

```powershell
Set-Location server
npm test
```

## 6. Environment variables

| Variable | Location | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `client/.env` | API base URL; defaults to `http://localhost:5000/api` |
| `VITE_MAPBOX_TOKEN` | `client/.env` | Public Mapbox token for maps |
| `MONGODB_URI` | `server/.env` | MongoDB connection string |
| `JWT_SECRET` | `server/.env` | Secret used to sign access tokens |
| `CLIENT_ORIGIN` | `server/.env` | Allowed client origin(s), comma-separated |
| `PORT` | `server/.env` | API port; defaults to `5000` |
| `NODE_ENV` | `server/.env` | Runtime environment |

Never commit `.env` files or real secrets. The checked-in `.env.example` files contain names and safe local defaults only.

## 7. API reference

The full API description is in [`server/docs/openapi.yaml`](server/docs/openapi.yaml).

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | No | Create a guest or host account |
| POST | `/api/auth/login` | No | Sign in and receive a JWT |
| GET | `/api/auth/me` | Yes | Get the current account |
| GET | `/api/listings` | No | Search/filter listings |
| GET | `/api/listings/:id` | No | Get listing details and reviews |
| POST | `/api/listings` | Host | Create a listing |
| PUT | `/api/listings/:id` | Listing owner | Update a listing |
| DELETE | `/api/listings/:id` | Listing owner | Delete a listing without future stays |
| GET | `/api/listings/host/mine` | Host | Get host listings, bookings, and review summary |
| POST | `/api/bookings/:listingId` | Yes | Book available dates |
| GET | `/api/bookings/mine` | Yes | List the signed-in guest’s bookings |
| PATCH | `/api/bookings/:id/cancel` | Booking owner | Cancel a future booking |
| GET | `/api/reviews/listing/:listingId` | No | List reviews for a stay |
| POST | `/api/reviews` | Yes | Review a completed stay |

Successful responses use `{ "data": ... }`; errors use `{ "error": { "message": "..." } }`.

## 8. Tests

Run API smoke, validation, and booking date tests from `server/` with `npm test`.

## 9. Known limitations

- Payment processing, favorites, image uploads, and email verification are not implemented.
- Hosts enter image URLs and map coordinates in the listing form.
- Interactive maps require a Mapbox public token.
- Booking transactions require a MongoDB replica set (MongoDB Atlas works; standalone local MongoDB does not support transactions). See the local MongoDB setup above.
- The project is in its public GitHub repository, but a production deployment has not been configured yet. Set the Vercel root directory to `client/` and deploy the API from `server/` before submitting a live link.
