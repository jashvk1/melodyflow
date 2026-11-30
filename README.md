# 🎵 MelodyFlow

**MelodyFlow** is a dark, modern music-streaming UI and management dashboard prototype built with HTML, CSS, and vanilla JavaScript. It combines a music discovery/player experience with content and user-management pages in a polished, responsive interface.

<p align="center">
  <img src="assets/images/ui-mockup.png" alt="MelodyFlow music player UI mockup" width="100%" />
</p>

<p align="center">
  <b>Discover music · Manage your library · Play with a synth-powered demo player</b>
</p>

## ✨ Highlights

- **Music experience:** Home, Discover, Search, Library, and Playlist pages.
- **Interactive player:** Play/pause, track switching, seek/progress, and volume controls.
- **Synthesized demo audio:** Uses the Web Audio API to generate musical tones; it is a prototype player, not a commercial streaming service.
- **Authentication demo:** Sign-up and login flow with browser-based storage, salted password hashes, and basic failed-login lockout.
- **Management tools:** Dashboard/overview, analytics, content management, user management, and settings pages.
- **Responsive UI:** Sidebar/navigation and layout adapt for smaller screens.
- **Artwork included:** Custom SVG album/playlist artwork bundled in `assets/images/`.

## 🖥️ Pages

| Page | Purpose |
|---|---|
| `login.html` | Sign in and account creation |
| `home.html` | Welcome, quick picks, and recently played |
| `discover.html` | Browse and discover content |
| `search.html` | Search interface |
| `library.html` | Saved music/library view |
| `playlist.html` | Playlist view and track list |
| `overview.html` | Dashboard overview |
| `dashboard.html` | Analytics view |
| `content.html` | Content management |
| `users.html` | User management |
| `settings.html` | User settings |

## 🧰 Built With

- HTML5
- CSS3
- Vanilla JavaScript
- Web Audio API
- Browser `localStorage` / `sessionStorage`
- SVG artwork

No framework or package installation is required.

## 🚀 Run Locally

1. Clone or download this repository.
2. Open the project folder.
3. Launch `index.html` in a browser, or use a local development server (recommended).

### Using VS Code Live Server

1. Open the folder in VS Code.
2. Install the **Live Server** extension if needed.
3. Right-click `index.html` and choose **Open with Live Server**.
4. The entry page redirects to the login screen.

## 📁 Project Structure

```text
melodyflow-main/
├── assets/
│   └── images/          # SVG artwork and UI mockup
├── css/
│   ├── login.css        # Authentication styling
│   └── style.css        # Main application styling
├── js/
│   ├── auth.js          # Session/authentication demo
│   ├── login.js         # Login and registration UI
│   ├── player.js        # Web Audio player engine
│   └── script.js        # Shared UI interactions
├── index.html           # Entry / redirect
├── login.html
├── home.html
├── discover.html
├── search.html
├── library.html
├── playlist.html
├── overview.html
├── dashboard.html
├── content.html
├── users.html
└── settings.html
```

## 🔐 Demo Authentication Note

Authentication is implemented on the **client side** for demonstration purposes. User records and sessions are stored in the browser, and passwords are salted and hashed before storage. This is **not production-grade security**: a real application should authenticate and authorize users through a secure backend.

## 🎧 Player Note

The player uses the **Web Audio API** to synthesize demo music from programmed chord progressions. It demonstrates player controls and UI interactions; it does not stream licensed songs or connect to a music catalog/API.

## 📌 Project Status

This is a front-end prototype / learning project. The UI, navigation, demo authentication, browser-based management interactions, and synthesized player are designed to be explored locally.

---

<p align="center">Made with 🎶 and code</p>
