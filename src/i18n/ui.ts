import { getAbsoluteLocaleUrl } from "astro:i18n";
import type { ProjectSlug } from "../data/projects";
import type { ExperienceId, SectionId } from "../data/types";

export const defaultLang = "es";
export const locales = ["es", "en"] as const;
export type Lang = (typeof locales)[number];

const es = {
  "meta.siteName": "Portafolio de Kendall Chacón",
  "meta.title": "Kendall Chacón | Desarrollador backend y full stack",
  "meta.description":
    "Desarrollador backend y full stack disponible para proyectos y empleo. APIs, aplicaciones web y móviles, e infraestructura.",
  "a11y.skipLink": "Saltar al contenido",
  "a11y.newTab": "(se abre en una pestaña nueva)",
  "nav.brand": "~/kendall",
  "nav.home": "Kendall Chacón, inicio",
  "nav.label": "Secciones principales",
  "nav.inicio": "Inicio",
  "nav.servicios": "Qué hago",
  "nav.sobre-mi": "Sobre mí",
  "nav.experiencia": "Experiencia",
  "nav.criterio": "Cómo trabajo",
  "nav.contacto": "Contacto",
  "nav.menu.open": "Abrir menú",
  "nav.menu.close": "Cerrar menú",
  "nav.menu.label": "Menú de secciones",
  "nav.search": "Buscar…",
  "palette.open": "Buscar: abrir paleta de comandos",
  "palette.openMenu": "Ir a…",
  "palette.label": "Paleta de comandos",
  "palette.input": "Buscar secciones y acciones",
  "palette.placeholder": "Ir a una sección o ejecutar una acción…",
  "palette.group.goto": "Ir a",
  "palette.group.actions": "Acciones",
  "palette.action.open": "Abrir",
  "palette.action.copyEmail": "Copiar correo",
  "palette.action.lang": "Cambiar idioma",
  "palette.copied": "Copiado",
  "palette.results.one": "resultado",
  "palette.results.other": "resultados",
  "palette.empty": "Sin resultados",
  "lang.group": "Idioma",
  "footer.tagline": 'git commit -m "gracias por leer"',
  "footer.top": "Volver arriba",
  "footer.contactLabel": "Enlaces de contacto",
  "footer.commitMsg": "gracias por leer",
  "home.title": "Kendall Chacón | Desarrollador backend y full stack",
  "home.description":
    "Desarrollador backend y full stack disponible para proyectos y empleo en Costa Rica o remoto. APIs, bases de datos y apps web y móviles con .NET y Laravel.",
  "home.logos.label": "Tecnologías con las que trabajo",
  "home.evidence.label": "Logros y evidencias",
  "home.services.path": "cd ~/servicios",
  "home.services.title": "Qué puedo aportar a tu equipo",
  "home.services.titleAccent": "equipo",
  "home.services.cta": "¿Lo necesitas en tu equipo?",
  "home.services.ctaButton": "Hablemos",
  "home.services.lead":
    "Cuatro áreas donde ya entregué trabajo. Cada una trae su README y las referencias donde puedes comprobarlo.",
  "home.services.tech": "Tecnologías",
  "home.services.refs": "Referencias",
  "home.services.readme": "README.md",
  "home.services.repo": "servicios",
  "home.services.rail": "Ir a un servicio",
  "home.services.tag.private": "privado",
  "home.services.tag.public": "público",
  "home.services.tag.site": "sitio",
  "home.services.tag.doc": "documento",
  "home.services.tag.pr": "PR",
  "home.services.tag.issue": "historia",
  "home.services.tag.experience": "experiencia",
  "home.about.path": "cd ~/sobre-mi",
  "home.about.title": "Sobre mí",
  "home.about.titleAccent": "mí",
  "home.about.terminal": "Extra: pregúntale a la terminal",
  "home.about.log": "Salida de la terminal",
  "home.about.input": "Escribe un comando",
  "home.about.try": "Prueba:",
  "home.about.badge.label": "Gafete de Kendall Chacón: girar para ver el reverso",
  "home.about.badge.degree": "Ingeniería en Sistemas · UNA",
  "home.about.badge.focus": "Enfoque",
  "home.about.badge.languages": "Idiomas",
  "home.about.badge.availability": "Disponibilidad",
  "home.xp.path": "cd ~/experiencia",
  "home.xp.title": "Experiencia",
  "home.xp.titleAccent": "Experiencia",
  "home.xp.lead":
    "Mi historial como un git log: trabajo profesional, proyectos, logros, docencia y formación, con sus evidencias adjuntas. Empieza por lo destacado o filtra por tipo.",
  "home.xp.filter": "Filtrar por tipo",
  "home.xp.featured": "Destacado",
  "home.xp.all": "Todo",
  "home.xp.count.one": "{n} entrada",
  "home.xp.count.other": "{n} entradas",
  "home.xp.showing": "Mostrando {n} de {total}",
  "home.xp.branch.profesional": "Profesional",
  "home.xp.branch.proyectos": "Proyectos",
  "home.xp.branch.logros": "Logros",
  "home.xp.branch.docencia": "Docencia",
  "home.xp.branch.formacion": "Formación",
  "home.xp.stories": "Historias destacadas",
  "home.xp.view": "Ver",
  "home.xp.viewer": "Evidencia",
  "home.xp.close": "Cerrar",
  "home.xp.prev": "Anterior",
  "home.xp.next": "Siguiente",
  "home.xp.jump": "Saltar a un commit",
  "home.xp.root": "commit raíz",
  "home.projects.myPart": "Mi parte",
  "home.projects.contents": "Qué hay",
  "home.projects.stack": "Stack del proyecto",
  "home.projects.excerpt": "extracto",
  "home.projects.manual": "paso manual",
  "home.projects.illustrative": "# sufijos de pod ilustrativos",
  "home.projects.rerun": "Volver a ejecutar",
  "home.criterio.path": "cd ~/criterio",
  "home.criterio.title": "Cómo decido",
  "home.criterio.titleAccent": "decido",
  "home.criterio.lead": "Cuatro criterios que repito en mis proyectos, cada uno con el archivo real donde se ve. Desplaza y el visor cambia.",
  "home.criterio.list": "Principios",
  "home.criterio.private": "repositorio privado",
  "home.criterio.public": "repositorio público",
  "home.criterio.viewer": "Visor de archivos",
  "home.criterio.jump": "Saltar a un criterio",
  "home.criterio.code": "Fragmento de {file}",
  "home.contact.path": "cd ~/contacto",
  "home.contact.title": "¿Tienes un proyecto o un puesto?",
  "home.contact.titleAccent": "Hablemos.",
  "home.contact.lead":
    "Disponible para prácticas profesionales y empleo en backend o full stack, presencial o remoto desde Costa Rica.",
  "home.contact.email": "Correo",
  "home.contact.copy": "Copiar",
  "home.contact.copyLabel": "Copiar el correo",
  "home.contact.copied": "Copiado",
  "home.contact.channels": "Otros canales",
  "home.contact.emailTag": "correo",
  "home.contact.folder": "contacto/",
  "home.contact.status": "disponible",
  "case.back": "Experiencia",
  "case.backLabel": "Volver a Experiencia",
  "case.open": "Abrir el caso",
  "case.openNamed": "Abrir el caso de {name}",
  "case.evidence": "Evidencia",
  "case.links": "Enlaces",
  "case.data": "Datos del proyecto",
  "case.hood": "El proyecto en detalle",
  "case.problem": "El problema",
  "case.built": "Qué construí",
  "case.shots": "Capturas",
  "case.shotsNote": "Datos de demostración.",
  "case.decisions": "Decisiones",
  "case.limits": "Límites",
  "case.decisionWhat": "Qué es",
  "case.decisionEffect": "Efecto",
} as const;

