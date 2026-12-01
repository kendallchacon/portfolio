import type { TechId } from "./tech";
import { both, type ExperienceId, type HttpsUrl, type Localized, type MediaRef, type RepoRef } from "./types";

/** Referencia verificable bajo cada servicio (repos, PRs, historias, sitios). */
export type Reference =
  | { kind: "repo"; repo: RepoRef; detail?: Localized }
  | { kind: "link"; label: Localized; href: HttpsUrl }
  /** Documento o extracto de código: etiqueta sin enlace, o enlace a un repo público. */
  | { kind: "doc"; label: Localized; href?: HttpsUrl }
  | {
      kind: "experience";
      label: Localized;
      id: ExperienceId;
      /** Ícono de la referencia: PR o historia (issue). Sin él, ícono genérico de experiencia. */
      icon?: "pr" | "issue";
    };

/** Una llamada del log de API: la solicitud y su respuesta (dos líneas del log). */
export type ApiCall = {
  method: "GET" | "POST";
  path: string;
  status: 200 | 201 | 204 | 403 | 409;
  reason: "OK" | "Created" | "No Content" | "Forbidden" | "Conflict";
  note: Localized;
};

type ServiceBase = {
  /** Carpeta del README en la cabecera de la tarjeta (`<usuario> / servicios / <carpeta>`). */
  folder: Localized;
  title: Localized;
  description: Localized;
  tech: readonly TechId[];
  references: readonly Reference[];
};

export type Service =
  | (ServiceBase & {
      id: "api";
      /** Log de la vista previa: título de la barra y llamadas en orden. */
      apiLog: { window: string; calls: readonly ApiCall[] };
    })
  | (ServiceBase & {
      id: "web";
      /** Dirección en la barra del navegador de la vista previa. */
      url: string;
      /** Capturas, de arriba abajo: la vista previa las desplaza dentro del marco. */
      media: readonly MediaRef[];
    })
  | (ServiceBase & {
      id: "mobile";
      /** Un teléfono por app; sin captura en el repo, la vista previa muestra un marcador. */
      phones: readonly { repo: string; shot?: MediaRef }[];
    })
  | (ServiceBase & {
      id: "ops";
      /** Panel de CI: título de la ventana, checks que pasan y la línea final. */
      ci: { window: string; checks: readonly Localized[]; done: Localized };
    });

export type ServiceId = Service["id"];

const matchgoBackend: RepoRef = { name: "matchgo-backend", visibility: "private" };
const matchgoMobile: RepoRef = { name: "matchgo-mobile", visibility: "private" };

