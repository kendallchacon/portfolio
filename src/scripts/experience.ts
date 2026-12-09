/**
 * Git log de experiencia (ExperienceLog.astro). El hilo, la línea de lectura, el activo, HEAD, la
 * barra y el tecleo del hash son el módulo compartido thread.ts (también en Criterio y Servicios).
 * - Hilo: SVG con un tramo por par de commits visibles, del color de la rama; donde la rama
 *   cambia, la rama vieja sale en curva a un carril lateral y la nueva vuelve en curva (fork y
 *   merge), con el tronco tenue entre ambas. La geometría se mide al iniciar, al cambiar el
 *   tamaño del log o de la página (filtro, historias, viewport) y al cargar las fuentes; nunca
 *   durante el scroll.
 * - Escenario (≥980 px y sin reduced-motion): un único listener de scroll pasivo con rAF, activo
 *   solo con la sección cerca de la vista. En scroll solo lee `scrollY` y escribe: el recorte del
 *   hilo hasta la línea de lectura (55 %, dos transform), las clases de los nodos que cambian, el
 *   commit activo (borde, atenuado de los demás, HEAD y punto de la barra) y, al entrar cada
 *   commit, el tecleo del hash y el contador de KPIs. Fuera del escenario: estado final.
 * - Filtro: "Destacado" (las entradas con `data-f`), "Todo" o una rama. Abre en "Destacado" (se
 *   aplica antes de crear el hilo, sin transición); si la URL apunta a una entrada que no es
 *   destacada, abre en "Todo". La fila colapsa con transición de altura (CSS) y el hilo se rehace
 *   en cada frame por el ResizeObserver. Anuncio "Mostrando N de M" solo tras usar el filtro.
 * - Un enlace a `#xp-<id>` oculto por el filtro lo devuelve a "Todo" (sin transición) antes
 *   del scroll. Los puntos de la barra llevan el commit a la línea de lectura.
 * - "Historias destacadas": apertura y cierre con altura animada (sin reduced-motion).
 * - Visor de adjuntos con `<dialog>`: Esc nativo, ←/→ dentro de la entrada, foco de vuelta.
 */
import { animateCount, countUp, setCount } from "./count";
import { createThreadLog } from "./thread";

const root = document.querySelector<HTMLElement>("[data-xp]");
const log = root?.querySelector<HTMLElement>("[data-xp-log]");