const en: Record<keyof typeof es, string> = {
  "meta.siteName": "Kendall Chacón's portfolio",
  "meta.title": "Kendall Chacón | Backend and full stack developer",
  "meta.description":
    "Backend and full stack developer available for projects and employment. APIs, web and mobile applications, and infrastructure.",
  "a11y.skipLink": "Skip to content",
  "a11y.newTab": "(opens in a new tab)",
  "nav.brand": "~/kendall",
  "nav.home": "Kendall Chacón, home",
  "nav.label": "Main sections",
  "nav.inicio": "Home",
  "nav.servicios": "What I do",
  "nav.sobre-mi": "About me",
  "nav.experiencia": "Experience",
  "nav.criterio": "How I work",
  "nav.contacto": "Contact",
  "nav.menu.open": "Open menu",
  "nav.menu.close": "Close menu",
  "nav.menu.label": "Sections menu",
  "nav.search": "Search…",
  "palette.open": "Search: open command palette",
  "palette.openMenu": "Go to…",
  "palette.label": "Command palette",
  "palette.input": "Search sections and actions",
  "palette.placeholder": "Go to a section or run an action…",
  "palette.group.goto": "Go to",
  "palette.group.actions": "Actions",
  "palette.action.open": "Open",
  "palette.action.copyEmail": "Copy email",
  "palette.action.lang": "Change language",
  "palette.copied": "Copied",
  "palette.results.one": "result",
  "palette.results.other": "results",
  "palette.empty": "No results",
  "lang.group": "Language",
  "footer.tagline": 'git commit -m "thanks for reading"',
  "footer.top": "Back to top",
  "footer.contactLabel": "Contact links",
  "footer.commitMsg": "thanks for reading",
  "home.title": "Kendall Chacón | Backend and full stack developer",
  "home.description":
    "Backend and full stack developer available for projects and roles in Costa Rica or remote. APIs, databases and web and mobile apps with .NET and Laravel.",
  "home.logos.label": "Technologies I work with",
  "home.evidence.label": "Achievements and evidence",
  "home.services.path": "cd ~/servicios",
  "home.services.title": "What I can bring to your team",
  "home.services.titleAccent": "team",
  "home.services.cta": "Need this on your team?",
  "home.services.ctaButton": "Let's talk",
  "home.services.lead":
    "Four areas where I've already delivered work. Each one comes with its README and the references where you can check it.",
  "home.services.tech": "Technologies",
  "home.services.refs": "References",
  "home.services.readme": "README.md",
  "home.services.repo": "services",
  "home.services.rail": "Jump to a service",
  "home.services.tag.private": "private",
  "home.services.tag.public": "public",
  "home.services.tag.site": "site",
  "home.services.tag.doc": "document",
  "home.services.tag.pr": "PR",
  "home.services.tag.issue": "story",
  "home.services.tag.experience": "experience",
  "home.about.path": "cd ~/sobre-mi",
  "home.about.title": "About me",
  "home.about.titleAccent": "me",
  "home.about.terminal": "Extra: ask the terminal",
  "home.about.log": "Terminal output",
  "home.about.input": "Type a command",
  "home.about.try": "Try:",
  "home.about.badge.label": "Kendall Chacón's badge: flip to see the back",
  "home.about.badge.degree": "Systems Engineering · UNA",
  "home.about.badge.focus": "Focus",
  "home.about.badge.languages": "Languages",
  "home.about.badge.availability": "Availability",
  "home.xp.path": "cd ~/experiencia",
  "home.xp.title": "Experience",
  "home.xp.titleAccent": "Experience",
  "home.xp.lead":
    "My history as a git log: professional work, projects, awards, teaching and education, with their evidence attached. Start with the highlights or filter by type.",
  "home.xp.filter": "Filter by type",
  "home.xp.featured": "Highlights",
  "home.xp.all": "All",
  "home.xp.count.one": "{n} entry",
  "home.xp.count.other": "{n} entries",
  "home.xp.showing": "Showing {n} of {total}",
  "home.xp.branch.profesional": "Professional",
  "home.xp.branch.proyectos": "Projects",
  "home.xp.branch.logros": "Awards",
  "home.xp.branch.docencia": "Teaching",
  "home.xp.branch.formacion": "Education",
  "home.xp.stories": "Highlighted stories",
  "home.xp.view": "View",
  "home.xp.viewer": "Evidence",
  "home.xp.close": "Close",
  "home.xp.prev": "Previous",
  "home.xp.next": "Next",
  "home.xp.jump": "Jump to a commit",
  "home.xp.root": "root commit",
  "home.projects.myPart": "My part",
  "home.projects.contents": "What's inside",
  "home.projects.stack": "Project stack",
  "home.projects.excerpt": "excerpt",
  "home.projects.manual": "manual step",
  "home.projects.illustrative": "# illustrative pod suffixes",
  "home.projects.rerun": "Re-run",
  "home.criterio.path": "cd ~/criterio",
  "home.criterio.title": "How I decide",
  "home.criterio.titleAccent": "decide",
  "home.criterio.lead": "Four principles I repeat across my projects, each with the real file where you can see it. Scroll and the viewer changes.",
  "home.criterio.list": "Principles",
  "home.criterio.private": "private repository",
  "home.criterio.public": "public repository",
  "home.criterio.viewer": "File viewer",
  "home.criterio.jump": "Jump to a principle",
  "home.criterio.code": "Excerpt from {file}",
  "home.contact.path": "cd ~/contacto",
  "home.contact.title": "Got a project or a role?",
  "home.contact.titleAccent": "Let's talk.",
  "home.contact.lead":
    "Available for internships and full-time roles in backend or full stack, on-site or remote from Costa Rica.",
  "home.contact.email": "Email",
  "home.contact.copy": "Copy",
  "home.contact.copyLabel": "Copy the email",
  "home.contact.copied": "Copied",
  "home.contact.channels": "Other channels",
  "home.contact.emailTag": "email",
  "home.contact.folder": "contacto/",
  "home.contact.status": "available",
  "case.back": "Experience",
  "case.backLabel": "Back to Experience",
  "case.open": "Open the case",
  "case.openNamed": "Open the case: {name}",
  "case.evidence": "Evidence",
  "case.links": "Links",
  "case.data": "Project data",
  "case.hood": "Under the hood",
  "case.problem": "The problem",
  "case.built": "What I built",
  "case.shots": "Screenshots",
  "case.shotsNote": "Demo data.",
  "case.decisions": "Decisions",
  "case.limits": "Limits",
  "case.decisionWhat": "What it is",
  "case.decisionEffect": "Effect",
};

