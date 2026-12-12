# Security notes

Audited 12 Dec 2026.

- The site is static. It has no server, no login, and no link to any personal computer or private data.
- Hourly data refresh runs only on GitHub-hosted runners with read-only repo permission and uses no secrets. The Android workflow can write releases only, and uses no signing keys (debug build).
- Personal location is never stored in the repo. The public default is Greenwich. People choose their own place in the browser, and it stays in their own browser storage.
- Generated data (data/feeds.js, data/today.js, data/health.json) is gitignored.
- Secrets patterns (.env, keystores, keys) are gitignored.
- Third-party calls from the browser: Open-Meteo, USGS, NOAA and similar open APIs, plus Google Fonts. Any of these can see a visitor's IP address, as with any website.
- Report issues by opening a GitHub issue without personal details.
