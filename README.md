# Juegos para el PTE Academic y el Cambridge C1 Advanced

Dos juegos de estudio en español: niveles cortos, vidas, racha, entrenador con nota estimada, repaso de fallos y simulacros con reloj. Los ejercicios son originales, no oficiales, y la nota es orientativa.

- `pte/`: Camino al PTE. `contenido.js` tiene las tareas, los ejercicios y los dibujos; `tema.css`, los colores.
- `c1/`: Camino al C1, con la misma estructura.
- `comun/`: el motor y los estilos que comparten.
- `pruebas/`: recorridos automáticos con Playwright.

## Uso

```sh
./armar.sh
```

Genera `motor.js` y `estilo.css` en cada juego (no se guardan en el repositorio). Hazlo tras clonar y tras cada cambio en `comun/` o `tema.css`. Después abre `pte/index.html` o `c1/index.html` en el navegador.

La corrección y los ejercicios nuevos con Claude, el botón de micrófono y el guardado en la nube solo funcionan como artefacto de Claude. Fuera de ahí, el avance se guarda en el navegador y el audio usa la voz del navegador.

## Pruebas

Con Playwright instalado:

```sh
node pruebas/recorrido.js
node pruebas/simulado.js
```