if (root && log) {
  const items = [...log.querySelectorAll<HTMLLIElement>("li[data-b]")];
  const kpis = items.map((li) => [...li.querySelectorAll<HTMLElement>("[data-count]")]);
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("button[data-b]")];
  const dots = [...root.querySelectorAll<HTMLAnchorElement>("[data-th-dot]")];
  const brf = root.querySelector("[data-xp-brf]")!;
  const allButton = buttons.find((b) => b.dataset.b === "all")!;
  const featuredButton = buttons.find((b) => b.dataset.b === "featured")!;
  const status = root.querySelector<HTMLElement>("[data-xp-status]")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  // ─── Filtro ────────────────────────────────────────────────────────────────────────────
  // `apply` solo fija el estado (botones, entradas, puntos, anuncio); `filter` le suma la
  // transición y rehace el hilo. `apply` corre una vez antes de crear el hilo: así thread.ts parte
  // del estado real y no arma entradas que nacen ocultas.
  let measure = () => {};
  let settle = 0;
  const apply = (button: HTMLButtonElement, announce: boolean) => {
    const key = button.dataset.b;
    let shown = 0;
    for (const b of buttons) b.setAttribute("aria-pressed", `${b === button}`);
    brf.textContent = button.dataset.flag!;
    items.forEach((li, k) => {
      const off = key === "all" ? false : key === "featured" ? !li.hasAttribute("data-f") : li.dataset.b !== key;
      li.toggleAttribute("data-off", off);
      li.inert = off;
      if (off) li.setAttribute("aria-hidden", "true");
      else li.removeAttribute("aria-hidden");
      dots[k]?.toggleAttribute("data-off", off);
      if (!off) shown++;
    });
    status.textContent = announce ? status.dataset.tpl!.replace("{n}", `${shown}`) : "";
  };

  // Abre en "Destacado", salvo que la URL apunte a una entrada que no lo es.
  const hashTarget = location.hash.startsWith("#xp-") ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  const showAll = !!hashTarget && !hashTarget.hasAttribute("data-f");
  apply(showAll ? allButton : featuredButton, false);
  log.setAttribute("data-xp-ready", "");

  // Hilo, nodos, activo, HEAD, barra y hash: thread.ts. Aquí, los KPIs: en 0 mientras su commit
  // espera bajo la línea de lectura; cuentan al entrar.
  const thread = createThreadLog({
    log,
    map: root.querySelector("[data-th-map]"),
    media: matchMedia("(min-width: 980px) and (prefers-reduced-motion: no-preference)"),
    root: log.querySelector<HTMLElement>("[data-xp-root]"),
    isOff: (i) => items[i].hasAttribute("data-off"),
    onArm: (i) => kpis[i].forEach((el) => setCount(el, true)),
    onEnter: (i) => kpis[i].forEach(animateCount),
    onSettle: (i, pending) => {
      if (pending) kpis[i].forEach((el) => setCount(el, false));
    },
  });
  // En móvil y con reduced-motion los KPIs cuentan al asomar, como antes (count.ts).
  if (!thread.staged) countUp(log);
  measure = thread.measure;
  // La URL con ancla a una entrada oculta por el filtro inicial: el navegador ya hizo scroll con
  // la fila colapsada; se repite con "Todo" a la vista.
  if (showAll) requestAnimationFrame(() => hashTarget!.scrollIntoView({ behavior: "instant" }));

  const filter = (button: HTMLButtonElement, announce: boolean, instant = false) => {
    log.classList.add(instant ? "xp-instant" : "xp-anim");
    apply(button, announce);
    if (instant) {
      void log.offsetHeight;
      log.classList.remove("xp-instant");
    } else {
      clearTimeout(settle);
      settle = window.setTimeout(() => log.classList.remove("xp-anim"), 500);
    }
    measure();
  };
  for (const b of buttons) b.addEventListener("click", () => filter(b, true));

  const unhide = (hash: string) => {
    const target = hash.startsWith("#xp-") && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target && target.hasAttribute("data-off")) filter(allButton, false, true);
  };
  // En captura: corre antes de que el navegador haga scroll al ancla.
  document.addEventListener(
    "click",
    (e) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[href*='#xp-']");
      if (a && a.pathname === location.pathname) unhide(a.hash);
    },
    true,
  );
  addEventListener("hashchange", () => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target?.hasAttribute("data-off")) {
      unhide(location.hash);
      target.scrollIntoView();
    }
  });

  // ─── Historias destacadas: altura animada ──────────────────────────────────────────────
  for (const details of log.querySelectorAll("details")) {
    const summary = details.querySelector("summary")!;
    const body = details.querySelector<HTMLElement>("[data-xp-story]")!;
    let anim: Animation | undefined;
    let closing = false;
    summary.addEventListener("click", (e) => {
      if (reduce.matches) return;
      e.preventDefault();
      const opening = !details.open || closing;
      const from = body.getBoundingClientRect().height;
      anim?.cancel();
      body.style.overflow = "hidden";
      const easing = "cubic-bezier(.2,.7,.2,1)";
      if (opening) {
        closing = false;
        details.open = true;
        const to = body.scrollHeight;
        anim = body.animate(
          [
            { height: `${from}px`, opacity: from ? 1 : 0 },
            { height: `${to}px`, opacity: 1 },
          ],
          { duration: 320, easing },
        );
        anim.onfinish = () => body.style.removeProperty("overflow");
      } else {
        closing = true;
        anim = body.animate(
          [
            { height: `${from}px`, opacity: 1 },
            { height: "0px", opacity: 0 },
          ],
          { duration: 260, easing },
        );
        anim.onfinish = () => {
          closing = false;
          details.open = false;
          body.style.removeProperty("overflow");
        };
      }
    });
  }
}

// Visor de adjuntos.
const viewer = document.querySelector<HTMLDialogElement>("[data-xp-viewer]");

if (root && viewer) {
  const img = viewer.querySelector("img")!;
  const caption = viewer.querySelector("figcaption")!;
  const steps = [...viewer.querySelectorAll<HTMLButtonElement>("[data-step]")];
  let list: HTMLAnchorElement[] = [];
  let index = 0;
  let opener: HTMLAnchorElement | undefined;

  const show = (i: number) => {
    index = (i + list.length) % list.length;
    const a = list[index];
    img.width = +a.dataset.w!;
    img.height = +a.dataset.h!;
    img.src = a.href;
    img.alt = caption.textContent = a.dataset.alt!;
  };

  root.addEventListener("click", (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>("a[data-att]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    opener = a;
    list = [...a.closest("li")!.querySelectorAll<HTMLAnchorElement>("a[data-att]")];
    for (const s of steps) s.hidden = list.length < 2;
    show(list.indexOf(a));
    viewer.showModal();
  });

  viewer.addEventListener("click", (e) => {
    const t = e.target as Element;
    const step = t.closest<HTMLElement>("[data-step]");
    if (step) show(index + +step.dataset.step!);
    else if (t === viewer || t.closest("[data-close]")) viewer.close();
  });

  viewer.addEventListener("keydown", (e) => {
    if (list.length < 2 || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    show(index + (e.key === "ArrowRight" ? 1 : -1));
  });

  viewer.addEventListener("close", () => {
    img.removeAttribute("src");
    opener?.focus();
  });
}

export {};
