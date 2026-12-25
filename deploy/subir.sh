#!/usr/bin/env bash
# Pone en marcha el servidor y lo actualiza. Se ejecuta en el servidor cada vez que hay cambios.
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f .env ]; then
  (umask 077; sed -e "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$(openssl rand -hex 32)/" \
    -e "s/^BETTER_AUTH_SECRET=.*/BETTER_AUTH_SECRET=$(openssl rand -hex 32)/" ejemplo.env > .env)
  echo "He creado deploy/.env con las contraseñas internas. Rellena lo demás con: nano .env"
  echo "Después, vuelve a ejecutar ./subir.sh"
  exit
fi

falta() { ! grep -qE "^$1=['\"]?[^'\" ]" .env; }
for v in DOMAIN POSTGRES_PASSWORD BETTER_AUTH_SECRET; do
  if falta "$v"; then echo "Falta $v en deploy/.env" >&2; exit 1; fi
done
falta OPENROUTER_API_KEY && echo "Aviso: sin OPENROUTER_API_KEY no hay IA."
falta SMTP_URL && echo "Aviso: sin SMTP_URL nadie puede recuperar su contraseña."
falta LEGAL_NAME && echo "Aviso: sin LEGAL_NAME la página de privacidad no dice quién es el responsable. Hace falta antes de vender."
for v in APPLE_KEY_ID APPLE_ISSUER_ID APPLE_PRIVATE_KEY APPLE_APP_ID; do
  if falta "$v"; then echo "Aviso: sin $v no se puede comprar en la app."; break; fi
done

git pull --ff-only
docker compose build --pull app
# Antes de actualizar, una copia: la versión nueva puede cambiar la base de datos.
if [ -n "$(docker compose ps -q --status running copias)" ]; then docker compose exec -T copias sh /copia.sh ahora; fi
docker compose up -d --wait --wait-timeout 300 --remove-orphans
docker image prune -f > /dev/null
echo
echo "En marcha: https://$(grep '^DOMAIN=' .env | cut -d= -f2 | tr -d "'\"")"
