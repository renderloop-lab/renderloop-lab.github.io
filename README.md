# RenderLoop Lab

Independent technical research group working on procedural 3D scene synthesis, deterministic headless rendering pipelines, and closed-loop visual QA harnesses.

## Structure

- `index.html` — Single-page research specification and interactive verification loop inspector.
- `styles.css` — Self-contained Swiss-editorial stylesheet (zero external CDN dependencies).
- `site-config.js` — Centralized lab name, GitHub organization handle, repository slugs, and contact email.
- `app.js` — Config hydration and interactive 5-stage deterministic pipeline inspector.
- `.nojekyll` / `netlify.toml` — Direct static deployment support for GitHub Pages and Netlify.

## Local Preview

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.
