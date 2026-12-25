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
| `npm run sync` | Copia temas, planes, quiz, preguntas y Biblia desde el servidor. Úsalo si cambias `src/content` en la raíz |
| `npm run test:mobile` (en la raíz) | Pruebas de la lógica de la app |
| `node mobile/scripts/icons.mjs` (en la raíz) | Copia los iconos desde `marca/logos/iconos` |

## Qué es gratis y qué es de pago

- **Al acabar el cuestionario** sale la pantalla de los planes ([oferta.tsx](src/app/oferta.tsx)), una sola vez. Abajo, en pequeño, «Seguir sin IA, solo para leer».
- **Gratis:** pestañas Leer y Tú. La Biblia entera, las historias, dos recorridos, el versículo diario con aviso, los pasajes de hoy, la voz, compartir, y guardar (con cuenta).
- **Premium:** además, Camino y Preguntar. Toda la IA es de pago y lo comprueba el servidor. Las pestañas se ocultan en [\_layout.tsx](src/app/(tabs)/_layout.tsx).
- **Extensión de las respuestas.** En el cuestionario, «Lo justo» y «Con calma» se ven con su plan y su precio, pero solo se pueden elegir con Premium.
- **Al terminar Premium** se explica una vez qué se conserva ([fin.tsx](src/app/fin.tsx)). El camino queda guardado y las conversaciones se pueden releer, pero no seguir.
- El precio se ve antes de crear la cuenta, se avisa desde el principio del cuestionario y se cancela con un toque.

## Diseño

- **Camino.** Lo primero que se ve con Premium. Empieza con tres pasos según el cuestionario; al acabar una etapa se elige la siguiente entre dos o tres propuestas ([route.ts](src/lib/route.ts)). Lo que ya se ha empezado no cambia al cambiar las respuestas. Sin rachas.
- **Paso.** Leer el pasaje como historia y hablarlo ([paso.tsx](src/app/paso.tsx)). Cada uno trae preguntas con respuesta escrita (`src/content/talks.ts` en la raíz), que no gastan preguntas de la IA.
- **Preguntar.** Se abre con el pasaje que toca y admite cualquier otra pregunta. Conversación adaptada al cuestionario del principio (16 preguntas, unos tres minutos, todo se puede saltar). Cada respuesta enseña de qué versículos sale y dónde no hay acuerdo.
- **Leer.** Perfiles de personajes y recorridos, con sus partes, que se añaden al camino como etapa ([profiles.ts](src/lib/profiles.ts)); la Biblia entera y pasajes de hoy. La Biblia como historias a pantalla completa, con voz opcional. El muro del día tiene final.
- **Los cuadros ponen el color.** Son pintura clásica en dominio público (`src/lib/art.ts`). La interfaz es blanca o negra, con un solo rojo (`src/theme/colors.ts`); los errores van en granate para no confundirse con el botón de pagar. Manual en `marca/`.
- **Sin racha ni premios.** Los anillos solo indican qué partes quedan por leer.

## Decisiones

- La IA escribe solo referencias, como `[[PSA 23:1-4]]`. El texto sale de la Biblia incluida en la app.
- La sesión se guarda en el llavero del sistema. Si caduca, se pide volver a entrar y lo leído sigue en el teléfono; solo se borra al cerrar sesión, al borrar la cuenta o al entrar con otra. Las conversaciones no se copian al teléfono.
- Los avisos son locales y llevan el versículo del día ([daily.ts](src/lib/daily.ts)). Si no se lee, al día siguiente vuelve el mismo con su contexto y al tercero con una pregunta; después pasa a otro. No suenan si ya se ha leído y paran tras dos semanas sin abrir la app. Se puede ocultar el versículo en la pantalla bloqueada.
- Leer funciona sin cuenta. Hace falta para guardar y para contratar Premium.
- Las respuestas del cuestionario solo se guardan en la cuenta con permiso explícito; también se pueden usar solo hoy, y entonces se borran al abrir la app otro día.
- La compra es simulada y solo aparece en desarrollo.
- La versión web solo sirve para desarrollar.

## Publicar

`EXPO_PUBLIC_API_URL` debe tener la dirección HTTPS del servidor al compilar. `app.christigo.lectura` es un
identificador provisional: cámbialo en `app.json` antes de la primera subida, porque después no se puede.
