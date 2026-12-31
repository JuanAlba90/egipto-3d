# Egipto 3D

Experiencia web 3D independiente para explorar el Antiguo Egipto.

## Prototipo inicial
- Escenario procedural de la meseta de Guiza con pirámides, Esfinge, calzada, columnas, palmeras y desierto.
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
