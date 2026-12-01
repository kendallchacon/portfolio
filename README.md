# Portafolio de Kendall Chacón

Portafolio personal construido con Astro y Tailwind CSS para presentar perfil profesional, habilidades técnicas, proyectos destacados y medios de contacto.

El sitio está pensado como una base simple, clara y escalable para seguir agregando contenido sin duplicar estructura visual ni mezclar datos con marcado.

🔗 [Ver portafolio en vivo](https://portfolio-kendall-chacon.vercel.app/)

## Proyecto destacado: Beto y Más

Plataforma web real construida junto a un equipo de 5 personas a lo largo de 3 semestres, con módulos de recompensas, perfiles de usuario, dashboards administrativos y juegos interactivos.

Mi mayor contribución y reto fue liderar Bubble Shooter: ni yo ni el equipo teníamos experiencia previa desarrollando juegos, así que tuvimos que aprender sobre la marcha a integrar Phaser con Vue y TypeScript, resolver soporte táctil, validar resultados en el backend con Laravel, y estabilizar el ciclo de vida completo del juego. Fue, con diferencia, el módulo más trabajado del proyecto — y terminó siendo uno de los más sólidos.

🔗 [Ver Beto y Más en producción](https://betoymas.com/) (requiere cuenta para explorar)

## Stack utilizado

- Astro 6
- Tailwind CSS 4
- TypeScript para datos estructurados del sitio
- astro-icon
- Iconify con colecciones Heroicons y Simple Icons
- MDX, disponible para futuras páginas de contenido

## Estructura del proyecto

```text
/
├── public/
│   ├── favicon.svg
│   └── images/
├── src/
│   ├── components/
│   │   ├── common/       # Componentes reutilizables de UI
│   │   ├── layout/       # Navegación y piezas de layout
│   │   └── sections/     # Secciones principales del portafolio
│   ├── data/             # Arrays y contenido estructurado
│   ├── layouts/          # Layout base del sitio
│   ├── pages/            # Rutas públicas de Astro
│   ├── scripts/          # Interacciones pequeñas del cliente
│   └── styles/           # Estilos globales y animaciones
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

## Instalación

```sh
npm install
```

## Ejecutar en desarrollo

```sh
npm run dev
```

Por defecto Astro levanta el servidor en `http://localhost:4321`.

## Build de producción

```sh
npm run build
```

El resultado se genera en `dist/`.

## Vista previa del build

```sh
npm run preview
```

## Scripts disponibles

| Script | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor local de desarrollo |
| `npm run build` | Genera el sitio para producción |
| `npm run preview` | Sirve localmente el build generado |
| `npm run astro` | Ejecuta comandos de la CLI de Astro |

## Decisiones técnicas principales

- El sitio es una sola página (`/` y `/en/`) más los casos de proyecto (`/proyectos/<slug>`). Las rutas del sitio anterior (`/perfil`, `/experiencia`, `/proyectos`, `/certificaciones`, `/contacto`) redirigen a su sección en `astro.config.mjs`.
- Los componentes reutilizables se agrupan en `src/components/common` para evitar repetir botones, encabezados de sección, ventanas y logos de tecnologías.
- El contenido repetible se centraliza en archivos `.ts` dentro de `src/data`, lo que facilita agregar tecnologías, contactos, experiencias o proyectos sin tocar demasiado HTML.
- Las secciones grandes se mantienen en `src/components/sections` para que la página principal pueda componerse de bloques legibles.
- Las animaciones globales y utilidades transversales viven en `src/styles/global.css`; la lógica pequeña del cliente vive en `src/scripts/`, un archivo por interacción.
- El CV descargable se sirve desde `public/` con un PDF por idioma (`Kendall_Chacon_CV_2026_ES.pdf` y `Kendall_Chacon_CV_2026_EN.pdf`); cada página enlaza el de su idioma.
- El layout base define metadatos SEO, URL canónica, Open Graph y Twitter Card para todas las páginas.
- La navegación incluye una versión móvil para mejorar la experiencia responsive en pantallas pequeñas.
- Se priorizó una arquitectura estática simple: es la elección correcta para un portafolio personal, sin sobreingeniería ni dependencias innecesarias.