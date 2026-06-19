# Flowchestra — prebuilt binaries

These are **Git LFS**-tracked release artifacts (see `.gitattributes`). After cloning,
run `git lfs pull` to download them.

| File | Platform | Notes |
|---|---|---|
| `Flowchestra-0.1.0-windows.exe` | Windows desktop | Portable Electron build. Double-click (first run: SmartScreen → *More info → Run anyway*, it's unsigned). |
| `Flowchestra-0.1.0-android.apk` | Android | Debug build of the Expo WebView app. `adb install -r Flowchestra-0.1.0-android.apk` or copy to the device. |

## Both need the backend running
The apps are clients for the Flowchestra API. Start it first:

```bash
npm run setup        # once: install + DB migrate + seed
npm run dev          # API :4000  +  web :5173
```

- The **desktop exe** talks to the API at the URL baked into its bundled web build
  (`apps/web/.env` → `VITE_API_URL`). For this build that is the dev machine.
- The **APK** loads the web UI over the LAN; the phone must be on the **same WiFi** as the
  dev machine, with the web server bound to the network
  (`npm run dev --workspace apps/web -- --host 0.0.0.0`). The LAN IP is set in
  `apps/mobile/app.json` (`extra.webUrl`) and `apps/web/.env` — change it if your IP differs.

Demo login: `demo@flowchestra.dev` / `flowchestra`.

To rebuild these, see `BUILD.md` → "Running the three apps".
