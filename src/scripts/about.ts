/**
 * Terminal de Sobre mí (About.astro). Todo el texto viene del HTML del servidor:
 * - Las salidas se clonan de `[data-out]` (bloques <details> sin JS y el <template>).
 * - El intro (`help`) ya está en el log; la terminal es un extra: no se anima sola.
 * - El log arranca con aria-live="off"; la primera acción del usuario lo pasa a "polite" y la
 *   salida se agrega un frame después para que sí se anuncie.
 * - Lo que escribe el usuario solo entra con textContent.
 * - Cada comando reemplaza la pantalla: el log muestra solo el último y nunca hace scroll.
 */
const log = document.querySelector<HTMLElement>("[data-about-log]");
const tpl = document.querySelector<HTMLTemplateElement>("[data-about-tpl]");
const form = document.querySelector<HTMLFormElement>("[data-about-form]");
const input = form?.querySelector("input");

if (log && tpl && form && input) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const outs = new Map<string, Element>();
  for (const el of [...document.querySelectorAll("[data-out]"), ...tpl.content.querySelectorAll("[data-out]")]) {
    outs.set((el as HTMLElement).dataset.out!, el);
  }
  const cmdTpl = tpl.content.querySelector("[data-cmd]")!;
  const nfTpl = tpl.content.lastElementChild!;
  const history: string[] = [];
  let hi = 0;
  let queue: string[] = [];
  let busy = false;

  log.setAttribute("aria-live", "off");

  const later = (fn: () => void, ms: number) => {
    window.setTimeout(fn, reduce ? 0 : ms);
  };
  const run = (cmd: string) => {
    if (busy) return void queue.push(cmd);
    busy = true;
    const line = cmdTpl.cloneNode(true) as HTMLElement;
    const ty = line.querySelector("[data-ty]")!;
    log.replaceChildren(line);
    let i = 0;
    const done = () => {
      line.querySelector("i")?.remove();
      if (cmd === "clear") {
        log.replaceChildren();
        return next();
      }
      const src = outs.get(cmd);
      let rows: Node[];
      if (src) rows = [...src.children].map((n) => n.cloneNode(true));
      else {
        const nf = nfTpl.cloneNode(true);
        nf.textContent = log.dataset.nf!.split("{cmd}").join(cmd);
        rows = [nf];
      }
      const step = () => {
        const row = rows.shift();
        if (!row) return next();
        log.append(row);
        later(step, 45);
      };
      step();
    };
    const type = () => {
      ty.textContent = reduce ? cmd : cmd.slice(0, ++i);
      if (reduce || i >= cmd.length) later(done, 180);
      else later(type, 38);
    };
    type();
  };

  const next = () => {
    busy = false;
    const cmd = queue.shift();
    if (cmd !== undefined) run(cmd);
  };

  const act = (raw: string) => {
    const cmd = raw.trim().replace(/\s+/g, " ");
    if (!cmd) return;
    if (log.getAttribute("aria-live") === "polite") return run(cmd);
    log.setAttribute("aria-live", "polite");
    // Ocupado hasta el siguiente frame: lo que llegue antes se encola detrás.
    busy = true;
    requestAnimationFrame(() => {
      busy = false;
      run(cmd);
    });
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = "";
    if (v.trim()) hi = history.push(v.trim());
    act(v);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    hi = Math.max(0, Math.min(history.length, hi + (e.key === "ArrowUp" ? -1 : 1)));
    input.value = history[hi] ?? "";
  });
  document.querySelectorAll<HTMLButtonElement>("[data-run]").forEach((b) =>
    b.addEventListener("click", () => act(b.dataset.run!)),
  );
}
