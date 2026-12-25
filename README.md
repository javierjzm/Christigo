# Christigo

Tu Biblia como amigo.

App de lectura bíblica diaria: un pasaje breve, su contexto y una pregunta para pensar. La app móvil está en
[`mobile/`](mobile/README.md) (Expo). Esta carpeta contiene su servidor y la versión web (Next.js).

## Arrancar

Necesita Node 22 o posterior.

```bash
npm install
npm run dev
```

Abre http://localhost:3000. No hace falta configurar nada: la base de datos se crea en `.data/`.
Para empezar de cero, para la app y borra esa carpeta.

## Qué incluye

- Cuentas con correo y contraseña, y recuperación de contraseña
- Lectura diaria según los temas elegidos, con notas de Christigo o, con Premium, escritas con IA
- Racha con dos pausas automáticas por semana, y logros
- Cinco planes de siete días
- Biblia Reina-Valera 1909 completa, con la ortografía actualizada (`scripts/ortografia.mjs`)
- Con Premium y permiso aparte: la IA recuerda hasta ocho frases y prepara lecturas a medida
- Suscripción mensual o anual que se cancela con un clic
- Recordatorio diario mediante avisos del navegador
- Descarga de datos y borrado de cuenta

## Servicios opcionales

Copia `.env.example` como `.env.local` y reinicia la app.

| Servicio | Sin configurar | Configurado |
|---|---|---|
| OpenRouter | Notas escritas a mano, sin conversaciones | Conversaciones y notas con IA, con Premium y si la persona lo permite |
| Stripe | Pago simulado, sin tarjeta | Pago con Stripe Checkout |
| App Store | Pago simulado en la app móvil | Compra dentro de la app de iPhone |
| SMTP | El enlace de contraseña sale en la terminal | Se envía por correo |
| Postgres | PGlite, en `.data/db` | El servidor de `DATABASE_URL` |

Con una clave de prueba de Stripe puedes pagar con la tarjeta `4242 4242 4242 4242`. Para recibir
renovaciones y cancelaciones, apunta un webhook a `/api/stripe/webhook` con los eventos
`customer.subscription.created`, `customer.subscription.updated` y `customer.subscription.deleted`.

## Cobrar en iPhone

La app compra con StoreKit (`expo-iap`) y manda al servidor la compra firmada por Apple. El servidor comprueba la
firma, pregunta a Apple el estado real y activa Premium (`src/lib/apple.ts`). No hace falta crear cuenta para comprar.

