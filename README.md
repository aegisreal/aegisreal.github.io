# Vibecoding Pre-Ship Checklist

> **Your app isn't production-ready just because it works on localhost.  
> AI can write your code. You're still responsible for what you ship.**

A practical, interactive **50-point release-readiness checklist** for reviewing an application before it goes live. Built for the vibecoding community — developers who ship fast with AI assistance and still want to sleep at night.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Static](https://img.shields.io/badge/stack-HTML%20%2B%20CSS%20%2B%20JS-informational)
![No build](https://img.shields.io/badge/build-none%20required-success)

## Why this exists

AI coding tools make it trivial to generate working features. They do **not** automatically give you:

- Secure authentication and authorization
- Proper secret handling
- Accessible, responsive UI
- Monitoring, backups, and rollback plans
- Legal basics (privacy policy, account deletion)

This checklist turns those “I should really check…” moments into a concrete, shareable process.

## Features

- **50 review items** organized into 7 categories
- Interactive status for every item: **Pass** · **Needs Fix** · **N/A**
- Live **progress dashboard** with overall % and per-category bars
- Automatic list of **outstanding issues**
- Suggested **release decision** based on current answers
- Project metadata: name, version, reviewer, date
- **Export to PDF** (full checklist + summary + notes)
- **Progress saved locally** in the browser (localStorage)
- Fully **responsive** (desktop & mobile)
- Zero build step — pure static files, easy to host or fork

## Categories

| # | Category | Items |
|---|----------|-------|
| 1 | Identity, Access & Application Security | 18 |
| 2 | Payments & Integrations | 2 |
| 3 | User Experience, Accessibility & Compatibility | 6 |
| 4 | Performance & Discoverability | 7 |
| 5 | Testing & Quality Assurance | 5 |
| 6 | Operations, Monitoring & Resilience | 9 |
| 7 | Privacy, Legal & User Rights | 3 |

## Quick start

### Option A — Use it right now

Open the live demo (GitHub Pages) or simply open `index.html` in any modern browser.

### Option B — Run locally

```bash
git clone https://github.com/YOUR_USERNAME/vibecoding-pre-ship-checklist.git
cd vibecoding-pre-ship-checklist
# Any static server works. Examples:
npx serve .
# or
python -m http.server 8080
```

Then visit `http://localhost:8080`.

### Option C — Use as a template

Click **Use this template** on GitHub and customize the checklist items in `app.js` for your team’s standards.

## How to use

1. Fill in **Project / App**, **Version**, **Reviewer**, and **Date**.
2. Work through each category. Click **Pass**, **Fix**, or **N/A** for every item.
3. Watch the dashboard update live. Outstanding issues appear automatically.
4. Choose a release decision and add notes / sign-off.
5. Click **Export PDF** to share the completed review with your team.
6. Progress is saved automatically in your browser. Use **Reset** only when you want a clean slate.

## Tech stack

- Vanilla HTML, CSS, JavaScript (no framework, no build)
- [jsPDF](https://github.com/parallax/jsPDF) + autoTable (loaded from CDN) for PDF export
- localStorage for persistence
- Inter + JetBrains Mono fonts (Google Fonts)

## Project structure

```
vibecoding-pre-ship-checklist/
├── index.html          # App shell
├── styles.css          # Dark theme, responsive layout
├── app.js              # Checklist data + all interactivity
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── package.json        # Optional scripts & metadata
└── .github/
    └── workflows/
        └── deploy.yml  # GitHub Pages deployment
```

## Customizing the checklist

All items live in the `CATEGORIES` array at the top of `app.js`. Add, remove, or rename items freely. Status logic, progress calculation, and PDF export adapt automatically.

## Deployment

### GitHub Pages (recommended)

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Source: **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) will publish on every push to `main`.

You can also enable the classic “Deploy from a branch” method and point it at the root of `main`.

### Other static hosts

Works on Netlify, Vercel, Cloudflare Pages, Surge, or any static file host. No environment variables or build command required.

## Testing

This is a pure client-side app. Basic verification:

```bash
# Serve the site
npx serve .

# Manual checks
# - Toggle statuses → progress updates
# - Refresh page → state is restored
# - Export PDF → file downloads with correct content
# - Resize to mobile width → layout remains usable
```

For automated UI tests you can add Playwright or Cypress later; the current surface is intentionally small.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Ideas, extra checklist items for specific stacks (e.g. Next.js, mobile, ML), and translations are welcome.

## License

MIT — see [LICENSE](LICENSE).

---

Made for people who vibe-code and still care about what reaches production.
