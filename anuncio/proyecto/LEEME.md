# Anuncio de 40 segundos

Vertical, 1080×1920, 30 fps. Hecho con HyperFrames: todo el montaje está en `index.html`.

## Cambiar el nombre o el lema

1. En las primeras líneas de `index.html`, cambia el `default` de `nombre` y de `lema`. De ahí salen la portada de la app y el cierre.
2. Sustituye `assets/marca/logo.svg` (cierre, versión para fondo oscuro) y `assets/marca/icono.png` (aviso). Si aún no hay logotipo, deja vacío el `default` de `logo` y el nombre sale en Gabarito.
3. `node render.mjs`

Sale en `../anuncio-40s.mp4`, con `../portada.jpg`. Hace falta Node, ffmpeg y conexión la primera vez.

Para probar un nombre sin tocar nada: `node render.mjs '{"nombre":"Otro","lema":"Otro lema.","logo":""}'` (en Git Bash; escribe encima del vídeo).

Para verlo y editarlo: `npx hyperframes@0.10.69 preview`.

Las grabaciones de la app no llevan el nombre: en la portada se ocultó y se escribe encima. El texto de los rótulos, el cierre y los tiempos también están en `index.html`.

## Licencias

| Qué | Origen | Licencia |
|---|---|---|
| Música | Bach, Preludio n.º 3 en do sostenido mayor, BWV 848. Piano: Kimiko Ishizaka, *Open Well-Tempered Clavier*. https://archive.org/details/bach-well-tempered-clavier-book-1 | Dominio público (Public Domain Mark 1.0; el proyecto original lo publica como CC0). Permite uso comercial y no exige atribución. Recortada a 40 s |
| Sonidos | Creados por código para este anuncio (`efectos.py`) | Propios |
| Cuadros | Los de `mobile/assets/art` | Dominio público |
| Gabarito e Inter | Google Fonts | SIL Open Font License 1.1 |
| GSAP | gsap.com | Licencia estándar de GSAP, sin coste, también en usos comerciales |

La pantalla bloqueada, el teclado, la hora y la batería están recreados. El resto son capturas de la app con una respuesta de IA de prueba.
