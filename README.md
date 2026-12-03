# Post Quantum Inu · v0.6.0

La portada combina un laboratorio ilustrado y una figura transparente de PQ-001 con animación en tiempo real. El personaje respira, gira ligeramente la cabeza, mueve las orejas y parpadea mientras el viento ondula la capa. El control de pausa y la preferencia del sistema de reducir movimiento también se aplican al personaje.

## Instalar y ejecutar (Windows, macOS, Linux)

Requisitos: Node.js 22+ y npm. No requiere dependencias npm externas.

```bash
npm ci
npm run build
npm test
npm start
```

Abrir `http://localhost:3000`. Desarrollo con recarga del servidor: `npm run dev`. Para otro puerto, definir `PORT`.

## Configuración del token

```bash
npm run configure:token
```

El script modifica `public/config/token.json`. Deja la CA vacía y `launched: false` hasta que exista el contrato real. La validación comprueba que la dirección Base58 decodifica a 32 bytes; no verifica por sí sola que la cuenta sea un mint SPL real. Tras el lanzamiento verifica el mint en un explorador de Solana. Todos los botones de compra y el terminal usan esta misma dirección. Se pueden usar `TOKEN_CA`, `TOKEN_TICKER`, `TOKEN_LAUNCHED`, `SOCIAL_X`, `SOCIAL_TELEGRAM`, `SOCIAL_DISCORD` en Render. No pongas claves privadas en el proyecto. El archivo `.env.example` es documentación, no se carga automáticamente; para cargar un archivo `.env`, ejecutar `node --env-file=.env server/index.mjs`.

## Implementación

- `public/index.html`: todas las secciones de la maqueta, interfaz accesible mediante teclado, modal para capítulos y comunidad.
- `public/css/site.css`: distribución en paneles, breakpoints, estilos de alto contraste, animaciones y reducción de movimiento.
- `public/js/scene.js`: modelo tridimensional procedural original con geometría independiente, shader de materiales, reactor, animaciones de cabeza, capa, iluminación y partículas. El canvas reduce resolución, pausa fuera de pantalla y se oculta en pérdida de WebGL.
- `public/js/main.js`: navegación, portapapeles, configuración, compra, noticias y mercado.
- `server/domain.mjs`: validación y transformaciones puras; `server/index.mjs`: servidor HTTP, API, caché y cabeceras de seguridad.
- `scripts/export-scene.mjs`, `scripts/render-assets.py`: reproducen los recursos gráficos originales. El render offline requiere Linux + Mesa EGL/libGL, Python, Pillow y numpy; **no** es necesario para ejecutar la web.
- `art-source/`: originales PNG (entregados también en un ZIP independiente); `public/art/`: WebP optimizados que usa la página. Logo SVG original.

## Mercado y noticias

`GET /api/token/market` consulta https://api.dexscreener.com/token-pairs/v1/solana/{mint} y elige el par del mint como base con mayor liquidez. No agrega pools ni usa FDV como market cap. Antes del lanzamiento no consulta ni inventa cifras. `GET /api/news` intenta leer RSS de Cloudflare y NIST, filtrando criptografía y computación cuántica. Si falla, la UI muestra un directorio de fuentes, claramente identificado, no noticias inventadas. La compra abre Pump.fun por CA, y el selector permite Jupiter (sujeto a rutas disponibles). La integración de X, holders, gráfico OHLCV y filtros avanzados aún no está implementada.

## Render / GitHub

Repositorio oficial: https://github.com/coki101/Post-Quantum-Inu. Se incluye `render.yaml` y CI para validar antes de futuros despliegues. Los WebP optimizados son independientes de los mockups; los originales 4K no se incluyen en Git y se regeneran mediante `npm run art` en Linux con Mesa EGL, Pillow y NumPy. Validar `render blueprints validate render.yaml` con Render CLI 2.7+ antes de aplicar. Plan propuesto: free, Frankfurt, `npm ci && npm run build && npm test`, arranque `npm start`, health check `/api/health`. Servicio desplegado en Render (Frankfurt, plan Free): https://post-quantum-inu.onrender.com.

## Estado de aceptación

