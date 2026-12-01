/**
 * Hilo de commits compartido (lenguaje del git log): Experiencia (experience.ts), Criterio
 * (criterio.ts) y el rail de Servicios (services.ts). Marcado y estilos en ThreadGraph.astro y
 * ThreadMap.astro (clases y atributos `th-*`).
 * - drawThread: SVG con un tramo por par de nodos, del color de su rama; donde la rama cambia, la
 *   vieja sale en curva a un carril lateral y la nueva vuelve en curva (fork y merge), con el
 *   tronco tenue entre ambas.
 * - clipInk: recorta la capa de tinta hasta `p` px con dos transform opuestos.
 * - headMarker: el marcador HEAD sigue a un nodo (translateY; la transición entra tras colocarlo).
 * - splitHash: el hash, partido en caracteres, se teclea con opacidad (`.th-type` → `.th-typed`).
 * - scrollLoop: un listener de scroll pasivo con rAF, conectado solo con la sección cerca de la vista.
 * - createThreadLog: el log por línea de lectura (Experiencia y Criterio): el hilo se dibuja hasta
 *   la línea (55 % del viewport), cada nodo se rellena al cruzarla, el ítem activo brilla y los
 *   demás se atenúan, HEAD lo sigue y su hash se escribe; la barra muestra `HEAD → <hash>` y un
 *   punto por ítem para saltar. Fuera del escenario: estado final.
 * Nada lee layout durante el scroll: las medidas se toman al iniciar, al cambiar de tamaño y al
 * cargar las fuentes.
 */

/** Línea de lectura: fracción del viewport. */
export const READ = 0.55;

export type ThreadPoint = { x: number; y: number; b: string; color: string };

/** Centro de un nodo relativo al contenedor del hilo (offsets: no cambian con transform ni scroll). */
export const nodeCenter = (node: HTMLElement) => {
  const parent = node.offsetParent as HTMLElement;
  return {
    x: parent.offsetLeft + node.offsetLeft + node.offsetWidth / 2,
    y: parent.offsetTop + node.offsetTop + node.offsetHeight / 2,
  };
};

/** Color de rama de un ítem: su `--bc` en línea (p. ej. `var(--color-branch-proyectos)`). */
export const branchColor = (el: HTMLElement) => el.style.getPropertyValue("--bc").trim() || "var(--color-ink-3)";

// Tramo con cambio de rama: sale R px recto, curva de C px al carril lateral, y al revés.
const R = 14;
const C = 16;

/** Dibuja el hilo: base tenue completa y tinta con los colores de rama. `x` es el eje del hilo. */
export function drawThread(base: SVGSVGElement, ink: SVGSVGElement, seq: ThreadPoint[], x: number, lane: number) {
  let baseD = "";
  let inkPaths = "";
  for (let k = 0; k < seq.length - 1; k++) {
    const a = seq[k];
    const b = seq[k + 1];
    if (a.b === b.b || !b.b || b.y - a.y < 2 * (R + C) + 16) {
      const d = `M${x},${a.y}V${b.y}`;
      baseD += d;
      inkPaths += `<path d="${d}" style="stroke:${a.color}"/>`;
      continue;
    }
    const ym = (a.y + b.y) / 2;
    const a1 = a.y + R;
    const b1 = b.y - R;
    const out = `M${x},${a.y}V${a1}C${x},${a1 + C / 2} ${lane},${a1 + C / 2} ${lane},${a1 + C}V${ym}`;
    const back = `M${lane},${ym}V${b1 - C}C${lane},${b1 - C / 2} ${x},${b1 - C / 2} ${x},${b1}V${b.y}`;
    const trunk = `M${x},${a1}V${b1}`;
    baseD += out + back + trunk;
    inkPaths += `<path class="th-trunk" d="${trunk}"/><path d="${out}" style="stroke:${a.color}"/><path d="${back}" style="stroke:${b.color}"/>`;
  }
  base.innerHTML = `<path d="${baseD}"/>`;
  ink.innerHTML = inkPaths;
}

/** Recorta la tinta hasta `p` px de `height`; `null` la deja completa. */
export function clipInk(reveal: HTMLElement, revealIn: HTMLElement, p: number | null, height = 0) {
  if (p === null) {
    reveal.style.transform = revealIn.style.transform = "";
    return;
  }
  reveal.style.transform = `translateY(${p - height}px)`;
  revealIn.style.transform = `translateY(${height - p}px)`;
}

