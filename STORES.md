# Getting Yggdrasil into app stores

What exists today, what each store needs, what it costs, and who has to do each step.
Checked against a Perplexity review (11 December 2026) and the stores' own pages; prices and rules change, so re-check before paying anything.

## Already done (free)

| Channel | Status |
|---|---|
| Web app (PWA) | Live at https://steve81uk.github.io/yggdrasil-observatory/. Installs from Chrome ("Install app") or Safari ("Add to Home Screen"). |
| Android APK | Built by `.github/workflows/android.yml` on every push and attached to the `latest` GitHub Release. Opens the live site. |

## Free next steps (in order)

1. **Obtainium (Android, free).** People install Obtainium, add `https://github.com/steve81uk/yggdrasil-observatory`, and get updates automatically. Blocker: the APK is signed with a throwaway debug key, so updates need an uninstall. Fix: a permanent keystore stored as GitHub secrets `ANDROID_KEYSTORE_B64` and `ANDROID_KEYSTORE_PASSWORD` (never committed), then a signed release build. Needs Stephen's OK.
2. **Microsoft Store (free account).** Go to https://www.pwabuilder.com, enter the site URL, download the Windows package, and submit it from a free Microsoft Partner Center account. Stephen has to create the account and click submit.
3. **F-Droid (free).** Needs everything built from source with free tools and no remote-only content. The Capacitor build already bundles the web files; an F-Droid flavour would drop `server.url` so it runs from the bundled copy and refreshes data from GitHub Pages. Then a merge request to `fdroiddata` with Fastlane metadata (descriptions, icon, screenshots).

## Paid or blocked

| Store | Cost | Blocker |
|---|---|---|
| Google Play | $25 one-off | New personal accounts need a closed test with 12 testers for 14 days. New apps must target Android 16 (API 36) from 31 August 2026. A Trusted Web Activity also needs `/.well-known/assetlinks.json` at the **root** of the domain, which a project site (`/yggdrasil-observatory/`) can't serve. Fix: a `steve81uk.github.io` user-site repo holding that one file, or a custom domain. |
| Apple App Store | $99 a year + a Mac | Thin web wrappers get rejected; needs real native or offline features. |
| Samsung Galaxy Store | Free, but | Needs a registered business (D-U-N-S number). |
| Amazon Appstore | Free | Stopped Android phone and tablet distribution in August 2025; Fire devices only. |

## Android developer verification (2026–2027)

From 30 September 2026 Google requires developer verification for installs on certified devices in Brazil, Indonesia, Singapore and Thailand, going global in 2027. Apps on Play are registered automatically. For direct APKs and Obtainium, register the package name `io.github.steve81uk.yggdrasil` once the free verification console is open to individuals, or users will see an extra "advanced install" step.

## If the owner decides to pay for Google Play

1. Create the `steve81uk.github.io` repo (one file: `.well-known/assetlinks.json`, plus an empty `.nojekyll`).
2. Run `npx @bubblewrap/cli init --manifest https://steve81uk.github.io/yggdrasil-observatory/manifest.webmanifest` and `bubblewrap build` (or switch the Capacitor workflow to `bundleRelease`).
3. Put the SHA-256 fingerprint from the release key into `assetlinks.json`.
4. Upload the `.aab` to Play Console, fill in data safety (no data collected; location stays on the device), content rating and the privacy policy page, then run the 14-day closed test.
