# Egipto 3D

Experiencia web 3D independiente para explorar el Antiguo Egipto.

## Escenario 3D de Guiza
- Pirámides cargadas desde un modelo GLB de escala real aproximada, con geometría de hiladas.
- Esfinge basada en un escaneo 3D publicado por Scan the World en Zenodo.
- Terreno con relieve suave, textura de arena generada localmente, rocas irregulares, calzada, columnas y palmeras.
- Los modelos GLB se cargan de forma asíncrona; si un origen externo no está disponible, se activa una geometría de respaldo para las pirámides y la Esfinge.
- Movimiento en primera persona con teclado/ratón y controles táctiles.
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
- **Great Pyramid of Giza (approximate model)** — Innerscene, modelo GLB, licencia CC0. https://www.innerscene.com/tools/library/3d-parts/great-pyramid-of-giza-approximate-model-70691d09
- **The Great Sphinx of Giza, Egypt** — Scan the World, publicado en Zenodo, licencia Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0). https://zenodo.org/records/21647117

El modelo de la Esfinge requiere atribución, uso no comercial y distribución de las adaptaciones bajo la misma licencia. No retirar estos créditos.