En [App Store Connect](https://appstoreconnect.apple.com):

1. Firma el contrato de apps de pago y rellena los datos bancarios y fiscales. Sin eso, los productos no aparecen.
2. Crea la app con el identificador `app.christigo.lectura`.
3. Crea un grupo de suscripciones con dos productos: `app.christigo.premium.anual` (un año, 59,99 €, nivel 1) y
   `app.christigo.premium.mensual` (un mes, 9,99 €, nivel 2). Con ese orden, pasar al anual es inmediato y Apple
   devuelve lo que quede del mes. No actives «Compartir en familia».
4. En «Usuarios y acceso», «Integraciones», «Compra dentro de la app», crea una clave y rellena las cuatro variables
   `APPLE_` de `.env.example`.
5. En la app, «Avisos del servidor de App Store», versión 2: `https://TU-DOMINIO/api/apple/notifications`, para
   producción y para pruebas. Apple exige HTTPS.

Expo Go no puede comprar: hace falta una compilación propia. Con una cuenta de pruebas (Sandbox) no se cobra nada y un
mes dura cinco minutos.

## Probar la IA sin gastar

```bash
node scripts/fake-openrouter.mjs
OPENROUTER_BASE_URL=http://localhost:4010 OPENROUTER_API_KEY=prueba npm run dev
```

## Tests

```bash
npm test            # reglas, contenido y base de datos
TEST_DATABASE_URL=postgres://... npm test   # lo mismo con un Postgres de verdad
npm run build
npm run test:e2e    # recorrido completo en Microsoft Edge
```

Con Chrome: `PW_CHANNEL=chrome npm run test:e2e`.

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/app` | Páginas, rutas y acciones de servidor (`actions.ts`) |
| `src/components` | Componentes de interfaz |
| `src/content` | El viaje de 90 días, temas, planes, preguntas y libros |
| `src/lib` | Reglas: racha, lecturas, suscripción, recordatorios, IA |
| `src/db` | Esquema y conexión |
| `drizzle` | Migraciones, que se aplican al arrancar |
| `data` | Texto bíblico, generado con `scripts/build-bible.mjs` |

## Decisiones

- **El texto bíblico nunca lo escribe la IA.** La IA solo da referencias, como `[[PSA 23:1-4]]`, y el texto sale de `data/rv1909.json`.
- **Toda la IA es de Premium.** Lo comprueba el servidor. El modelo está en `src/lib/ai-plans.ts` y las preguntas al día, en `src/content/plans.ts`. Solo se usan proveedores sin retención de datos.
- **La IA elige, el servidor comprueba.** En las lecturas a medida (`src/lib/prepare.ts`) se descartan los pasajes que no existen, los largos y una lista de capítulos duros. Lo que la persona cuenta no se guarda.
- **Lo delicado no se recuerda.** `src/lib/safety.ts` descarta crisis, violencia, salud, vida sexual y nombres propios, además de lo que ya se le pide al modelo.
- **El gasto de IA se anota por día** en `ai_spend`: peticiones, tokens y coste, sin texto.
- **Los temas pueden revelar creencias religiosas**, un dato de categoría especial en el RGPD (art. 9). La selección solo se guarda con permiso explícito.
- **La racha no castiga.** Las pausas son gratuitas, no se venden, y el total de lecturas nunca baja.
- **Sin patrones oscuros.** No hay urgencia falsa, testimonios inventados ni pasos para retener a quien cancela.

## Despliegue

Todo va en un solo servidor con Docker (`deploy/`): la app, Postgres, Caddy, que pone el HTTPS solo, y una copia diaria
de la base de datos. Está pensado para un servidor de Hetzner con Ubuntu 24.04 y 4 GB de memoria.

La app tiene que ir en una sola instancia: los recordatorios se revisan cada minuto dentro del propio proceso.

1. **Servidor.** Créalo en Alemania o Finlandia, con tu clave SSH y las copias de Hetzner activadas. En su cortafuegos
   abre solo 22, 80 y 443 (TCP) y 443 (UDP).
2. **Dominio.** Dos registros `A`, para `@` y para `www`, con la dirección IPv4 del servidor. Si usas IPv6, otros dos `AAAA`.
   Hazlo antes de seguir: Caddy lo necesita para el certificado.
3. **Instalar**, una sola vez, entrando con `ssh root@DIRECCION`:

   ```bash
   curl -fsSL https://raw.githubusercontent.com/javierjzm/Christigo/main/deploy/preparar.sh | bash
   cd /opt/christigo/deploy
   ./subir.sh      # crea .env con las contraseñas internas
   nano .env       # dominio, claves y datos del responsable
   ./subir.sh      # compila y arranca
   ```

4. **Actualizar** cuando haya cambios en GitHub: `./subir.sh`. Hace antes una copia de la base de datos.

| Para | En `/opt/christigo/deploy` |
|---|---|
| Ver si está todo bien | `docker compose ps` |
| Ver los errores | `docker compose logs --tail 100 app` |
| Hacer una copia ahora | `docker compose exec copias sh /copia.sh ahora` |
| Volver a una copia | `./restaurar.sh copias/ARCHIVO.dump` |

Las copias quedan 14 días en `deploy/copias`, en el mismo servidor. Si se pierde el servidor, se pierden: por eso hacen
falta también las de Hetzner. Guarda aparte `deploy/.env`: sin `BETTER_AUTH_SECRET`, todo el mundo tendría que volver a entrar.

Hetzner cierra los puertos de correo 25 y 465. `SMTP_URL` tiene que usar el 587 de un servicio de envío.

### La web

El producto es la app móvil. En la web solo se ven la portada, la ayuda, la privacidad y las páginas de los enlaces que se
mandan por correo (`src/lib/site.ts`). La web antigua, con cuentas, lecturas y Stripe, sigue en el código y se abre con `WEB_APP=1`.

## Créditos

Reina-Valera 1909, dominio público, de [eBible.org](https://ebible.org/details.php?id=spaRV1909).
Tipografía: Gabarito, de Naipe Foundry. Los cuadros de la app móvil son de dominio público; autoría en `mobile/src/lib/art.ts`.
