# OUR LITTLE UNIVERSE 🌌💜

A romantic, interactive digital scrapbook and private galaxy built with **React + Vite** and **React Router**.

---

## Privacy & Security Notice

- The **Galaxy Login Page** (two names + one uploaded photo) is a **personalization gate** stored locally in your browser (`localStorage`), **not** cryptographic identity verification.
- Uploaded photos, letters, custom dates, and milestones stay **privately on your device** in browser storage and are never uploaded to public storage.
- No passwords, API keys, or secrets are stored in frontend source code.
- If you host this site publicly and want real private access control, protect the deployment with server-side authentication (for example, Vercel Authentication / Password Protection on Pro, or a backend auth provider like Supabase Auth / Auth0 wired into `ProtectedRoute`).

---

## Project Folder Structure

```text
our-little-universe/
├── public/
│   ├── music/
│   │   └── README.txt
│   └── photos/
│       └── README.txt
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── FloatingHearts.css
│   │   │   ├── FloatingHearts.jsx
│   │   │   ├── GalaxyBackground.css
│   │   │   ├── GalaxyBackground.jsx
│   │   │   ├── GlowingHeart.css
│   │   │   ├── GlowingHeart.jsx
│   │   │   ├── Navbar.css
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── SectionHeader.css
│   │   │   └── SectionHeader.jsx
│   │   ├── login/
│   │   │   ├── GalaxyLoginPage.css
│   │   │   ├── GalaxyLoginPage.jsx
│   │   │   ├── UnlockOverlay.css
│   │   │   └── UnlockOverlay.jsx
│   │   └── sections/
│   │       ├── CounterSection.css
│   │       ├── CounterSection.jsx
│   │       ├── ForeverNotesSection.css
│   │       ├── ForeverNotesSection.jsx
│   │       ├── MemoryBookSection.css
│   │       ├── MemoryBookSection.jsx
│   │       ├── OpenWhenSection.css
│   │       ├── OpenWhenSection.jsx
│   │       ├── PlaylistSection.css
│   │       ├── PlaylistSection.jsx
│   │       ├── ReasonsSection.css
│   │       ├── ReasonsSection.jsx
│   │       ├── StorySection.css
│   │       ├── StorySection.jsx
│   │       ├── SurprisesSection.css
│   │       ├── SurprisesSection.jsx
│   │       ├── UniverseMapSection.css
│   │       ├── UniverseMapSection.jsx
│   │       ├── WelcomeSection.css
│   │       └── WelcomeSection.jsx
│   ├── context/
│   │   └── UniverseContext.jsx
│   ├── data/
│   │   ├── defaultLetters.js
│   │   ├── defaultMemories.js
│   │   ├── defaultPlaylist.js
│   │   ├── defaultStory.js
│   │   ├── defaultSurprises.js
│   │   ├── galaxyNodes.js
│   │   └── reasons100.js
│   ├── pages/
│   │   ├── NotFoundPage.css
│   │   ├── NotFoundPage.jsx
│   │   ├── UniversePage.css
│   │   └── UniversePage.jsx
│   ├── styles/
│   │   ├── global.css
│   │   └── variables.css
│   ├── utils/
│   │   ├── ambientAudio.js
│   │   ├── imageUtils.js
│   │   └── storage.js
│   ├── App.jsx
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Installation & VS Code Terminal Commands

1. Open the project folder in **VS Code** (`File -> Open Folder... -> d:\mine`).
2. Open the integrated terminal (`Ctrl + \``).
3. Run:

```powershell
npm install
npm run dev
```

4. Open the local URL shown in the terminal (usually `http://localhost:5173`).

To create a production build and preview it locally:

```powershell
npm run build
npm run preview
```

---

## Adding Your Own Photos & Music

### Photos
- **In the Browser (Recommended for Privacy):**
  - On the **Galaxy Login Page**, click **Choose Photo** to upload your circular portrait photo.
  - Inside **Section 3: Our Memory Book**, click **Add Polaroid Memory** to upload photos with captions and dates. Images are compressed client-side and saved in `localStorage` on your device only.
- **Static Local Files (Optional):**
  - Place non-sensitive images in `public/photos/` and reference them as `/photos/your-image.jpg` in `src/data/defaultMemories.js` (avoid committing private photos to a public GitHub repo).

### Music
- **Built-in Cosmic Synth:** The 4 default tracks play gentle synthesized ambient melodies immediately via the Web Audio API (`src/utils/ambientAudio.js`).
- **In the Browser:** Inside **Section 7: Our Playlist**, click **Add Song File** to load any `.mp3`, `.wav`, or `.ogg` file directly from your device for the current session.
- **Static Local Files (Optional):** Place `.mp3` files in `public/music/` and add entries with `audioUrl: '/music/your-song.mp3'` inside `src/data/defaultPlaylist.js`.

---

## GitHub Upload Instructions

```powershell
git init
git add .
git commit -m "Initial commit: Our Little Universe"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/our-little-universe.git
git push -u origin main
```

---

## Vercel Deployment Instructions

`vercel.json` is already included so React Router routes (`/universe`, `/universe/:section`) work properly on refresh.

1. Go to [https://vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New... -> Project** and import your `our-little-universe` repository.
3. Confirm the build settings (Vercel detects Vite automatically):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**.
