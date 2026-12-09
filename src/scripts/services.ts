/**
 * Servicios como pila de commits (ServicesStack.astro).
 * - Pila: ≥768 px, sin reduced-motion y si la tarjeta más alta más las pestañas cabe bajo el
 *   navbar; si no, base (tarjetas en flujo, vistas previas en su estado final). Se decide al
 *   medir. Con reduced-motion no hay pila, así que tampoco suavizado.
 * - Medidas (al iniciar, al cambiar de tamaño la página o una tarjeta y al cargar las fuentes;
 *   nunca en el bucle): alto de cada tarjeta y de su cabecera (paso de las pestañas), inicio del
 *   recorrido, nodos del rail y recorrido de la captura del navegador. Un viewport por servicio:
 *   p = progreso en tarjetas, de −0.5 a n − 0.5; el tramo de la tarjeta k es [k − 0.5, k + 0.5]:
 *   entra en [k − 0.5, k − 0.05], su vista previa corre en [k − 0.55, k + 0.35] y queda una pausa
 *   (~15 %) antes de la siguiente.
 * - Fluidez: el scroll solo fija el objetivo; un único bucle rAF acerca el progreso mostrado con
 *   amortiguación independiente del framerate (k = 0.15 por cuadro a 60 fps) y se detiene al
 *   converger (|objetivo − mostrado| < 0.0005). Todo se deriva del mostrado. Solo escribe
 *   transform (translate3d) y opacity, y `--r` en la vista previa que cambia, sin repetir valores.
 *   will-change solo en la tarjeta del frente y sus vecinas mientras el escenario está fijo.
 *   · tarjeta k: entra desde abajo (smoothstep); las anteriores, con profundidad d, escala
 *     1 − 0.035·d, una pestaña (alto de la cabecera) más arriba por nivel y oscurecidas hasta 0.25.
 *     La pila visible (pestañas + frente) se centra en el escenario. Si una anterior es más alta
 *     que la del frente, sube lo justo para no asomar por debajo.
 *   · rail: centrado con la tarjeta del frente (transform); tinta del hilo hasta el activo,
 *     nodos rellenos (transición CSS), HEAD y el enlace activo.
 * - Capturas: al acercarse la sección se cargan y decodifican (img.decode), para que no aparezcan
 *   de golpe al revelarse.
 * - Enlaces del rail y foco dentro de una tarjeta tapada: llevan a su tramo.
 */
import { clipInk, drawThread, headMarker, nodeCenter } from "./thread";

const root = document.querySelector<HTMLElement>("[data-sv]");
const track = root?.querySelector<HTMLElement>("[data-sv-track]");
const stage = root?.querySelector<HTMLElement>("[data-sv-stage]");
const stack = root?.querySelector<HTMLElement>("[data-sv-stack]");
const rail = root?.querySelector<HTMLElement>("[data-sv-log]");

