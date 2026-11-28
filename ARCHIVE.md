# Zats front-end archive

The HTML, browser bundles, artwork, local server and deployment files come from the public ZATSMODEL repository at commit `528bf2e2d48cb0399793a55e073b74c8ff874d2f`. All 48 files from the deployment branch are represented. The copy serves the original Tinos, Arimo and Cousine font files locally and includes their licenses.

## Local preview

Use Node.js 20 or later. In the extracted directory, run `npm start` and open `http://127.0.0.1:4326/`. The server uses Node.js built-ins and requires no dependency installation.

## Hosting

Serve the folder at a domain root. The original project uses absolute paths and the included CNAME specifies zatsmodel.run. When deploying on a different domain, replace or remove CNAME. A GitHub Pages project hosted under a repository subpath would need path changes.

## Live data

The UI retains its original external contract-address, market-data and Zcash feeds. Readers can browse the paper, notes, diagrams and interface without those services. Live fields depend on a published mint and responding upstream services. The archived public fallback record at `archive/ca-live/ca.json` records its state at download time. The running site's polling behavior is unchanged.
