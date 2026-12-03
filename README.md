# Post Quantum Inu · visual development preview

Responsive English landing page for the fictional PQ-001 character and $PQINU on Solana. **Not final visual acceptance.** The original local v0.1.0 ZIP is the baseline; the source has been transferred to GitHub and the new procedural material and layout work is included. WebP images are reproducible from the scene source, not copied from the approved mockups.

## Run locally
Node 22 or later. Once public/art contains the generated WebP files:
```bash
npm ci
npm run build
npm test
npm start
```
Open http://localhost:3000. Use npm run dev for server watch mode. If the generated images are missing, build the Docker image (which renders all art and tests the app) or install Python 3, Pillow, NumPy and Mesa EGL/OpenGL on Linux and run npm run art. The separate local ZIP supplied earlier already includes image files.

```bash
docker build -t pqinu .
docker run --rm -p 3000:3000 pqinu
```

## Configuration
npm run configure:token edits public/config/token.json. Keep launched false until the verified mint exists. All buy buttons use the same official CA. Environment overrides: TOKEN_CA, TOKEN_TICKER, TOKEN_LAUNCHED, SOCIAL_X, SOCIAL_TELEGRAM, SOCIAL_DISCORD. No private keys are required. The mint validation checks Base58 length, not whether an SPL mint exists.

## Architecture
- public/index.html: all landing sections and accessible controls.
- public/css/site.css: responsive desktop dashboard composition, mobile chapter carousel, holographic panels.
- public/js/scene.js: animated original WebGL meshes, improved fur geometry, surface shaders and camera framing.
- public/js/main.js: token, menu, chapter dialogs, purchase links, market and news controls.
- server/: Node HTTP API, exact-mint validation, caching and safe external data.
- scripts/: render originals and optimized WebP, validate and configure.
- tests/: domain, geometry and HTTP tests.
- Dockerfile and render.yaml: reproducible build with Mesa renderer. No remote Render deployment performed.

The news section uses real RSS feeds when available and a clearly labelled source directory otherwise. DexScreener market metrics remain empty until launch. No claim of actual post-quantum cryptographic resistance is made. The story is fictional.

## Visual acceptance
No mockup crops; UI is real HTML/CSS/JS. The scene includes original hair geometry, refined ear shapes, improved material shading and responsive character framing. These are incremental improvements, not a photorealistic approved model. Exact mockup equivalence, premium final assets, browser E2E and real external integration checks remain open. Native WebGL is currently used rather than the original proposed Three.js stack. GitHub Actions renders the WebP files and tests before committing the generated art; the Docker build is an independent reproducible path. No production deployment until visual acceptance.