/** Coloca HEAD a la altura `y` (centro del nodo); la primera vez, sin transición. */
export function headMarker(head: HTMLElement) {
  let placed = false;
  return (y: number) => {
    head.style.transform = `translateY(${y - 10}px)`;
    if (!placed) {
      placed = true;
      requestAnimationFrame(() => head.classList.add("th-ready"));
    }
  };
}

/** Hash por caracteres (una vez) para teclearlo con opacidad. */
export function splitHash(h: HTMLElement, text: string) {
  if (h.children.length) return;
  h.textContent = "";
  [...text].forEach((ch, c) => {
    const s = document.createElement("span");
    s.textContent = ch;
    s.style.setProperty("--c", `${c}`);
    h.append(s);
  });
}

/**
 * Bucle de scroll: un listener pasivo con rAF, conectado solo si está activo y `watch` está cerca
 * de la vista. Devuelve el interruptor; al conectarse corre `update` una vez.
 */
export function scrollLoop(watch: Element, update: () => void) {
  let enabled = false;
  let visible = !("IntersectionObserver" in window);
  let listening = false;
  let frame = 0;
  const run = () => {
    frame = 0;
    update();
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(run);
  };
  const sync = () => {
    const listen = enabled && visible;
    if (listen && !listening) {
      addEventListener("scroll", onScroll, { passive: true });
      listening = true;
      update();
    } else if (!listen && listening) {
      removeEventListener("scroll", onScroll);
      listening = false;
    }
  };
  if (!visible) {
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin: "50% 0px" },
    ).observe(watch);
  }
  return (on: boolean) => {
    enabled = on;
    sync();
  };
}

export interface ThreadLogOptions {
  /**
   * Contenedor posicionado del log: grafo (ThreadGraph), una `ol` con un `li[data-b]` por ítem
   * (con `[data-th-node]`, `[data-th-card]` y `[data-th-hash]`) y, opcional, el nodo de cierre.
   */
  log: HTMLElement;
  /** Barra con `[data-th-head-hash]` y un `[data-th-dot]` por ítem (ThreadMap). */
  map?: Element | null;
  /** Condición del escenario. */
  media: MediaQueryList;
  /** Nodo de cierre (commit raíz): el hilo termina en él, en gris. */
  root?: HTMLElement | null;
  /** Ítem oculto (filtro): fuera del hilo y de la línea de lectura. */
  isOff?: (i: number) => boolean;
  /** Primera vez que un ítem armado cruza la línea (su hash ya se está escribiendo). */
  onEnter?: (i: number) => void;
  /** Ítem que, al entrar al escenario, aún está bajo la línea: queda a la espera. */
  onArm?: (i: number) => void;
  /** Estado final de un ítem al salir del escenario; `pending` si estaba a la espera. */
  onSettle?: (i: number, pending: boolean) => void;
  /** Cambio del ítem activo (−1: ninguno, antes del primero o tras el último). */
  onActive?: (i: number) => void;
  /**
   * El primer ítem visible está activo (y su nodo relleno) desde el inicio, sin esperar a que
   * cruce la línea; los demás cambian al cruzarla (Criterio). Sin la opción: Experiencia.
   */
  startActive?: boolean;
  /** Línea de lectura propia (fracción del viewport); por defecto, READ (Experiencia). */
  read?: number;
}

