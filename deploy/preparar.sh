#!/usr/bin/env bash
# Una sola vez, en un servidor nuevo con Ubuntu: instala Docker, activa las actualizaciones de seguridad y baja el código.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
destino=/opt/christigo

apt-get update -q
apt-get install -yq ca-certificates curl git openssl unattended-upgrades
printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' > /etc/apt/apt.conf.d/20auto-upgrades
command -v docker > /dev/null || curl -fsSL https://get.docker.com | sh
[ -d "$destino/.git" ] || git clone https://github.com/javierjzm/Christigo.git "$destino"
echo
echo "Listo. Ahora: cd $destino/deploy && ./subir.sh"