export const services: readonly Service[] = [
  {
    id: "api",
    folder: { es: "backend-y-apis", en: "backend-and-apis" },
    title: { es: "Backend y APIs", en: "Backend and APIs" },
    description: {
      es: "APIs REST en microservicios .NET: autenticación con JWT (RS256 y refresh con rotación), autorización por rol de equipo y contratos OpenAPI documentados.",
      en: "REST APIs in .NET microservices: JWT authentication (RS256 and rotating refresh tokens), team-role authorization and documented OpenAPI contracts.",
    },
    tech: ["dotnet", "laravel", "postgresql", "mysql"],
    references: [
      { kind: "repo", repo: matchgoBackend, detail: both("OpenAPI") },
      {
        kind: "experience",
        label: both("Flameware · CRH-150 corte quincenal"),
        id: "flameware",
        icon: "issue",
      },
    ],
    apiLog: {
      window: "matchgo · api · /api/v1",
      // Rutas y códigos verificados en los controladores de Identity y Competition de matchgo-backend.
      // La base común ([Route("api/v1")]) va en la barra; las filas muestran la ruta relativa.
      // {id} = {teamId:guid} del controlador.
      calls: [
        { method: "POST", path: "/auth/login", status: 200, reason: "OK", note: both("access + refresh") },
        {
          method: "POST",
          path: "/auth/refresh",
          status: 200,
          reason: "OK",
          note: { es: "refresh rotado", en: "refresh rotated" },
        },
        {
          method: "POST",
          path: "/teams/{id}/invitations",
          status: 201,
          reason: "Created",
          note: both("status: pending"),
        },
        {
          method: "POST",
          path: "/teams/{id}/invitations",
          status: 403,
          reason: "Forbidden",
          note: { es: "solo capitán", en: "captain only" },
        },
      ],
    },
  },
  {
    id: "web",
    folder: { es: "aplicaciones-web", en: "web-apps" },
    title: { es: "Aplicaciones web", en: "Web applications" },
    description: {
      es: "Paneles administrativos, catálogos con filtros y juegos web conectados a un backend que valida.",
      en: "Admin dashboards, filtered catalogs and web games connected to a validating backend.",
    },
    tech: ["vue", "typescript", "inertia", "javascript"],
    references: [
      { kind: "link", label: both("betoymas.com"), href: "https://betoymas.com/" },
      { kind: "experience", label: both("Flameware · PR #17"), id: "flameware", icon: "pr" },
    ],
    url: "betoymas.com",
    // Capturas activadas por decisión del autor: inicio del cliente (src/assets/projects) y
    // catálogo de juegos (src/assets/services). La vista previa es decorativa: los alt quedan
    // para cuando se usen como contenido.
    media: [
      {
        file: "beto-inicio.jpg",
        alt: { es: "Dashboard del cliente de Beto y Más", en: "Beto y Más customer dashboard" },
        width: 1400,
        height: 729,
      },
      {
        file: "beto-juegos.jpg",
        alt: {
          es: "Catálogo de juegos de Beto y Más",
          en: "Beto y Más game catalog",
        },
        width: 1400,
        height: 732,
      },
    ],
  },
  {
    id: "mobile",
    folder: { es: "apps-moviles", en: "mobile-apps" },
    title: { es: "Apps móviles", en: "Mobile apps" },
    description: {
      es: "Flutter y Android nativo con Kotlin, por capas, con errores tipados y en dos idiomas.",
      en: "Flutter and native Android with Kotlin, layered, with typed errors and in two languages.",
    },
    tech: ["flutter", "dart", "kotlin", "jetpackCompose"],
    references: [
      { kind: "repo", repo: matchgoMobile, detail: both("170 commits") },
      {
        kind: "repo",
        repo: {
          name: "cima-mobile",
          visibility: "public",
          url: "https://github.com/DevTeam-DAKFC/cima-mobile",
        },
      },
    ],
    // MatchGo: captura 01, aprobada por el autor (decorativa, alt vacío). CIMA: no hay capturas en
    // el repo; la vista previa deja un marcador hasta que existan.
    phones: [
      { repo: "matchgo-mobile", shot: { file: "01.jpg", alt: both(""), width: 720, height: 1560 } },
      { repo: "cima-mobile" },
    ],
  },
  {
    id: "ops",
    folder: { es: "infraestructura", en: "infrastructure" },
    title: {
      es: "Infraestructura y trabajo en equipo",
      en: "Infrastructure and teamwork",
    },
    description: {
      es: "Entornos con Docker Compose, imágenes publicadas por CI, manifiestos de Kubernetes y trabajo por historias con Jira, Git Flow y revisión de PRs.",
      en: "Docker Compose environments, CI-published images, Kubernetes manifests and story-based work with Jira, Git Flow and PR reviews.",
    },
    tech: ["docker", "kubernetes", "githubActions", "git", "jira"],
    references: [
      {
        kind: "repo",
        repo: {
          name: "docker-kubernetes-lab",
          visibility: "public",
          url: "https://github.com/kendallchacon/docker-kubernetes-lab",
        },
      },
      { kind: "repo", repo: matchgoBackend, detail: { es: "CI inicial", en: "Initial CI" } },
    ],
    // Los 6 checks coinciden con el workflow de matchgo-backend (restore+build, estilo, tests con
    // PostgreSQL, auditoría NuGet, config de Compose e imágenes). Etiquetas cortas: caben en una
    // línea en las celdas de 2 columnas. La línea final resume docker-kubernetes-lab:
    // publish-images.yml publica en GHCR al hacer push a main y los manifiestos de kubernetes/
    // referencian esas imágenes (no se aplican solos).
    ci: {
      window: "Backend CI · validate",
      checks: [
        both("build"),
        both("code style"),
        both("tests + PG"),
        both("audit NuGet"),
        both("compose cfg"),
        both("docker images"),
      ],
      done: { es: "imágenes publicadas · manifiestos listos", en: "images published · manifests ready" },
    },
  },
];
