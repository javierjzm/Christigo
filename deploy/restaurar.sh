#!/usr/bin/env bash
# Vuelve a una copia: ./restaurar.sh copias/christigo-2027-01-31-030000.dump
# Lo que haya ahora se guarda antes en otra copia.
set -euo pipefail
cd "$(dirname "$0")"

copia="${1:-}"
if [ ! -f "$copia" ]; then
  echo "Di qué copia quieres. Hay estas:"
  ls -1 copias/*.dump 2>/dev/null || echo "  ninguna"
  exit 1
fi
if [ "${2:-}" != --si ]; then
  read -rp "Se sustituye todo lo que hay ahora por $copia. Escribe SI para seguir: " respuesta
  [ "$respuesta" = SI ] || { echo "No se ha tocado nada."; exit 1; }
fi

docker compose exec -T db pg_restore --list < "$copia" > /dev/null
docker compose exec -T copias sh /copia.sh ahora
docker compose stop app
# En una sola transacción: si algo falla, la base se queda como estaba.
resultado=0
docker compose exec -T db pg_restore --username=christigo --dbname=christigo --clean --if-exists --no-owner --single-transaction < "$copia" || resultado=$?
docker compose up -d --wait app
[ "$resultado" = 0 ] && echo "Restaurada $copia" || { echo "No se ha podido restaurar. La base sigue como estaba." >&2; exit 1; }
