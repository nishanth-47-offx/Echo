# Echo Android (Kotlin + Jetpack Compose)

Modular Android source export for **Echo** (`com.echo.music`).

> Note: The AI Studio sandbox does not include the Android SDK, Gradle, or Java toolchain, so APK compilation and signing must be run locally in Android Studio or via Gradle CLI.

## Modules
- `app/` — Application shell, 5-tab floating pill dock, adaptive Echo waveform launcher icon, Android Auto & Wear OS descriptors
- `core-ui/` — Echo design tokens (`#050306` black-burgundy canvas, `#D72E5A` pink accent, Coral & Amber, Mint & Violet themes), glass cards
- `core-database/` — Room database with all 13 entities (`Track`, `Artist`, `Album`, `Playlist`, `PlaylistTrack`, `Download`, `Lyrics`, `PlaybackHistory`, `SearchHistory`, `RadioStation`, `UserSettings`, `ThemeSettings`, `AccountConnection`)
- `core-data/` — Repositories & DataStore preferences
- `core-player/` — Media3/ExoPlayer foreground service, MediaSession, sleep timer, AutoMix planner, Karaoke DSP stem hook
- `core-network/` — YouTube Data API v3 (`youtube.readonly`), Spotify import & optional scrobbling/Discord adapters (no hardcoded keys)
- `feature-home/`, `feature-explore/`, `feature-search/`, `feature-library/`, `feature-radio/`, `feature-player/`, `feature-settings/`, `feature-downloads/`

## Build Debug & Signed Release APKs
1. Open `android-echo/` in **Android Studio Ladybug (2024.2+)** with JDK 17.
2. Copy `keystore.properties.example` to `keystore.properties` (never commit secrets) and fill in your keystore path/passwords.
3. Build Debug APK:
   ```bash
   ./gradlew :app:assembleDebug
   ```
4. Build Signed Release APK:
   ```bash
   ./gradlew :app:assembleRelease
   ```
5. Verify launcher label is **Echo** and applicationId is **`com.echo.music`**.

## Google Sign-In / YouTube Music API Notice
- Configure your OAuth client ID for `com.echo.music` in Google Cloud Console and enable **YouTube Data API v3** with the read-only `youtube.readonly` scope.
- Never hardcode API keys or secrets; pass them via `local.properties` / `BuildConfig`.
