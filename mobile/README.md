# Christigo para móvil

App de iOS y Android hecha con Expo (SDK 58), React Native y Expo Router. Usa el servidor de la carpeta raíz.

## Probarla en tu teléfono

1. Instala **Expo Go** en el teléfono y conéctalo a la misma wifi que el ordenador.
2. En la carpeta raíz, arranca el servidor: `npm run dev`
3. En otra terminal: `cd mobile`, `npm install` (la primera vez) y `npx expo start`
4. Escanea el código QR: en Android desde Expo Go; en iPhone, con la cámara.

Si el teléfono no llega al servidor, permite Node.js en el cortafuegos de Windows para redes privadas.

Para que respondan las conversaciones hace falta `OPENROUTER_API_KEY` en el `.env.local` de la raíz. Sin
clave se puede usar el simulador que explica el README de la raíz.

## Comandos

| Comando | Qué hace |
|---|---|
| `npx expo start` | Arranca la app en desarrollo |
| `npm run typecheck` y `npm run lint` | Comprobaciones |
| `npm run sync` | Copia el viaje, temas, planes, quiz, preguntas y Biblia desde el servidor. Úsalo si cambias `src/content` en la raíz |
| `npm run test:mobile` (en la raíz) | Pruebas de la lógica de la app |
| `node mobile/scripts/icons.mjs` (en la raíz) | Copia los iconos desde `marca/logos/iconos` |

## Qué es gratis y qué es de pago

- **Al acabar el cuestionario** sale la pantalla de los planes ([oferta.tsx](src/app/oferta.tsx)), una sola vez. Abajo, en pequeño, «Seguir sin IA, solo para leer».
- **Gratis:** la sesión del día con su lectura, el viaje entero, la Biblia, el versículo diario con aviso, compartir, y guardar (con cuenta).
- **Premium:** escuchar cualquier texto, la explicación escrita de cada día, hablar con la IA, que recuerde lo que se le cuenta, las lecturas a medida y que el cuestionario decida por dónde se empieza. Toda la IA es de pago y lo comprueba el servidor.
- **Invitaciones.** Sin Premium, la sesión enseña una sola invitación, con precio y con «Seguir leyendo» igual de visible. Nada de cuentas atrás, culpa ni precios escondidos.
- **Extensión de las respuestas.** En el cuestionario, «Lo justo» y «Con calma» se ven con su plan y su precio, pero solo se pueden elegir con Premium.
- **Al terminar Premium** se explica una vez qué se conserva ([fin.tsx](src/app/fin.tsx)). Lo leído queda guardado y las conversaciones se pueden releer, pero no seguir.
- El precio se ve antes de crear la cuenta, se avisa desde el principio del cuestionario y se cancela con un toque.

## Diseño

Pensado para mayores de 40 años. Reglas que cumplen todas las pantallas:

- Un solo botón rojo, abajo y con un verbo. Los iconos llevan siempre su palabra.
- Nada avanza solo, salvo las páginas mientras se escuchan, ni depende de deslizar, mantener pulsado o acertar en una zona invisible.
- Letra de 17, 19 y 22, con tamaño Normal, Grande y Muy grande dentro de la app ([size-picker.tsx](src/components/size-picker.tsx)), que se suma al del teléfono.
- El texto va sobre fondo liso, nunca encima del cuadro.
- Lo que se toca o se rellena lleva borde visible (`edge`, en `src/theme/colors.ts`), no solo un gris claro.

Cinco pestañas para todo el mundo: Hoy, Viaje, Preguntar (la principal, en el centro), Biblia y Tú.

