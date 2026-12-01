/**
 * Contador de cifras (`[data-count]`, con `data-dec` y `data-suf`). El valor final ya está en el
 * HTML; aquí solo se anima desde 0, sin reduced-motion.
 * - `countUp(scope)`: cada cifra cuenta al asomar en vista (casos, Experiencia en móvil).
 * - `animateCount(el)`: cuenta ya (Experiencia en escritorio, al entrar el commit).
 */
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function format(el: HTMLElement, value: number) {
  const dec = +el.dataset.dec!;
  const nf = new Intl.NumberFormat(document.documentElement.lang, {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
  return nf.format(value) + el.dataset.suf;
}

/** Muestra la cifra en 0 (antes de contar) o en su valor final. */
export function setCount(el: HTMLElement, atZero: boolean) {
  el.textContent = format(el, atZero ? 0 : +el.dataset.count!);
}

export function animateCount(el: HTMLElement) {
  if (reduced()) return setCount(el, false);
  const to = +el.dataset.count!;
  const t0 = performance.now();
  const tick = (now: number) => {
    const p = Math.min(1, (now - t0) / 1200);
    el.textContent = format(el, to * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function countUp(scope: ParentNode) {
  if (reduced() || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        animateCount(e.target as HTMLElement);
      }
    },
    // Arranca en cuanto asoma: así nunca queda un "0" visible si el KPI no llega a verse entero.
    { threshold: 0 },
  );
  for (const el of scope.querySelectorAll<HTMLElement>("[data-count]")) io.observe(el);
}
