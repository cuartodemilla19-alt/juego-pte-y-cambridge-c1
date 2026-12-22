#!/usr/bin/env bash
# Genera motor.js y estilo.css de cada juego a partir de comun/
set -euo pipefail
cd "$(dirname "$0")"
for d in pte c1; do
  cat comun/a.part.js comun/usuarios.part.js comun/b.part.js > "$d/motor.js"
  cat comun/base.css comun/extra.css "$d/tema.css" > "$d/estilo.css"
done