- **Hoy.** El cuadro de la etapa, qué trozo se pinta hoy y un botón: «Empezar». Abre la sesión ([sesion.tsx](src/app/sesion.tsx)): versículo, para situarte, lectura, qué significa, hablarlo y para llevarte. Las tarjetas las decide [cards.ts](src/lib/cards.ts) y se retoma donde se dejó.
- **Viaje.** Cuánto se lleva, «Seguir» y las siete partes como una tira de paisajes ([landscape.tsx](src/components/landscape.tsx)). Quien camina está en la parte que toca, la única abierta; las demás se abren al tocarlas y enseñan sus etapas en Hecho, Ahora, Empezado o Pendiente ([route.ts](src/lib/route.ts)). El paisaje de cada parte se elige en `PART_LAND`, en `src/lib/art.ts`. Cualquier etapa se puede empezar cuando se quiera. Sin rachas ni premios. Son 90 días: tres según el cuestionario y 87 iguales para todos, escritos en `src/content/journey.ts` (en la raíz), cada uno con su situación, su explicación y su pregunta. Las claves, como `jonas/1`, no se cambian: con ellas se guarda lo leído.
- **Preguntar.** Escribir una pregunta, pedir lecturas a medida y volver a las conversaciones anteriores. Cada respuesta enseña de qué versículos sale y dónde no hay acuerdo. Las preguntas propuestas llevan respuesta escrita (`src/content/talks.ts` en la raíz) y no gastan IA.
- **Biblia.** El buscador, «Seguir en…» y los 66 libros en una columna, numerados y por grupos, con una línea de qué cuenta cada uno (`src/content/library.ts` en la raíz). Los capítulos se leen página a página.

**Cada etapa es un cuadro que se pinta.** Empieza a lápiz y cada día leído pinta un trozo; lo más importante queda para el final. Qué cuadro lleva cada etapa, cómo se llaman sus trozos y dónde están se decide en `src/data/paintings.json`. Tras cambiarlo hay que preparar otra vez las imágenes con `python scripts/paint.py`, que deja en `assets/paint/` el dibujo y los trozos ya recortados. Se ven en [painting.tsx](src/components/painting.tsx), y todos juntos en [cuadros.tsx](src/app/cuadros.tsx). Las 29 etapas suman menos de 8 MB, y una prueba lo comprueba.

**Los cuadros ponen el color.** Son pintura clásica en dominio público (`src/lib/art.ts`), con el encuadre de cada día en `src/lib/shots.ts`. La interfaz es blanca o negra, con un solo rojo (`src/theme/colors.ts`); los errores van en granate para no confundirse con el botón principal. Manual en `marca/`.

## Decisiones

- La IA escribe solo referencias, como `[[PSA 23:1-4]]`. El texto sale de la Biblia incluida en la app.
- La sesión se guarda en el llavero del sistema. Si caduca, se pide volver a entrar y lo leído sigue en el teléfono; solo se borra al cerrar sesión, al borrar la cuenta o al entrar con otra. Las conversaciones no se copian al teléfono.
- Los avisos son locales y llevan el versículo del día ([daily.ts](src/lib/daily.ts)). Si no se lee, al día siguiente vuelve el mismo con su contexto y al tercero con una pregunta; después pasa a otro. No suenan si ya se ha leído y paran tras dos semanas sin abrir la app. Se puede ocultar el versículo en la pantalla bloqueada.
- **Escuchar** es el mismo botón en todas las pantallas ([listen.tsx](src/components/listen.tsx)), con candado sin Premium. Usa la mejor voz en español que tenga el teléfono ([voices.ts](src/lib/voices.ts)); está previsto cambiarla por grabaciones que se descarguen del servidor.
- **Lo que la IA recuerda** ([recuerdos.tsx](src/app/recuerdos.tsx)) está apagado al principio, se avisa cada vez que anota algo y se corrige o borra frase a frase.
- **Las lecturas a medida** ([preparar.tsx](src/app/preparar.tsx)) no cuentan en los 90 días. Si alguien habla de peligro, salen los teléfonos de ayuda en lugar de lecturas.
- Leer funciona sin cuenta. Hace falta para guardar y para contratar Premium.
- Las respuestas del cuestionario solo se guardan en la cuenta con permiso explícito; también se pueden usar solo hoy, y entonces se borran al abrir la app otro día.
- La compra es simulada y solo aparece en desarrollo.
- La versión web solo sirve para desarrollar.

## Publicar

`EXPO_PUBLIC_API_URL` debe tener la dirección HTTPS del servidor al compilar. `app.christigo.lectura` es un
identificador provisional: cámbialo en `app.json` antes de la primera subida, porque después no se puede.
