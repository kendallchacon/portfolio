/**
 * Criterio (Criterio.astro): el git log de los criterios con el hilo compartido (thread.ts) y el
 * visor fijo a la izquierda, con el comportamiento de Experiencia: visor y lista empiezan en el
 * mismo borde superior, y el primer criterio está activo desde el inicio (`startActive`); el activo
 * cambia cuando el siguiente cruza la línea de lectura. En el escenario (≥980 px y sin
 * reduced-motion) el visor muestra el archivo del criterio activo; tras el último, el último. Los
 * inactivos llevan `inert` y `aria-hidden`. Fuera del escenario el visor no se muestra (CSS).
 * Final de la lista: padding inferior medido al cambiar de tamaño (nunca en el scroll; con el
 * navbar visible, el caso más alto) para que el visor no se suba con el último criterio.
 */
import { createThreadLog, nodeCenter } from "./thread";

// Línea de lectura al 50 % (Experiencia usa el 55 %): así el visor se ve completo mientras el primer criterio está activo.
const READ = 0.5;

const root = document.querySelector<HTMLElement>("[data-criterio]");
const log = root?.querySelector<HTMLElement>("[data-cr-log]");
const aside = root?.querySelector<HTMLElement>(".cr-aside");

if (root && log && aside) {
  const views = [...root.querySelectorAll<HTMLElement>("[data-cr-view]")];
  const nodes = [...log.querySelectorAll<HTMLElement>("[data-th-node]")];
  const media = matchMedia("(min-width: 980px) and (prefers-reduced-motion: no-preference)");
  const GAP = 28; // separación del visor bajo el navbar (top del sticky)
  let shown = 0;

  const show = (index: number) => {
    if (index < 0 || index === shown) return;
    const prev = views[shown];
    prev.classList.remove("cr-on");
    prev.inert = true;
    prev.setAttribute("aria-hidden", "true");
    shown = index;
    const next = views[index];
    next.classList.add("cr-on");
    next.inert = false;
    next.removeAttribute("aria-hidden");
  };

  createThreadLog({ log, map: root.querySelector("[data-th-map]"), media, read: READ, startActive: true, onActive: show });

  // Final de la lista: con el último nodo en la línea, la cuadrícula aún contiene al visor fijo
  // entero (si no, el visor se sube). El log recibe el padding inferior justo que falta.
  let pad = 0;
  const fit = () => {
    let need = 0;
    if (media.matches) {
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
      const last = nodeCenter(nodes[nodes.length - 1]).y;
      const below = log.offsetHeight - pad - last;
      need = Math.max(0, Math.ceil(header + GAP + aside.offsetHeight - innerHeight * READ - below));
    }
    if (need === pad) return;
    pad = need;
    log.style.paddingBottom = need ? `${need}px` : "";
  };
  new ResizeObserver(fit).observe(aside);
  addEventListener("resize", fit);
  document.fonts?.ready.then(fit);
  media.addEventListener("change", fit);
  fit();
}

export {};
