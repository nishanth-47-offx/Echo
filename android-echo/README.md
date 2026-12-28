# Echo Android (Kotlin + Jetpack Compose)

Official modular Android app for **Echo** (`com.echo.music`), ready to build both locally in Android Studio and automatically via **GitHub Actions** (`.github/workflows/android-release.yml`).

## What's Included
- **5-tab floating 32dp pill dock**: Home, Explore, Search, Library, and Radio with original Echo 4-bar waveform branding and 3 themes (**Burgundy & Black**, **Coral & Amber**, **Mint & Violet**).
- **Working in-app playback**: Built-in `AudioTrack` chord synthesizer so newly installed APKs play immediately, plus Media3/ExoPlayer foreground `EchoPlaybackService`, floating mini-player, full Now Playing sheet, and synced lyrics preview.
- **Native Google Sign-In**: `EchoGoogleAuth` requests the read-only `youtube.readonly` scope via Google Play Services Auth (reads `YOUTUBE_OAUTH_CLIENT_ID` from `BuildConfig` — zero hardcoded credentials).
- **Automated Releases**: Push a `v*` tag (e.g. `v1.0.0`) or run the GitHub Action manually to publish a downloadable `.apk` under **GitHub Releases**.

## Modules
- `app/` — Main Compose shell, audio playback, Google Sign-In sheet, adaptive launcher icon, Android Auto descriptor, ProGuard rules
- `core-ui/` — Echo design tokens & themes
- `core-database/` — Room entities (13 tables)
- `core-data/` — DataStore & repository shell
- `core-player/` — Media3/ExoPlayer foreground service & `AutoMixPlanner`
- `core-network/` — Read-only YouTube Data API v3 Retrofit interface
- `feature-home/`, `feature-explore/`, `feature-search/`, `feature-library/`, `feature-radio/`, `feature-player/`, `feature-settings/`, `feature-downloads/`

## Build Locally
1. Open `android-echo/` in **Android Studio Ladybug (2024.2+)** with JDK 17.
2. Copy `keystore.properties.example` to `keystore.properties` (gitignored) and add your keystore credentials and `YOUTUBE_OAUTH_CLIENT_ID`.
3. Build Debug APK: `gradle :app:assembleDebug`
4. Build Signed Release APK: `gradle :app:assembleRelease`

## Automated Signing via GitHub Secrets
Never commit `.jks`, `.keystore`, or `keystore.properties`. Instead, set these in **GitHub → Settings → Secrets and variables → Actions**:
- `ECHO_KEYSTORE_BASE64`
- `ECHO_STORE_PASSWORD`
- `ECHO_KEY_ALIAS`
- `ECHO_KEY_PASSWORD`
- `YOUTUBE_OAUTH_CLIENT_ID`
