# Current Build Blocker — Rebuild Branch

During inspection of `src/main.js` on branch `Rebuild`, a block of plain-text notes beginning with:

`PROJECT STRIKE — VANGUARD SCALE PASS v0.4`

appears embedded inside the JavaScript source near the `blocked()` function and before `function jump()`.

That text is documentation, not JavaScript. Move it into a Markdown file or remove it from `src/main.js`. Preserve the surrounding JavaScript function boundaries. Then run:

```bash
npm install
npm run build
```

Do not replace the whole `src/main.js` with a new file as a shortcut; it contains the current training prototype and gameplay features.
