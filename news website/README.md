# Live Reader (React)

An interactive React version of the news reader — top stories, live search, category tabs, sorting, and bookmarks, all powered by the free, keyless **Hacker News Algolia API** (https://hn.algolia.com/api).

## What's interactive
- **Tabs**: Top, New, Ask HN, Show HN, Jobs — each pulls a different feed
- **Search**: type any topic and hit Search or Enter
- **Sort**: reorder the current list by most points or most comments
- **Bookmarks**: click the star on any story to save it; saved stories persist in your browser (localStorage) and show up under the "★ Saved" tab
- **Load more**: paginate through results without a full reload
- **Refresh**: re-fetch the current tab

## Run it locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Build for production

```bash
npm run build
```

This outputs a static `dist/` folder you can deploy anywhere (GitHub Pages, Netlify, Vercel, etc).

## Upload to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Live Reader (React)"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

If you deploy to GitHub Pages, build first (`npm run build`) and publish the `dist/` folder — GitHub Pages serves static files, not a live Vite dev server.

## File structure
```
hn-reader-react/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   └── App.css
└── README.md
```
