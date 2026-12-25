#!/bin/sh
# Copia la base de datos una vez al día y borra las de más de 14 días. Con "ahora", hace una y termina.
set -eu
umask 077

copiar() {
  archivo="/copias/christigo-$(date +%Y-%m-%d-%H%M%S).dump"
  # Se escribe con otro nombre: una copia a medias no debe parecer buena.
  if pg_dump --format=custom --file="$archivo.parte" && mv "$archivo.parte" "$archivo"; then
    echo "Copia hecha: $archivo"
    find /copias -name '*.dump' -mtime +14 -delete
  else
    rm -f "$archivo.parte"
    echo "La copia ha fallado" >&2
    return 1
  fi
}

if [ "${1:-}" = ahora ]; then copiar; exit; fi
while true; do
  if copiar; then sleep 86400; else sleep 600; fi
done
