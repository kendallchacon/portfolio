/**
 * Anclas de la misma página (navbar, menú móvil, paleta, CTAs, "Volver" de un caso).
 * El scroll y el hash los hace el navegador (`<a href="#x">`: sin recarga, suave salvo
 * reduced-motion; el desfase bajo la navbar lo da `scroll-padding-top` en global.css).
 * Aquí solo se mueve el foco al encabezado de destino, con `preventScroll`, para que lectores
 * de pantalla y teclado sigan desde ahí. No hay listeners de scroll ni observers.
 */

const trim = (path: string) => path.replace(/\/$/, "");

/** Elemento al que apunta un hash (`#id`), o null. */
export function anchorTarget(hash: string): HTMLElement | null {
  if (hash.length < 2) return null;
  let id = hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    // Hash mal formado: se usa tal cual.
  }
  return document.getElementById(id);
}

/**
 * Encabezado de destino de un ancla, listo para recibir foco por código: el de una sección (su
 * `aria-labelledby`), el primer h1–h4 de una entrada, o el propio elemento.
 */
export function anchorHeading(target: HTMLElement): HTMLElement {
  let el = target;
  if (!/^H[1-6]$/.test(target.tagName)) {
    const labelled = target.getAttribute("aria-labelledby");
    el =
      (labelled ? document.getElementById(labelled.split(" ")[0]) : null) ??
      target.querySelector<HTMLElement>("h1, h2, h3, h4") ??
      target;
  }
  if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
  return el;
}

/** Foco al encabezado de destino sin mover el scroll. `main` (skip link) lo resuelve el navegador. */
export function focusAnchor(target: HTMLElement): void {
  if (target.tagName === "MAIN") return;
  anchorHeading(target).focus({ preventScroll: true });
}

/** Resuelve el hash de un enlace que apunta a la misma página; null si navega a otra. */
function samePageTarget(link: HTMLAnchorElement): HTMLElement | null {
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || trim(url.pathname) !== trim(location.pathname)) return null;
  return anchorTarget(url.hash);
}

if (!(window as unknown as { __anchors?: boolean }).__anchors) {
  (window as unknown as { __anchors?: boolean }).__anchors = true;

  // El navegador mueve el foco al visor al seguir un fragmento (después del clic): se vuelve a
  // poner en el encabezado en la siguiente tarea. Cubre clic y teclado (Enter) en cualquier enlace.
  document.addEventListener("click", (e) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    const target = samePageTarget(link);
    if (target) setTimeout(() => focusAnchor(target), 0);
  });

  // Atrás/adelante entre anclas.
  addEventListener("hashchange", () => {
    const target = anchorTarget(location.hash);
    if (target) focusAnchor(target);
  });

  // Llegada con hash (menú de otra página, "Volver" de un caso, enlace compartido). El navegador
  // salta al ancla con el layout de ese momento, y la pila de Servicios, las fuentes y las
  // imágenes lo cambian después: se re-alinea (instantáneo) mientras la persona no haya
  // interactuado, y se mueve el foco al encabezado sin tocar el scroll.
  const landed = anchorTarget(location.hash);
  // Recargar o volver con el historial restaura el scroll del navegador: no se pisa.
  const fresh = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "navigate";
  if (landed && fresh) {
    let touched = false;
    for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
      addEventListener(type, () => (touched = true), { once: true, passive: true });
    }
    const settle = () => {
      if (touched || !landed.isConnected) return;
      landed.scrollIntoView({ behavior: "instant", block: "start" });
      focusAnchor(landed);
    };
    setTimeout(settle, 0);
    addEventListener("load", () => {
      settle();
      setTimeout(settle, 400);
    });
    document.fonts?.ready.then(settle);
  }
}