export const ui = { es, en } as const;

export type UiKey = keyof typeof es;

/** Idioma de `Astro.currentLocale`; el predeterminado si no coincide con ninguno. */
export function langFrom(locale: string | undefined): Lang {
  return locales.find((l) => l === locale) ?? defaultLang;
}

/** Devuelve la función de traducción para un idioma. */
export function useTranslations(lang: Lang) {
  return (key: UiKey): string => ui[lang][key];
}

/** Quita el prefijo del idioma de una ruta: "/en/proyectos" → "/proyectos". */
export function stripLangPrefix(pathname: string): string {
  const stripped = pathname.replace(/^\/en(?=\/|$)/, "");
  return stripped === "" ? "/" : stripped;
}

/** URLs absolutas de cada idioma para la ruta indicada (hreflang). */
export function alternateUrls(pathname: string): Record<Lang | "x-default", string> {
  const path = stripLangPrefix(pathname);
  const es = getAbsoluteLocaleUrl("es", path);
  return {
    es,
    en: getAbsoluteLocaleUrl("en", path),
    "x-default": es,
  };
}

/** Código og:locale de cada idioma. */
export const ogLocale: Record<Lang, string> = {
  es: "es_CR",
  en: "en_US",
};

/** Secciones con enlace en el navbar y en la hoja móvil, en el orden del documento. */
export const navSections = [
  "sobre-mi",
  "servicios",
  "experiencia",
  "criterio",
  "contacto",
] as const satisfies readonly SectionId[];
export type NavSectionId = (typeof navSections)[number];