- Cero recortes de las maquetas: todos los gráficos se construyen desde geometría y materiales originales, y todos los controles son HTML/CSS/JS.
- Renders originales con dimensiones UHD/4K (incluido un render panorámico 3840×960 para la portada y uno 3840×2160); no son renders hiperrealistas ni reproducciones exactas del avatar aprobado.
- Se utiliza WebGL nativo y Node.js sin dependencias en esta primera versión porque no hay acceso al registro npm. React/Vite/Three.js/GSAP/Express del plan inicial aún no están integrados. Se requiere una fase de producción artística profesional para alcanzar la estética premium exacta de las maquetas.
- Pruebas ejecutadas: sintaxis JS, validación de configuración, assets, pruebas unitarias, escena procedural y HTTP local. Shaders compilados y renders generados con Mesa OpenGL. Chromium ha verificado una composición HTML/CSS estática con los recursos originales incrustados a 320, 390, 768, 1440 y 1920 px, sin desbordamientos ni imágenes ausentes. El acceso a localhost desde el navegador sigue bloqueado, por lo que faltan pruebas E2E de WebGL y controles.
- Las conexiones externas no pudieron comprobarse extremo a extremo desde este entorno; faltan CA oficial, redes sociales y pruebas reales de datos de mercado.
- El repositorio está conectado a Render y la rama main tiene auto-deploy.

La historia de PQ-001 es ficticia; el token no se anuncia como protegido frente a ataques cuánticos.

## Cambios de v0.3.0

- Nueva geometría anatómica continua en `public/js/survivor-geometry.js`, pelo original sobre la superficie, biseles, orejas suavizadas y materiales revisados.
- Cámara de perspectiva en portada con encuadres específicos para escritorio y móvil; fondos, reactor, escáner, armadura y capa animados.
- Ajustes de composición, densidad y jerarquía de paneles para reproducir los mockups sin recortes.
- Siete pruebas automatizadas locales, incluida la validación de la nueva geometría.
- El personaje sigue siendo estilizado: no se considera aprobada la fase de hiperrealismo ni la fidelidad pixel a pixel.

La calibración móvil mantiene la portada con título en tres líneas y paneles de aviso, ficha, radar y terminal en paralelo desde 380 px; por debajo se reordenan para conservar la legibilidad. Las cuatro tarjetas de evolución permiten desplazamiento táctil. Ver `docs/visual-test-results.json`: comprobación en Chromium de documento embebido con recursos locales y respuestas API de pre-lanzamiento, no una prueba del despliegue. WebGL del navegador no estuvo disponible. El motor y shaders sí se probaron mediante exportación y render offline.

## v0.4.0 — reference refinement

- Recalibrated desktop proportions using the supplied PC reference (header, short hero, warning strip, paired dossier/evolution and market/radar rows, community banner).
- Kept the mobile three-line title, full contract strip and paired lower panels where readable.
- New procedural coat, neck ruff, nose detail, metal lighting, color separation and a separate original landscape for community.
- All images rendered independently from source geometry, including the 3840 × 2160 master and wide/phone variants. No image pixels from the mockups.
- Artistic limitation: this remains a stylized procedural 3D model, not an approved photorealistic rig. Exact visual fidelity and true photorealism are not claimed.

## v0.5.0 — correction after visual rejection

- Custom SVG lettering authored as paths (not copied from the mockup), with accessible HTML text retained.
- Dedicated responsive reference stylesheet; desktop header/hero and panel proportions are relative to viewport width.
- Original source-art thumbnails in the news cards; actual news and prelaunch values remain real.
- GPU optical pass with selective bloom, vignette and fallback; existing 3D animation rig retained.
- `public/config/art.json` + `public/js/art-direction.js` separate the image/video layer from the WebGL particle overlay. In cinematic mode an independently produced approved film or plate cannot be covered by the procedural avatar.
- Current art remains explicitly unapproved: mode `live` retains the previous procedural character. No new photorealistic assets were produced, no mockup pixels were used. This is a technical and layout correction, not an accepted visual delivery.
- Production artwork requirements and integration instructions: `docs/cinematic-art.md`.