if (root && track && stage && stack && rail) {
  const cards = [...stack.querySelectorAll<HTMLElement>("[data-sv-card]")];
  const heads = cards.map((c) => c.querySelector<HTMLElement>("[data-sv-head]")!);
  const dims = cards.map((c) => c.querySelector<HTMLElement>(".sv-dim")!);
  const previews = cards.map((c) => c.querySelector<HTMLElement>(".sv-pv")!);
  const frames = [...stack.querySelectorAll<HTMLElement>("[data-sv-frame]")];
  const list = rail.querySelector<HTMLElement>("[data-sv-steps]")!;
  const steps = [...rail.querySelectorAll<HTMLAnchorElement>("[data-sv-step]")];
  const nodes = [...rail.querySelectorAll<HTMLElement>("[data-th-node]")];
  const base = rail.querySelector<SVGSVGElement>("[data-th-base]")!;
  const ink = rail.querySelector<SVGSVGElement>("[data-th-ink]")!;
  const reveal = rail.querySelector<HTMLElement>("[data-th-reveal]")!;
  const revealIn = rail.querySelector<HTMLElement>("[data-th-reveal-in]")!;
  const place = headMarker(rail.querySelector<HTMLElement>("[data-th-head]")!);
  const mode = matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
  const n = cards.length;
  const SCALE = 0.035;
  // Oscurecido máximo de las tarjetas que asoman como pestañas. Con 0,5 el texto de su cabecera
  // (ink-2) bajaba a ~3,5:1; con 0,25 queda ≥4,5:1.
  const DIM = 0.25;
  const EASE = 0.15; // fracción del camino por cuadro a 60 fps
  const EPS = 0.0005;

  let pinned = false;
  // Medidas guardadas.
  let vh = innerHeight;
  let header = 0;
  let navHidden = false;
  let start = 0;
  let tab = 42;
  let heights: number[] = [];
  let hMax = 0;
  let ys: number[] = [];
  let railH = 0;
  // Progreso: objetivo (scroll) y mostrado (suavizado).
  let target = 0;
  let shown = 0;
  let frame = 0;
  let last = 0;
  // Último valor escrito, para no repetir escrituras.
  const lastT: string[] = [];
  const lastO: string[] = [];
  const lastD: string[] = [];
  const lastR: string[] = [];
  const lastW: string[] = [];
  let lastRail = "";
  const filled = nodes.map(() => false);
  let active = -1;

  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const smooth = (v: number) => v * v * (3 - 2 * v);
  const set = (cache: string[], k: number, value: string, write: (v: string) => void) => {
    if (cache[k] !== value) {
      cache[k] = value;
      write(value);
    }
  };

  const setActive = (index: number) => {
    if (index === active) return;
    active = index;
    steps.forEach((step, k) => {
      if (k === index) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
    if (ys.length) place(ys[index]);
  };

  /** Pinta el estado para el progreso p (sin leer layout). */
  const render = (p: number) => {
    const enter = cards.map((_, k) => (k === 0 ? 1 : smooth(clamp((p - (k - 0.5)) / 0.45))));
    // Frente: la última que empezó a entrar; su alto se interpola con la anterior.
    let front = 0;
    for (let k = 1; k < n; k++) if (enter[k] > 0) front = k;
    const frontH = front ? heights[front - 1] + (heights[front] - heights[front - 1]) * enter[front] : heights[0];
    // Tarjetas entradas (0 … n − 1): el frente queda a tab · at del borde de la pila.
    const at = enter.reduce((sum, e, k) => (k ? sum + e : sum), 0);
    const stuck = p >= -0.5 && p <= n - 0.5;
    // Primera pasada: posición de cada tarjeta sin centrar (y sin el tramo de entrada) y escala.
    const ys0: number[] = [];
    const scales: number[] = [];
    let depth = 0;
    let top = tab * at;
    for (let k = n - 1; k >= 0; k--) {
      const s = 1 - SCALE * depth;
      const fit = Math.min(0, frontH - heights[k] * s) * Math.min(1, depth);
      ys0[k] = tab * at + Math.min(-tab * depth, fit);
      scales[k] = s;
      if (enter[k] > 0 && k <= front) top = Math.min(top, ys0[k]);
      depth += enter[k];
    }
    // La pila visible (de la pestaña más alta al pie del frente) se centra en la caja (hMax).
    const bottom = tab * at + frontH;
    const shift = (hMax - bottom - top) / 2;
    depth = 0;
    for (let k = n - 1; k >= 0; k--) {
      const y = shift + ys0[k] + (1 - enter[k]) * vh;
      set(lastT, k, `translate3d(0,${y.toFixed(1)}px,0) scale(${scales[k].toFixed(4)})`, (v) => (cards[k].style.transform = v));
      set(lastO, k, enter[k] > 0 ? "1" : "0", (v) => (cards[k].style.opacity = v));
      set(lastD, k, (DIM * Math.min(1, depth)).toFixed(3), (v) => (dims[k].style.opacity = v));
      set(lastR, k, clamp((p - k + 0.55) / 0.9).toFixed(3), (v) => previews[k].style.setProperty("--r", v));
      set(lastW, k, stuck && Math.abs(k - front) <= 1 ? "transform, opacity" : "", (v) => (cards[k].style.willChange = v));
      depth += enter[k];
    }
    // Rail: su centro sigue al del frente (la caja del rail está centrada con la de la pila).
    const railY = `translate3d(0,${(shift + tab * at + frontH / 2 - hMax / 2).toFixed(1)}px,0)`;
    if (railY !== lastRail) {
      lastRail = railY;
      rail.style.transform = railY;
    }
    if (ys.length) {
      const i = Math.min(n - 2, Math.floor(at));
      clipInk(reveal, revealIn, ys[i] + (ys[i + 1] - ys[i]) * (at - i), railH);
    }
    nodes.forEach((node, k) => {
      const on = at >= k - 0.1;
      if (on !== filled[k]) {
        filled[k] = on;
        node.classList.toggle("th-on", on);
      }
    });
    setActive(Math.round(at));
  };

  const tick = (now: number) => {
    frame = 0;
    const dt = last ? Math.min(64, now - last) : 1000 / 60;
    last = now;
    shown += (target - shown) * (1 - Math.pow(1 - EASE, dt / (1000 / 60)));
    if (Math.abs(target - shown) < EPS) shown = target;
    render(shown);
    if (shown !== target) frame = requestAnimationFrame(tick);
    else last = 0;
  };

  const onScroll = () => {
    target = (scrollY - start) / vh - 0.5;
    if (!frame) frame = requestAnimationFrame(tick);
  };

  // Escucha solo con la sección cerca de la vista; al conectarse, salta al estado actual.
  let visible = !("IntersectionObserver" in window);
  let listening = false;
  let preloaded = false;
  const preload = () => {
    if (preloaded) return;
    preloaded = true;
    for (const img of stack.querySelectorAll("img")) {
      img.loading = "eager";
      img.decode().catch(() => {});
    }
  };
  const sync = () => {
    if (visible) preload();
    const listen = pinned && visible;
    if (listen && !listening) {
      addEventListener("scroll", onScroll, { passive: true });
      listening = true;
      target = shown = (scrollY - start) / vh - 0.5;
      render(shown);
    } else if (!listen && listening) {
      removeEventListener("scroll", onScroll);
      listening = false;
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      for (const k of cards.keys()) set(lastW, k, "", (v) => (cards[k].style.willChange = v));
    }
  };
  if (!visible) {
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin: "100% 0px" },
    ).observe(track);
  }

  const clear = () => {
    for (const k of cards.keys()) {
      cards[k].style.transform = cards[k].style.opacity = cards[k].style.willChange = dims[k].style.opacity = "";
      previews[k].style.removeProperty("--r");
      lastT[k] = lastO[k] = lastD[k] = lastR[k] = lastW[k] = "";
    }
    rail.style.transform = lastRail = "";
    track.style.height = "";
    root.style.removeProperty("--sv-h0");
    root.style.removeProperty("--sv-end");
  };

  const travel = () => {
    for (const frame of frames) {
      const scroll = frame.firstElementChild as HTMLElement;
      frame.style.setProperty("--travel", `${Math.max(0, scroll.offsetHeight - frame.offsetHeight)}px`);
    }
  };

  const measure = () => {
    vh = innerHeight;
    travel();
    let pin = mode.matches;
    if (pin) {
      // Alto de cada tarjeta con el layout de la pila (más estrecha por el rail).
      root.classList.add("sv-pin");
      heights = cards.map((c) => c.offsetHeight);
      hMax = Math.max(...heights);
      tab = heads[0].offsetHeight;
      header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
      pin = hMax + tab * (n - 1) <= vh - header - 32;
    }
    root.classList.toggle("sv-pin", pin);
    if (!pin) clear();
    pinned = pin;
    if (pinned) {
      // Antes del pin, la primera tarjeta sigue al lead; al final, sin aire debajo de la pila.
      root.style.setProperty("--sv-h0", `${heights[0]}px`);
      root.style.setProperty("--sv-end", `${tab * (n - 1) + heights[n - 1]}px`);
      // Recorrido: 1 viewport por servicio. El margen negativo del escenario colapsa con el del
      // recorrido, así que el pin empieza cuando el recorrido llega arriba.
      track.style.height = `${n * vh + stage.offsetHeight}px`;
      start = track.getBoundingClientRect().top + scrollY;
      navHidden = document.documentElement.hasAttribute("data-nav-hidden");
      travel();
      // Rail: los nodos se reparten en ~60 % del alto medio de las tarjetas.
      const avg = heights.reduce((a, b) => a + b, 0) / n;
      list.style.height = `${Math.round(avg * 0.6)}px`;
      // Sin rail visible (768–979 px) no hay nodos que medir.
      railH = rail.offsetHeight;
      ys = [];
      if (railH) {
        const pts = nodes.map((node) => ({ ...nodeCenter(node), b: "servicios", color: "var(--color-accent)" }));
        ys = pts.map((pt) => pt.y);
        drawThread(base, ink, pts, pts[0].x, pts[0].x);
        if (active >= 0) place(ys[active]);
      }
      target = shown = (scrollY - start) / vh - 0.5;
      render(shown);
    } else {
      list.style.height = "";
    }
    sync();
  };

  // Medir fuera del callback del ResizeObserver: medir cambia el alto de la página (recorrido).
  let pending = 0;
  const schedule = () => {
    if (!pending) {
      pending = requestAnimationFrame(() => {
        pending = 0;
        measure();
      });
    }
  };
  // El margen del escenario depende de --nav-offset: al ocultarse el navbar el recorrido baja
  // header / 2 (y sube al volver). Se ajusta sin leer layout (leerlo aquí forzaría el recálculo
  // de estilos de toda la página justo en el cuadro del cambio) y el suavizado absorbe el salto.
  new MutationObserver(() => {
    const hidden = document.documentElement.hasAttribute("data-nav-hidden");
    if (hidden === navHidden) return;
    navHidden = hidden;
    if (!pinned) return;
    start += hidden ? header / 2 : -header / 2;
    if (listening) onScroll();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-nav-hidden"] });
  new ResizeObserver(schedule).observe(document.body);
  for (const card of cards) new ResizeObserver(schedule).observe(card);
  addEventListener("resize", schedule);
  document.fonts?.ready.then(schedule);
  mode.addEventListener("change", schedule);
  measure();

  // Tramo de la tarjeta k: entrada completa y vista previa ya ejecutada (antes de la pausa).
  const goTo = (k: number, behavior: ScrollBehavior) => scrollTo({ top: start + (k + 0.35 + 0.5) * vh + 1, behavior });

  rail.addEventListener("click", (event) => {
    const e = event as MouseEvent;
    const step = (e.target as Element).closest<HTMLAnchorElement>("[data-sv-step]");
    if (!step || !pinned || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    goTo(steps.indexOf(step), "smooth");
  });

  // Teclado: el foco dentro de una tarjeta que no está al frente la trae.
  stack.addEventListener("focusin", (e) => {
    if (!pinned) return;
    const k = cards.indexOf((e.target as Element).closest<HTMLElement>("[data-sv-card]")!);
    if (k >= 0 && k !== active) goTo(k, "instant");
  });
}

export {};
