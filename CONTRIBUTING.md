# Contributing to Vibecoding Pre-Ship Checklist

Thank you for helping improve a tool that keeps AI-assisted projects production-ready.

## Ways to contribute

- **New checklist items** — especially for specific stacks (Next.js, mobile, ML, data pipelines, etc.)
- **Better defaults** or clearer wording on existing items
- **Translations** of the checklist and UI
- **Accessibility** improvements
- **PDF export** enhancements
- **Bug reports** and UI polish

## Development setup

```bash
git clone https://github.com/YOUR_USERNAME/vibecoding-pre-ship-checklist.git
cd vibecoding-pre-ship-checklist
npx serve .
```

There is no build step. Edit `index.html`, `styles.css`, or `app.js` and refresh.

## Checklist data

All review items live in the `CATEGORIES` constant in `app.js`. Keep item IDs unique and sequential if possible so exported PDFs stay readable.

## Pull request guidelines

1. Keep changes focused.
2. Test locally: status toggles, localStorage persistence, PDF export, mobile layout.
3. Update the README if you add features or change categories.
4. Do not commit secrets or personal review data.

## Code of conduct

Be respectful. This project is meant to help people ship better software, not to shame anyone for shipping imperfect first versions.
