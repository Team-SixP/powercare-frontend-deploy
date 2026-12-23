# PowerCare frontend

React + Vite web app for PowerCare: residents report and track power faults by scanning a QR code, and staff (technicians, managers, admins) handle the jobs. Deployed on Vercel (`vercel.json` rewrites all routes to `index.html`).

## Scripts

```bash
npm install       # install dependencies
npm run dev       # start the dev server
npm run lint      # run ESLint
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## Layout

- `src/components/common` – splash, home and QR scanner screens
- `src/pages/resident` – report a fault, track a report
- `src/pages/auth` – staff login, activation, password reset
- `src/pages/technician`, `src/pages/manager`, `src/pages/admin` – staff dashboards
- `src/authFetch.js` – API calls with the staff token
