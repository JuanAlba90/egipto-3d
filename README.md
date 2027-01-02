# Egipto 3D

Experiencia web 3D independiente para explorar el Antiguo Egipto.

## Escenario 3D de Guiza
- Tres pirámides de Guiza cargadas desde escaneos fotogramétricos independientes (Keops, Kefrén y Micerino), con sus transformaciones y escalas publicadas.
- Esfinge basada en un escaneo 3D publicado por Scan the World en Zenodo.
- Columna de Karnak basada en fotogrametría, y modelo 3D de Abu Simbel procedentes de Zenodo.
- Escenario ampliado de Guiza: tres escaneos fotogramétricos independientes para Keops, Kefrén y Micerino; campos de mastabas, templos funerarios y del valle, recinto de la Esfinge, calzadas procesionales, cantera y poblado de adobe.
- Texturas procedurales de arena y sillería, relieve del terreno, rocas instanciadas, iluminación atmosférica y sombras dimensionadas para el conjunto.
- Las coordenadas de las pirámides principales se han distribuido según sus posiciones geográficas publicadas. Los templos, mastabas, cantera y poblado son reconstrucciones ambientales interpretativas; no equivalen a escaneos ni a un levantamiento arqueológico exacto.
- Los seis modelos GLB se descargan durante la publicación y se sirven desde el propio sitio; no se solicitan a los servidores de origen cuando se abre la experiencia.
- La publicación valida que los seis archivos sean GLB reales y tengan un tamaño mínimo. Si una descarga falla, la publicación se detiene en vez de mostrar sustitutos geométricos.
- Movimiento en primera persona con teclado/ratón y controles táctiles.
- Selector de viaje rápido para Gran Pirámide, Esfinge, columna de Karnak y Abu Simbel. Las ubicaciones de Karnak y Abu Simbel son actualmente puntos de visita iniciales, no reconstrucciones completas de sus recintos.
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
- **Khufu pyramid scan** — ianicolo, escaneo fotogramétrico, CC BY. https://sketchfab.com/3d-models/the-great-pyramid-of-giza-4a251113722f4d969b6cf2ca5f35c502
- **Khafre pyramid scan** — escaneo fotogramétrico original de pierre391, CC BY 4.0; versión procesada y transformaciones distribuidas por George Philippou en Inside Ancient Egypt.
- **Menkaure pyramid scan** — escaneo fotogramétrico original de PolarNick239, CC BY 4.0; versión procesada y transformaciones distribuidas por George Philippou en Inside Ancient Egypt.
- Las mallas de las tres pirámides se obtienen del proyecto Inside Ancient Egypt: https://github.com/GeorgePhilippou/inside-the-pyramids. Se aplican las transformaciones y escalas indicadas por su documentación. Licencia de los escaneos: https://creativecommons.org/licenses/by/4.0/
- **Documentación arqueológica de Guiza** — Harvard Digital Giza, utilizado como referencia de los monumentos y recorridos del conjunto: https://giza.fas.harvard.edu/giza3d/
- **Explorador 3D de pirámides y tumbas** — enlace integrado a Inside Ancient Egypt, con modelos interiores trazados a partir de estudios publicados: https://georgephilippou.github.io/inside-the-pyramids/
- **Coordenadas, dimensiones y transformaciones de las pirámides** — datos publicados en el proyecto Inside Ancient Egypt: https://github.com/GeorgePhilippou/inside-the-pyramids (las mallas escaneadas sí se integran en esta versión).
- **The Great Sphinx of Giza, Egypt** — Scan the World, Zenodo, CC BY-NC-SA 4.0. https://zenodo.org/records/21647117
- **Karnak Temple Column** — learing-reality, fotogrametría, Zenodo, CC BY 4.0. https://zenodo.org/records/10387767
- **Abu Simbel Temple** — v777, modelo 3D, Zenodo, CC BY 4.0. https://zenodo.org/records/10281189

El modelo de la Esfinge requiere atribución, uso no comercial y distribución de las adaptaciones bajo la misma licencia. No retirar estos créditos.

Los seis modelos se descargan y validan en GitHub Actions, y se publican dentro de `assets/` para evitar errores CORS o caídas de los servidores de origen durante la visita.
