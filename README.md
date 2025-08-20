# Smart Bus Complaint System (Frontend, Vite + React)

This is a ready-to-run React (Vite) project implementing your Smart Bus Complaint System with **functional** panels:
- **User Panel**: Trigger stop alert (auto-complaint after 10s if driver doesn't acknowledge) and submit manual complaints.
- **Driver Panel**: See live alerts and acknowledge to cancel auto-complaints.
- **Admin Panel**: View, search, print, and resolve complaints.
- **Home**: Overview.

## Run locally

```bash
npm install
npm run dev
```

Open the shown localhost URL.

> If your npm is broken, you can use `pnpm` or `yarn` instead. The project is plain CSS (no Tailwind).

## Notes
- Data is stored in `localStorage` so refresh keeps complaints.
- Print button uses `window.print()` and hides non-print UI in print mode.
- Folder names are space-safe, but avoid spaces in your OS path for Vite to be safe.
- Built on 2025-08-13.


## v2 Enhancements
- Multiple routes and buses
- More stops per route
- Geolocation capture in User Panel
- Admin: filters, CSV export, route to Depot/Police, priority cycling
- Driver: filter by bus, shows GPS for alerts
