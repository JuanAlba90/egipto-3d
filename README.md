# Egipto 3D

Experiencia web 3D independiente para explorar el Antiguo Egipto.

## Escenario 3D de Guiza
- Pirámides cargadas desde un modelo GLB de arenisca con texturas PBR 2K, hiladas, cima erosionada y entrada norte; sin carteles ni marcas.
- Esfinge basada en un escaneo 3D publicado por Scan the World en Zenodo.\n- Columna de Karnak basada en fotogrametría, y modelo 3D de Abu Simbel procedentes de Zenodo.
- Terreno con relieve suave, textura de arena generada localmente, rocas irregulares, calzada, columnas y palmeras.
- Los modelos GLB se descargan durante la publicación y se sirven desde el propio sitio; no se solicitan a servidores externos cuando se abre la experiencia.
- La publicación valida que ambos archivos sean GLB reales y tengan un tamaño mínimo. Si una descarga falla, la publicación se detiene en vez de mostrar sustitutos geométricos.
- Movimiento en primera persona con teclado/ratón y controles táctiles.\n- Selector de viaje rápido para Gran Pirámide, Esfinge, columna de Karnak y Abu Simbel. Las ubicaciones de Karnak y Abu Simbel son actualmente puntos de visita iniciales, no reconstrucciones completas de sus recintos.
- Selector de once etapas históricas, tres modalidades y calidad gráfica configurable.
- Integración inicial con WebXR para navegadores y dispositivos VR compatibles.

**Precisión histórica:** el escenario visual actual representa Guiza durante el Imperio Antiguo. El selector de época modifica el contexto y la información, pero todavía no reconstruye los edificios de cada período. Las modalidades guiada y aventura son prototipos iniciales, no una campaña narrativa completa.

## Tecnología
Three.js 0.170.0, WebXR y GitHub Pages. No requiere compilación. Three.js y las fuentes se descargan desde CDN.

## Ejecución local
Servir la carpeta raíz mediante un servidor HTTP estático, por ejemplo `python -m http.server 8000`, y abrir `http://localhost:8000`.

## Publicación
GitHub Actions despliega automáticamente la rama `main` en GitHub Pages. La primera vez, si Pages no queda habilitado automáticamente, ve a Settings → Pages → Build and deployment → Source: GitHub Actions.

## Controles
- WASD/flechas: desplazamiento.
- Ratón: mirar (clic en escena para capturar el puntero).
- Mayús: correr.
- Móvil: cruceta táctil y arrastre en el lado derecho.
- VR: botón WebXR; requiere HTTPS, navegador compatible y visor.

GitHub Pages es hosting estático; multijugador o persistencia requerirían backend externo.

## Créditos y licencias de modelos
- **Egyptian Pyramid** — Grab3D, modelo GLB con texturas PBR 2K, licencia CC0 1.0. https://grab3d.com/es/models/buildings/egyptian-pyramid/
- **The Great Sphinx of Giza, Egypt** — Scan the World, Zenodo, CC BY-NC-SA 4.0. https://zenodo.org/records/21647117\n- **Karnak Temple Column** — learing-reality, fotogrametría, Zenodo, CC BY 4.0. https://zenodo.org/records/10387767\n- **Abu Simbel Temple** — v777, modelo 3D, Zenodo, CC BY 4.0. https://zenodo.org/records/10281189

El modelo de la Esfinge requiere atribución, uso no comercial y distribución de las adaptaciones bajo la misma licencia. No retirar estos créditos.

Los dos modelos se descargan y validan en GitHub Actions, y se publican dentro de `assets/` para evitar errores CORS o caídas de los servidores de origen durante la visita.
