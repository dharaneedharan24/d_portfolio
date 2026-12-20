# Dharaneedharan B — Full-Stack Developer Portfolio

Dynamic full-stack MERN portfolio and JWT-protected admin content management system built with React, Tailwind CSS, Framer Motion, Node.js, Express, and MongoDB Atlas.

## Technologies Used

- **Frontend (`client/`):** React 19, React Router DOM 7, Vite 6, Tailwind CSS 4, Framer Motion 12, Lucide React
- **Backend (`server/`):** Node.js, Express 4, MongoDB & Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Express Rate Limit, `validator`, Multer, Cloudinary, Nodemailer
- **Deployment:** Google Cloud Run (`Dockerfile` single-service container), Google AI Studio Build Mode compatible, plus Vercel support (`vercel.json`, `api/index.mjs`)

## Project Structure

```text
D_Portfolio/
├── api/index.mjs               # Optional Vercel serverless wrapper
├── client/
│   ├── public/                 # favicon.svg, robots.txt
│   ├── src/
│   │   ├── api/client.js       # Fetch helper (same-origin by default)
│   │   ├── components/         # Admin managers, common, effects, layout, sections
│   │   ├── hooks/              # Data fetching & device/motion hooks
│   │   ├── pages/              # PortfolioPage (/) & AdminRoutePage (/admin)
│   │   └── App.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js          # Proxies /api & /uploads in dev; AI Studio preview ready
├── server/
│   ├── config/                 # MongoDB (pooled), Cloudinary, Nodemailer
│   ├── controllers/            # Auth, Portfolio, Contact, Admin controllers
│   ├── middleware/             # JWT protect/adminOnly, validation, uploads, error handler
│   ├── models/                 # User, Profile, Skill, Project, Certificate, Message
│   ├── routes/                 # /api/auth, /api/portfolio, /api/contact, /api/admin
│   ├── seed/seedData.js        # Initial profile & admin seeding script
│   ├── uploads/.gitkeep
│   ├── .env.example
│   ├── app.js                  # Express app (CORS, Helmet, API routes, SPA static serving)
│   ├── package.json
│   └── server.js               # Binds 0.0.0.0:${PORT} for Cloud Run & local server
├── .dockerignore
├── .gitignore
├── Dockerfile                  # Multi-stage Cloud Run production build
├── package.json
├── README.md
└── vercel.json
```

## Local & Google AI Studio Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
   *(Automatically installs root, `server/`, and `client/` dependencies via `postinstall`.)*

2. **Configure environment variables:**
   - Copy `server/.env.example` to `server/.env` and configure `MONGODB_URI` (or `MONGO_URI`), `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
   - Leave `client/.env` unset (or `VITE_API_URL=` empty) for same-origin `/api` communication.

3. **Seed initial profile & admin account (if not already in MongoDB):**
   ```bash
   npm run seed
   ```

4. **Run in development / AI Studio Preview:**
   ```bash
   npm run dev
   ```

5. **Build & run locally in production mode:**
   ```bash
   npm run build
   npm start
   ```

   To inspect the Vite production build while keeping the API available, use:
   ```bash
   npm run preview
   ```
   This starts the API on port `5000` and the preview site on Vite's preview port; `/api/*` requests are forwarded to the API.

## Google Cloud Run Deployment (Single-Service Architecture)

The root [Dockerfile](Dockerfile) builds `client/dist` and runs `server/server.js` listening on `0.0.0.0:${PORT}` (default `8080`), serving both the React SPA and `/api/*` from the same Cloud Run origin so cross-origin CORS issues are eliminated.

### Required Cloud Run Environment Variables / Secrets
Configure these in Google Cloud Run (or Secret Manager) — **never commit `.env`**:
- `NODE_ENV=production`
- `MONGODB_URI` — MongoDB Atlas connection string (ensure Atlas Network Access permits Cloud Run egress or `0.0.0.0/0` unless using Cloud NAT)
- `JWT_SECRET` — strong random 64-character secret
- `FRONTEND_URL` / `CLIENT_ORIGIN` — your Cloud Run service URL (e.g. `https://<service>-<hash>-uc.a.run.app`, comma-separated if custom domain is attached)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — recommended so uploaded images, certificates, and resumes persist across container restarts
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_NOTIFY_TO` — optional email alerts

### Deploy with `gcloud` CLI

```bash
# 1. Enable required Google Cloud APIs
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com

# 2. Deploy directly from source using the Dockerfile
gcloud run deploy dharaneedharan-portfolio \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars NODE_ENV=production,TRUST_PROXY=1,SERVE_CLIENT=true
```

## Vercel deployment

Deploy this repository from its root (`D_Portfolio`), not from `client/`. The root `vercel.json` builds the client and exposes the Express application through `api/[...path].mjs`, so requests such as `POST /api/auth/login` reach the serverless API instead of being rewritten to the React app. Set the server environment variables from `server/.env.example` in the Vercel project, then redeploy.

## Health Check & Logs

- **Health Endpoint:** `GET /api/health` returns `200` with `{ "status": "ok", "database": "connected" }` when MongoDB is connected.
- **View Cloud Run Logs:**
  ```bash
  gcloud run services logs read dharaneedharan-portfolio --region us-central1 --limit 100
  ```
