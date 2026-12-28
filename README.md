# Echo Music

<p align="center">
  <img src="public/pwa-192x192.png" alt="Echo logo" width="96" height="96" />
</p>

**Echo** (`com.echo.music`) is a dark burgundy glass music app for **Android** and the **Web (PWA)** featuring a 5-tab floating pill dock (**Home, Explore, Search, Library, Radio**), live audio playback, synced lyrics, mood channels, themes, offline tools, and **Google Sign-In for YouTube Music** playlist sync.

---

## Install on Mobile

### Android (Download APK from GitHub Releases)
1. Open this repository's **Releases** tab on your Android phone.
2. Download the latest **`Echo-v*.apk`** file (or grab `Echo-Android-APK` from the **Actions** tab after any push to `main`).
3. Tap the downloaded APK and allow **Install unknown apps** for your browser if prompted.
4. Open **Echo**, tap the profile icon in the top right, sign in with Google, and start listening.

### iPhone / Android Browser (PWA)
1. Open the deployed Echo web link (or enable **GitHub Pages** and run the `Deploy Echo PWA to GitHub Pages` action).
2. **Android (Chrome):** tap **Install app**.
3. **iPhone (Safari):** tap **Share → Add to Home Screen**.

---

## Publishing Your Official Release on GitHub

1. Push this project to your GitHub repository.
2. *(Optional for official release signing & native Google Sign-In)* Add these **Repository Secrets** under **Settings → Secrets and variables → Actions**:
   - `ECHO_KEYSTORE_BASE64` — base64-encoded contents of your `.jks` release keystore
   - `ECHO_STORE_PASSWORD` — keystore password
   - `ECHO_KEY_ALIAS` — key alias
   - `ECHO_KEY_PASSWORD` — key password
   - `YOUTUBE_OAUTH_CLIENT_ID` — Google Cloud OAuth Client ID for `com.echo.music` (with YouTube Data API v3 enabled and your release SHA-1 registered)
   > Even before adding signing secrets, GitHub Actions automatically builds an installable **preview APK** (`Echo-v*-preview.apk`) so anyone can test and install Echo on Android right away.
3. Push a version tag to automatically publish a **GitHub Release** with a downloadable APK:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
   Or trigger **Actions → Build & Release Echo Android APK → Run workflow** right from GitHub's website or mobile app.

---

## Google Sign-In & YouTube Music Notice
- Echo uses Google Sign-In with the read-only **`youtube.readonly`** scope to read playlists and track metadata.
- Because Google does not provide a public YouTube Music audio-streaming API, external YouTube Music links open in YouTube Music while Echo plays built-in and local audio directly inside the app.
- OAuth access tokens are kept strictly in memory (never saved to browser storage) and no API keys or signing secrets are committed to this repository.

---

## Local Development

- **Web PWA:**
  ```bash
  npm install
  npm run dev
  ```
- **Android (`android-echo/`):**
  Open `android-echo/` in **Android Studio Ladybug (2024.2+)** with JDK 17, or copy `android-echo/keystore.properties.example` to `android-echo/keystore.properties` and run:
  ```bash
  cd android-echo
  gradle :app:assembleDebug
  ```