/** Secciones de la paleta de comandos ("Ir a"), en orden del documento. */
export const paletteSections = [
  "inicio",
  "sobre-mi",
  "servicios",
  "experiencia",
  "criterio",
  "contacto",
] as const satisfies readonly SectionId[];

/** Enlace a una sección de la portada del idioma: "/#id" en español, "/en/#id" en inglés. */
export function sectionHref(id: SectionId, lang: Lang): string {
  return lang === "en" ? `/en/#${id}` : `/#${id}`;
}

/**
 * Entradas de experiencia con ancla publicada en la portada (`#xp-<id>`). Las referencias a
 * un id que no esté aquí se muestran sin enlace.
 */
const publishedExperience: readonly ExperienceId[] = [
  "flameware",
  "matchgo",
  "beto-y-mas",
  "cima",
  "infocontexto",
  "scrum-sfc",
  "tutor",
  "puertas-abiertas",
  "campamento-tutores",
  "bachillerato",
  "diplomado",
  "proyectos-java",
];

/** Enlace a una entrada de experiencia, o `undefined` si su ancla aún no existe. */
export function experienceHref(id: ExperienceId, lang: Lang): string | undefined {
  if (!publishedExperience.includes(id)) return undefined;
  return lang === "en" ? `/en/#xp-${id}` : `/#xp-${id}`;
}

/**
 * Casos de proyecto con ruta `/proyectos/<slug>` publicada. Un proyecto fuera de esta lista no
 * recibe enlace desde ninguna tarjeta ni referencia. El Lab no tiene caso.
 */
export const publishedProjects = ["matchgo", "beto-y-mas", "cima"] as const satisfies readonly ProjectSlug[];
export type PublishedSlug = (typeof publishedProjects)[number];

/** Enlace al caso de un proyecto, o `undefined` si todavía no está publicado. */
export function projectHref(slug: string, lang: Lang): string | undefined {
  if (!(publishedProjects as readonly string[]).includes(slug)) return undefined;
  return lang === "en" ? `/en/proyectos/${slug}` : `/proyectos/${slug}`;
}

/**
 * Rutas (sin prefijo de idioma) que existen en español y en inglés. Los casos publicados se
 * derivan de `publishedProjects`; las demás rutas enlazan a la portada del otro idioma.
 */
export const translatedRoutes: readonly string[] = ["/", ...publishedProjects.map((s) => `/proyectos/${s}`)];

/** Ruta a la que lleva el selector de idioma desde la página actual. */
export function languageSwitchUrl(pathname: string, target: Lang): string {
  const path = stripLangPrefix(pathname);
  const route = path === "/" ? path : path.replace(/\/+$/, "");
  const url = translatedRoutes.includes(route)
    ? alternateUrls(pathname)[target]
    : getAbsoluteLocaleUrl(target, "/");
  return new URL(url).pathname;
}
