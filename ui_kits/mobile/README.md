# Pyramid Backstage — Mobile (Floor App) UI Kit

The on-the-floor companion for operational staff, in an iOS bezel. Built from the design-system primitives and the brand tokens.

## Run
Open `index.html`. Loads React + `_ds_bundle.js` + the `ios-frame.jsx` device + `MobileApp.jsx`.

## Tabs
- **Today** — your assigned setup tasks for the day, tickable, with a completion ring and hall color tags.
- **Scan** — QR viewfinder → scan an asset tag → confirm a **From → To** move; location updates instantly (the brief's QR asset-tracking flow).
- **Alerts** — push notifications: conflicts, task assignments, confirmations (reuses `NotificationItem`).
- **Ask** — pocket AI copilot for instant feasibility answers on the floor.

## Notes
- Uses `ios-frame.jsx` (starter device bezel) for the phone chrome; the app itself is fully branded with concrete + hall tokens.
- Icons are the shared Lucide-derived set in `../backstage/Icon.jsx`.
- Interaction is mocked for demo (no real camera / backend).