/** Log por línea de lectura (Experiencia y Criterio). */
export function createThreadLog(o: ThreadLogOptions) {
  const { log, root } = o;
  const items = [...log.querySelectorAll<HTMLLIElement>("li[data-b]")];
  const nodes = items.map((li) => li.querySelector<HTMLElement>("[data-th-node]")!);
  const cards = items.map((li) => li.querySelector<HTMLElement>("[data-th-card]")!);
  const hashes = items.map((li) => li.querySelector<HTMLElement>("[data-th-hash]")!);
  const hashText = hashes.map((h) => h.textContent!.trim());
  const dots = o.map ? [...o.map.querySelectorAll<HTMLAnchorElement>("[data-th-dot]")] : [];
  const headHash = o.map?.querySelector("[data-th-head-hash]");
  const base = log.querySelector<SVGSVGElement>("[data-th-base]")!;
  const ink = log.querySelector<SVGSVGElement>("[data-th-ink]")!;
  const reveal = log.querySelector<HTMLElement>("[data-th-reveal]")!;
  const revealIn = log.querySelector<HTMLElement>("[data-th-reveal-in]")!;
  const list = log.querySelector("ol")!;
  const place = headMarker(log.querySelector<HTMLElement>("[data-th-head]")!);
  const isOff = o.isOff ?? (() => false);
  const line = o.read ?? READ;

  let staged = false;
  let active = -1;
  // Medidas guardadas: top del log en el documento, su alto, el viewport y el centro de cada nodo.
  let top = 0;
  let height = 0;
  let vh = innerHeight;
  let ys: number[] = [];
  let rootY = NaN;
  const filled = items.map(() => false);
  let rootFilled = false;
  const entered = items.map(() => true);

  const draw = () => {
    const pts = items.flatMap((li, i) =>
      isOff(i) ? [] : [{ ...nodeCenter(nodes[i]), b: li.dataset.b!, color: branchColor(li) }],
    );
    const end = root ? nodeCenter(root) : undefined;
    rootY = end?.y ?? NaN;
    const x = pts[0]?.x ?? end?.x ?? 0;
    // Carril lateral: a mitad del hueco entre el borde del nodo y las tarjetas.
    const lane = (x + nodes[0].offsetWidth / 2 + list.offsetLeft) / 2;
    const seq = end ? [...pts, { x, y: end.y, b: "", color: "var(--color-ink-3)" }] : pts;
    drawThread(base, ink, seq, x, lane);
    ys = items.map((_, i) => (isOff(i) ? NaN : nodeCenter(nodes[i]).y));
  };

  const placeHead = () => {
    if (active >= 0) place(ys[active]);
  };

  const setActive = (index: number) => {
    if (index === active) return;
    if (active >= 0) cards[active].classList.remove("th-act");
    active = index;
    log.classList.toggle("th-focus", index >= 0);
    dots.forEach((dot, k) => {
      if (k === index) dot.setAttribute("aria-current", "step");
      else dot.removeAttribute("aria-current");
    });
    o.onActive?.(index);
    if (index < 0) return;
    cards[index].classList.add("th-act");
    if (headHash) headHash.textContent = hashText[index];
    placeHead();
  };

  const enter = (i: number) => {
    entered[i] = true;
    hashes[i].classList.add("th-typed");
    o.onEnter?.(i);
  };

  const update = () => {
    const rel = scrollY + vh * line - top;
    clipInk(reveal, revealIn, Math.max(0, Math.min(height, rel)), height);
    let current = -1;
    let first = o.startActive;
    items.forEach((_, i) => {
      if (isOff(i)) return;
      const reached = ys[i] <= rel || !!first;
      first = false;
      if (reached !== filled[i]) {
        filled[i] = reached;
        nodes[i].classList.toggle("th-on", reached);
        if (reached && !entered[i]) enter(i);
      }
      if (reached) current = i;
    });
    if (root) {
      const rootReached = rootY <= rel;
      if (rootReached !== rootFilled) {
        rootFilled = rootReached;
        root.classList.toggle("th-on", rootReached);
      }
    }
    setActive(rel > height ? -1 : current);
  };

  const listen = scrollLoop(log, update);

  const measure = () => {
    vh = innerHeight;
    top = log.getBoundingClientRect().top + scrollY;
    height = log.offsetHeight;
    draw();
    if (staged) {
      placeHead();
      update();
    }
  };

  const setMode = () => {
    staged = o.media.matches;
    measure();
    if (staged) {
      // Lo que aún está bajo la línea de lectura espera su entrada: hash oculto.
      const rel = scrollY + vh * line - top;
      items.forEach((_, i) => {
        if (ys[i] <= rel || isOff(i)) return;
        entered[i] = false;
        splitHash(hashes[i], hashText[i]);
        hashes[i].classList.add("th-type");
        hashes[i].classList.remove("th-typed");
        o.onArm?.(i);
      });
      update();
    } else {
      // Estado final: hilo completo, nodos rellenos, sin activo ni recorte.
      setActive(-1);
      clipInk(reveal, revealIn, null);
      items.forEach((_, i) => {
        filled[i] = true;
        nodes[i].classList.add("th-on");
        hashes[i].classList.remove("th-type");
        o.onSettle?.(i, !entered[i]);
        entered[i] = true;
      });
      root?.classList.add("th-on");
      rootFilled = true;
    }
    listen(staged);
  };

  const resized = new ResizeObserver(measure);
  resized.observe(log);
  resized.observe(document.body);
  document.fonts?.ready.then(measure);
  o.media.addEventListener("change", setMode);
  setMode();

  // Puntos de la barra: en el escenario llevan el nodo a la línea de lectura (queda activo).
  o.map?.addEventListener("click", (event) => {
    const e = event as MouseEvent;
    const dot = (e.target as Element).closest<HTMLAnchorElement>("[data-th-dot]");
    if (!dot || !staged || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    scrollTo({ top: top + ys[dots.indexOf(dot)] - vh * line + 2, behavior: "smooth" });
  });

  return {
    measure,
    get staged() {
      return staged;
    },
  };
}
