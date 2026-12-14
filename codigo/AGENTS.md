# Estado actual (2 de noviembre de 2026) — prevalece sobre lo de abajo

- Este diseño ya ES la web de producción (repo marinayjaime/boda, GitHub Pages en https://marinayjaime.github.io/boda/).
- El código fuente vive en `codigo/`. `npm run build` (desde `codigo/`) comprueba el contenido, compila y copia la web resultante a la raíz del repositorio, que es lo que sirve GitHub Pages. Para publicar: `npm run build`, commit y push.
- RSVP real activado (`src/config.js`, `demo: false`), conectado a Google Sheets vía `google-apps-script.gs` en la raíz.
- Tipografía: desde el 13-12-2026 (3) toda la web va en Jost, la del vídeo (antes los títulos iban en Lora). La "J" no debe bajar de la línea base (Jaime no lo quiere): por eso se usa la variante propia `public/fonts/jost-mj-*.ttf`. Sin cursivas.
- Historial completo de cambios y decisiones: `CHANGELOG.md` en la raíz del repo.
- Las instrucciones de abajo sobre "no publicar", "modo demo" y "Sites" son del prototipo y ya no aplican.
- 13 de diciembre de 2026: ceremonia en la Ermita de Portals (Portals Nous), ya no en Palma. Sin galería de fotos (las 13 fotos apartadas están en `reference/fotos-historia/`), sin vídeo del trayecto hasta rehacerlo, y `reference/inventario-contenidos.json` / `assets-originales.json` se actualizan a la vez que `src/content.json` y los favicons cuando el cambio es intencionado. Lo de abajo sobre "14 fotos", Palma o el coche ya no aplica.
- 13 de diciembre de 2026 (2): vuelve el vídeo del trayecto (dibujo a pluma y acuarela, `trayecto-portals/`, `sh build.sh`), ahora dentro de la sección de los dos escenarios; ya no hay sección "Cómo llegar" ni pie de página. En el vídeo: tipografía sans (Jost), sin letra manuscrita, sin flechas, sin horarios y sin los nombres de los novios. Decisiones de Jaime: títulos de sección contenidos y en una sola línea siempre que se pueda, fecha de la boda bien visible en la portada, "Tiempo previsto" como franja pequeña, sin botón de pausar animaciones, formulario sin correo y con acompañante (su nombre viaja en el parámetro `Email` hacia la hoja; ver CHANGELOG).
- 13 de diciembre de 2026 (3): portada nueva (la isla del vídeo dibujándose bajo el título; `HeroExperience.jsx`, vídeos `public/video/portada*`), **un solo fondo en toda la web, el papel del vídeo (`#f4eddc`)**, vídeo del trayecto en bucle, dos mapas pequeños y redondeados en vez de pestañas con fotos, sin franja numerada de detalles.
- 13 de diciembre de 2026 (4): la cabecera es la película entera del trayecto, en bucle y sin controles (`HeroExperience.jsx`; ya no existe `BusJourney.jsx`); al entrar se ve primero una foto de los dos que se abre como una tapa y deja ver la película. El menú dice "Marina & Jaime". La sección de los dos escenarios lleva solo los dos mapas.
- 13 de diciembre de 2026 (5): corrección de lo anterior. La película NO ocupa toda la cabecera: portada en dos mitades, nombres y fecha a la izquierda y la película (`public/video/cabecera.mp4`, modo `?panel=1`) a la derecha en un panel sin marco, en bucle y sin controles. Se mantiene la foto que se abre al entrar. El menú dice "M&J". Jaime: publicar siempre al acabar, sin preguntar.
- 13 de diciembre de 2026 (6): la foto de entrada (`public/assets/portada-pareja.jpg`) está en el sitio de la película y se deshace como una aguada de acuarela (`src/wash.js`, WebGL); por sus huecos sale el primer trazo de la isla. Bajo el botón de la portada, una flecha de scroll. La sección de los dos escenarios ya no lleva mapas: cada sitio tiene su fragmento de la película (`public/video/ermita.*`, `finca.*`) y "Cómo llegar". Sin el rótulo "Antes del 1 de mayo de 2027" sobre "¿Te vienes?".
- 13 de diciembre de 2026 (7): corrección de lo anterior. La foto NO se deshace con un efecto en la web (ya no existe `src/wash.js`): el arranque va dentro de la película (`?panel=1&intro=1`; `trayecto-portals/tools/retrato.py` saca de la foto los trazos y la aguada): sale la foto, la pluma la dibuja, y la cámara viaja sin corte hasta el primer trazo de la isla. La ermita y la finca de la sección de los dos escenarios son imágenes fijas (`public/video/ermita.jpg`, `finca.jpg`), no vídeo.
- 13 de diciembre de 2026 (8): a Jaime el primer retrato dibujado a partir de la foto (contornos sueltos y manchas de aguada inventadas) le pareció "un horror". Se probó entonces a pintar la foto real con un pincel y tampoco: véase (9).
- 13 de diciembre de 2026 (9): **la foto del arranque es un dibujo a pluma, completo y hecho desde el papel en blanco, y rápido** (no se enseña la foto real). **El último trazo del retrato y el primero de la isla son la misma línea**: la pluma no se levanta y la cámara la sigue hasta Portals; sin transiciones ni saltos. Los trazos (contornos + sombreado a rayas según los tonos de la foto) salen de `python3 trayecto-portals/tools/retrato.py` (necesita OpenCV, el `python3` del sistema) y viven en `trayecto-portals/assets/retrato-lineas.json`. Si cambia la duración del arranque (`INTRO.pre` en `time.js`), hay que mover el fundido final y el fotograma fijo de `build.sh`.
- 14 de diciembre de 2026: la sección «Un sí junto al mar. Una fiesta en la sierra.» es una **línea de tiempo vertical dibujada como la película** (línea roja a trazos por el centro, momentos a ambos lados, cada uno con su dibujo fijo a pluma y acuarela). Horarios dados por Jaime: **17:00 ceremonia en la Ermita de Portals · 18:00 salida del autobús desde Portals · 18:45 llegada a Finca S'Olivaret · 03:00 salida del autobús hacia Palma**. El texto de apoyo de esa sección va a todo el ancho de la página. Los dibujos salen de `trayecto-portals` (`?escena=ermita|bus|noche` y la finca del mapa) → `public/video/ermita.jpg`, `bus.jpg`, `finca.jpg`, `noche.jpg`.

# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Decisiones de Jaime
- Dirección elegida: primera imagen mostrada, Atlas de luz, papel escultórico, tonos claros, oliva y tipografía editorial.
- Conservar todos los archivos fotográficos, textos reales, siete preguntas y respuestas, campos e integraciones de la web original.
- Entrega ZIP independiente para Claude. No publicar ni modificar el repositorio de producción.
- Probar RSVP en modo demo. La conexión original queda disponible en src/config.js.
- Ajuste posterior: autobús 3D real con geometría, ruedas, carretera, paisaje, control de reproducción, avance y cámara. Recorrido abstracto, no cartografía inventada. Mantener bus-route.png como alternativa accesible.

## Corrección de dirección · 2 de noviembre de 2026
- El usuario rechaza el aspecto de maqueta, árboles poligonales y la mera reorganización de la web.
- Escena fotorealista con coche y carretera entre bosque de aspecto natural. El entorno es ilustrativo, nunca una foto verificada del itinerario real.
- Interacciones sustanciales: apertura fotográfica al scroll, galería arrastrable, exploración de lugares/alojamientos, trayecto controlado por scroll y reproducción.
- Conservar todos los originales, contenido, FAQ y campos. La información real de transporte organizado en autobús se conserva, aunque la escena artística muestre un coche.
