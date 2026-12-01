/**
 * Spotlight de celdas (CursorGrid.astro). Mueve la máscara radial de la capa con el cursor
 * (--cx/--cy, con suavizado) y desplaza la trama con el scroll (--sy) para que las celdas
 * acompañen al contenido.
 * - Solo con ratón (puntero fino) y sin reduced-motion; si cambia la preferencia, se apaga.
 * - Un rAF solo mientras el suavizado no converge o el scroll cambió; apagada no escribe estilos.
 * - Pausa durante el scroll: mover la trama (mask-position) repinta toda la capa, así que mientras
 *   hay scroll activo no se escribe nada (solo sigue al puntero); 120 ms después del último
 *   scroll se alinea la trama una vez.
 * - Apagada sobre la portada (#inicio): su posición se cachea con un ResizeObserver, así que el
 *   scroll no lee layout. La paleta y el visor la apagan por CSS (html:has(dialog[open])).
 * - Una capa por documento: con View Transitions (cross-document) cada página carga la suya, y
 *   `data-ready` evita enlazarla dos veces si el script se evalúa de nuevo.
 */

const EASE = 0.16; // fracción del camino que recorre el foco por cuadro
const EPSILON = 0.4; // px: por debajo, el foco llegó al cursor

const layer = document.querySelector<HTMLElement>("[data-cursor-grid]");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

if (layer && !layer.dataset.ready && matchMedia("(pointer: fine)").matches) {
  layer.dataset.ready = "";
  const style = layer.style;

  // Portada: franja vertical (en coordenadas del documento) donde la capa se apaga.
  const hero = document.getElementById("inicio");
  let heroTop = 0;
  let heroBottom = 0;
  if (hero) {
    new ResizeObserver(() => {
      heroTop = hero.offsetTop;
      heroBottom = heroTop + hero.offsetHeight;
    }).observe(hero);
  }

  let tx = -500; // cursor (viewport)
  let ty = -500;
  let x = -500; // foco suavizado
  let y = -500;
  let shown = ""; // último --cx/--cy escrito
  let sy = NaN; // último scroll escrito
  let inside = false; // el cursor está en la ventana
  let on = false;
  let raf = 0;
  let scrolling = false;
  let idle = 0;

  const frame = () => {
    raf = 0;
    if (!on) return;
    x += (tx - x) * EASE;
    y += (ty - y) * EASE;
    const pos = `${x.toFixed(1)} ${y.toFixed(1)}`;
    if (pos !== shown) {
      shown = pos;
      style.setProperty("--cx", `${x.toFixed(1)}px`);
      style.setProperty("--cy", `${y.toFixed(1)}px`);
    }
    if (!scrolling && scrollY !== sy) {
      sy = scrollY;
      style.setProperty("--sy", `${-sy}px`);
    }
    if (Math.abs(tx - x) + Math.abs(ty - y) > EPSILON) raf = requestAnimationFrame(frame);
  };

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  /** Enciende o apaga según dónde está el cursor; si queda encendida, agenda un cuadro. */
  const sync = () => {
    const docY = ty + scrollY;
    const value = inside && !reduced.matches && !(docY >= heroTop && docY < heroBottom);
    if (value !== on) {
      on = value;
      layer.classList.toggle("on", value);
      // Al encenderse, el foco aparece en el cursor (no barre la pantalla desde donde se apagó).
      if (value) {
        x = tx;
        y = ty;
      }
    }
    if (on) kick();
  };

  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      inside = true;
      sync();
    },
    { passive: true },
  );

  // El cursor sale de la ventana.
  document.addEventListener("pointerout", (e) => {
    if (e.relatedTarget) return;
    inside = false;
    sync();
  });

  addEventListener(
    "scroll",
    () => {
      scrolling = true;
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        scrolling = false;
        sync();
      }, 120);
      sync();
    },
    { passive: true },
  );
  reduced.addEventListener("change", sync);
}
