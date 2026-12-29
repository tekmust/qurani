# Qurani

A single-page Quran web app for reading, memorizing, and revising the Quran (Mushaf + Ayah-by-Ayah views).

## Features

- Mushaf (page) view and Ayah-by-Ayah view
- Page navigation (`Previous` / `Next`) and continuous mushaf scrolling
- Surah/Ayah deep links (Quran.com-style routes)
- Memorize/Revise tools (mask/reveal, translation hide/show, page status)
- Audio recitation with repeat options
- Word-by-word / translation / tafseer helpers
- Dark mode by default
- Local progress/preferences saved in browser (`localStorage`)

## Project Structure

```text
.
├── index.html      # App shell / entry point
├── css/
│   └── styles.css  # Styles
├── js/
│   └── app.js      # App logic
├── 404.html        # GitHub Pages clean-route fallback
├── .nojekyll       # Disable Jekyll processing on GitHub Pages
└── README.md
```

## Routes (Quran.com-style)

The app supports clean routes and static-hosting fallbacks.

### Page routes (Mushaf mode)
- Clean URL: `/page/3`
- Static fallback: `/#/page/3`
- Query fallback: `/?page=3`

### Surah/Ayah routes
- Clean URL: `/al-baqarah/255`
- Numeric form (auto-canonicalizes to slug): `/2/255`
- Static fallback: `/#/al-baqarah/255` or `/#/2/255`
- Query fallback: `/?surah=2&ayah=255`

Examples:
- `https://your-domain.com/page/3`
- `https://your-domain.com/al-baqarah/284`
- `https://your-domain.com/2/284` (redirects/canonicalizes in-app to `/al-baqarah/284`)

## Run Locally

Because this is a static app, you can serve it with any static file server.

### Python (recommended)

```bash
python3 -m http.server 8000
```

Then open:

- `http://localhost:8000/`

For static local serving (without URL rewrites), hash routes will work directly:

- `http://localhost:8000/#/page/3`
- `http://localhost:8000/#/al-baqarah/255`

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. In GitHub: **Settings → Pages**
3. Set **Source** to your branch (e.g. `main`) and folder `/ (root)`.
4. Save and wait for deployment.

### Clean URLs on GitHub Pages

This repo includes `404.html` + a client-side route restore in `js/app.js` so clean URLs like these work on GitHub Pages:

- `/page/3`
- `/al-baqarah/255`

Notes:
- GitHub Pages serves `404.html` for unknown paths, which this app uses as a SPA fallback.
- The app then restores the original route.

## Deploy to Other Static Hosting (Netlify / Vercel / Nginx / Apache)

For clean URLs on non-GitHub static hosts, configure a rewrite to `index.html`.

### Generic SPA rewrite rule
Rewrite all non-file routes to:

- `/index.html`

### Examples

#### Netlify (`_redirects`)
```text
/*    /index.html   200
```

#### Vercel (`vercel.json`)
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

#### Nginx
```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

## External Dependencies

This app uses external services/assets:

- Quran data/audio APIs: `https://api.quran.com` / `https://api.qurancdn.com`
- Tailwind CDN
- Google Fonts

An internet connection is required for Quran content/audio/fonts/CDN resources.

## Notes

- Progress and preferences are stored locally in your browser (`localStorage`).
- Voice search depends on browser support and speech-service availability.
