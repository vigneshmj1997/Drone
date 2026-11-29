# NEKHBET — Aerial Solution

Marketing site with a procedurally modelled three.js drone (React + Vite + React Three Fiber).

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Deploy (GitHub Pages)

Every push to `main` builds the site and publishes it via `.github/workflows/deploy.yml`.

One-time setup in the GitHub repo:

1. **Settings → Pages → Build and deployment → Source:** choose **GitHub Actions**.
2. Push to `main` (or run the workflow manually from the **Actions** tab).

The site is served at `https://<user>.github.io/<repo>/`. The workflow passes that
sub-path to Vite as `BASE_PATH`, and all images go through `src/asset.js`, so links
work at any path — including a custom domain or a `<user>.github.io` repo.

## Receiving quote requests

The quote form (`src/components/Contact.jsx`) sends requests through `src/lead.js`:

- **With a form service (recommended):** create a form at a service that accepts JSON posts
  (e.g. Formspree), then add its URL as a repository variable named `FORM_ENDPOINT`
  (Settings → Secrets and variables → Actions → Variables). Locally, put
  `VITE_FORM_ENDPOINT=https://…` in `.env.local`.
- **Without one:** submitting opens the visitor's email app with the request filled in,
  addressed to `CONTACT.email`.

## Editing the copy

Credentials, contact details, services, Inspection Lab findings and FAQs all live in
`src/content.js`. Keep every claim there true for the business.

## Where things live

- `src/three/createDrone.js` — the drone model (plain three.js)
- `src/three/Scene.jsx` — scroll-driven flight path (per-section keyframes)
- `src/three/HangarViewer.jsx` — interactive drag-to-inspect viewer
- `src/three/InspectionViewer.jsx`, `src/three/lab/` — Inspection Lab 3D sites (solar, wind, thermal, construction, industrial)
- `src/components/` — page sections
- `public/assets/` — logo files
