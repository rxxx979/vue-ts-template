<h1 align="center">Vue Nuxt UI Admin Template</h1>

<p align="center">
  A focused Vue admin starter built on Nuxt UI,<br />
  with a collapsible app shell, tab caching and a command palette.
</p>

<p align="center">
  English · <a href="./README_ZH-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg" /></a>
  <img alt="Vue 3" src="https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white" />
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="Nuxt UI" src="https://img.shields.io/badge/Nuxt_UI-4-00DC82" />
</p>

<p align="center">
  <img src="./docs/preview.png" alt="Vue Nuxt UI Admin Template preview" width="100%" />
</p>

## Branches

| Branch     | Purpose                                        |
| ---------- | ---------------------------------------------- |
| `main`     | Nuxt UI starter: app shell + Home              |
| `showcase` | Legacy demo pages; not yet migrated to Nuxt UI |

Use `main` when starting a new app.

## What is included

- **Nuxt UI 4** — accessible components and Tailwind CSS 4 utilities, used in a plain Vue + Vite app
- **Responsive shell** — `USidebar` with persisted position, variant, collapse mode, width and open state
- **Color mode** — light / dark / system, stored locally and synchronized with Nuxt UI
- **Command palette** — press `⌘K` / `Ctrl+K` to jump to pages, switch color mode or toggle the sidebar
- **Tab caching** — opened tabs preserve page state and support drag reordering and a right-click context menu (refresh, close, close others, close left/right, close all)
- **Error boundaries** — page and application fallbacks instead of a blank screen
- **Validated environment** — app name and API base URI are checked at startup
- **Request layer** — ky client with envelope unwrapping plus upload/download helpers
- **Strict tooling** — type-aware Oxlint, Oxfmt, Husky and lint-staged

## Tech Stack

| Area      | Choice                                     |
| --------- | ------------------------------------------ |
| Framework | Vue 3.5 `<script setup>`, TypeScript 6     |
| Build     | Vite 8                                     |
| UI        | Nuxt UI 4, Reka UI, Tailwind CSS 4         |
| Icons     | Iconify (`@iconify-json/lucide`)           |
| Routing   | Vue Router 5                               |
| State     | Pinia 4 with `pinia-plugin-persistedstate` |
| Utilities | VueUse, Zod                                |
| Requests  | ky                                         |
| Quality   | Oxlint, Oxfmt, Husky, lint-staged          |

## Requirements

- Node.js `^20.19.0 || >=22.12.0`
- pnpm 12+

## Quick Start

```bash
git clone git@github.com:rxxx979/vue-ts-template.git
cd vue-ts-template

pnpm install
cp .env.example .env
pnpm dev
```

Open <http://localhost:5173>.

## Use This Template

```bash
npx tiged rxxx979/vue-ts-template my-app
cd my-app
git init
cp .env.example .env
pnpm install
pnpm dev
```

`tiged` copies files without Git history, so initialize a new repository yourself.

If you run `pnpm install` before `git init`, the Husky prepare step is skipped. After `git init`, run:

```bash
pnpm prepare
```

## Environment Variables

Copy the example file:

```bash
cp .env.example .env
```

| Variable            | Default         | Description                        |
| ------------------- | --------------- | ---------------------------------- |
| `VITE_APP_NAME`     | `Nuxt UI Admin` | Default application name           |
| `VITE_API_BASE_URI` | `/api`          | Base URI used by the request layer |

`.env` is ignored by Git. The template ships with `.env.example` only.

Environment values are validated at startup with Zod. Brand text is read from the persisted app store, which starts from `VITE_APP_NAME`.

## Pages

The starter ships with the shell, Home and a NotFound fallback:

```text
/    Home
```

Add routes in `src/router/routes.ts` and place screens in `src/pages/`. Route `meta` drives the sidebar menu and breadcrumbs:

```ts
{
  path: "list",
  name: "ListPage",
  component: () => import("@/pages/ListPage.vue"),
  meta: { title: "List", breadcrumb: "List", icon: "i-lucide-list" },
}
```

Set `meta.tab: false` for routes that should stay out of the tab bar and page cache.

## Scripts

| Command            | Description                         |
| ------------------ | ----------------------------------- |
| `pnpm dev`         | Start the development server        |
| `pnpm build`       | Type-check and build for production |
| `pnpm preview`     | Preview the production build        |
| `pnpm lint`        | Run Oxlint                          |
| `pnpm lint:fix`    | Run Oxlint with automatic fixes     |
| `pnpm fmt`         | Format with Oxfmt                   |
| `pnpm fmt:check`   | Check formatting                    |
| `pnpm lint:staged` | Run lint-staged manually            |

## Project Structure

```text
src/
├── App.vue
├── main.ts
├── router/
│   ├── routes.ts
│   ├── index.ts
│   └── navigation.ts
├── pages/
│   ├── Home.vue
│   └── NotFound.vue
├── components/
│   ├── layout/
│   └── ErrorBoundary.vue
├── composables/
├── lib/
│   ├── appearance/
│   └── storage/
├── stores/
└── styles/
```

- `components/layout/` — Nuxt UI shell: sidebar, header, tabs bar, notification center, command palette, footer and error fallbacks
- `components/appearance/` — appearance slideover shell, its three tabs and shared token controls
- `composables/` — route loading, scroll restoration and color mode helpers
- `lib/` — appearance tokens and options (`appearance/`), persistence (`storage/`), plus request, layout options, environment, validation and tab-cache helpers
- `stores/` — persisted app, layout and appearance settings plus session-scoped tabs
- `router/routes.ts` — route table and page metadata
- `index.html` — mounts the app and applies the persisted color mode before first paint
- `.agents/skills/` — project-level UI, interaction and design-system skills locked by `skills-lock.json`

## Layout and Color Mode

Sidebar position, variant, collapse mode, width and open state live in `stores/layout.ts` and are wired to `USidebar`. App name, tagline and section visibility live in `stores/app.ts`. The `inset` variant is a borderless docked skin with a subtle elevated tint; `sidebar` is the standard sidebar skin. There are only two shell layouts: `docked` (Stick) and overall `floating` (Float). In docked mode the header, content sheet and footer are edge-to-edge, with the content plane between the chrome and footer and no outer radius, border or shadow; the sidebar variant is limited to `inset` or `sidebar`. In floating mode the header + tabs stack, aside, content and footer (when shown) are rounded cards sharing `floatingGap` (default `1rem`, range `0.5`–`2rem`, shown as 卡片间距 in the overall layout section); the aside is forced to the floating skin and the variant control is hidden. `floatingGap` has no effect in docked mode. Content padding is a `8`–`32px` slider in `2px` steps. The Layout tab starts with three interface size presets (紧凑 / 标准 / 宽松) that combine sidebar width, header height, content padding and the appearance density; compact uses a 14rem sidebar, compact header, 16px padding and compact density, standard uses the defaults (16px padding), and relaxed uses an 18rem sidebar, standard header, 24px padding and comfortable density. Manually changing any of those fields marks the size as 自定义. `stickyHeader` (default `true`) controls whether the chrome stays pinned while scrolling and is shown as 滚动时 under 顶栏. Drag the sidebar edge to adjust `width` in `0.25rem` steps; a plain click still collapses the sidebar. `menuDisplay` controls sidebar menu items: `text` or `icon-text` (default); collapsed sidebars always show icons. Use the sidebar collapse toggle (or ⌘B) for the icon-only rail. Routes marked with `meta.navGroup` become expandable sidebar groups; `/components` is the group overview, `/components/buttons` and `/components/forms` provide the button and form examples, and `/components/buttons/icons` is a third-level nested example.

The sidebar footer hosts the account menu. Logged out, it links to the local demo login page at `/login` and returns to the current page after login; logged in, it shows the account email and a logout action. Its dropdown also contains the appearance slideover entry and the light, dark and system color mode options. Login state is stored in localStorage for the demo, with no auth API yet. The same modes are available in the command palette. It wraps VueUse's `useColorMode` and shares the `vueuse-color-scheme` localStorage key with Nuxt UI's Vue plugin, which toggles `.dark` on `<html>`. The header keeps the mobile search button and a notification center that is currently empty. In glass mode, the header and tabs bar share one full-bleed glass stack flush with the top and both sides of the main column, with square corners when docked and rounded corners in overall floating; it sits inside the main scroll container, so content passes underneath and is actually blurred. In docked mode, the content sheet fills the main column edge-to-edge and the footer is a docked surface bar; in overall floating mode, the content and footer become rounded cards inset by the shell gap. The shell canvas uses a fixed neutral color in both modes; the aside and content plane still receive low-contrast primary tints, while the standard sidebar keeps its translucent surface and the floating aside card stays translucent. Nuxt UI design tokens drive the visual theme, and the generic runtime token layer is described below.

Use the `外观与布局…` item in the sidebar account menu or `⌥⌘T` / `Ctrl+Alt+T` to open the appearance slideover.

## Design Tokens

Generic runtime tokens are defined in `src/lib/appearance/tokens.ts`, persisted by `src/stores/appearance.ts` (localStorage key `appearance`) and mapped to CSS in `src/styles/tokens.css`.

| Token            | Values                                                                              | Default       |
| ---------------- | ----------------------------------------------------------------------------------- | ------------- |
| `palette`        | `neutral`, `blue`, `indigo`, `violet`, `emerald`, `cyan`, `amber`, `orange`, `rose` | `neutral`     |
| `primaryColor`   | `#rrggbb` or `null`                                                                 | `null`        |
| `surface`        | `{ hue: 0–360, strength: 0–1 }`                                                     | `250 / 0.15`  |
| `accent`         | `{ hue: 0–360, strength: 0–1 }`                                                     | `250 / 0.05`  |
| `radius`         | `0`–`1.25` rem                                                                      | `0.625` rem   |
| `border`         | `0`–`1`                                                                             | `0.4`         |
| `font`           | `geist`, `sans`, `serif`, `mono`                                                    | `geist`       |
| `fontSize`       | `14`–`17` px                                                                        | `16` px       |
| `density`        | `comfortable`, `compact`                                                            | `comfortable` |
| `motion`         | `full`, `reduced`, `auto`                                                           | `full`        |
| `motionDuration` | `80`–`800` ms                                                                       | `200` ms      |
| `motionEasing`   | `ease-out`, `ease-in-out`, `linear`, `spring`                                       | `ease-out`    |
| `pageTransition` | `fade`, `slide`, `scale`, `blur`, `flip`, `none`                                    | `slide`       |
| `tabTransition`  | `scale`, `fade`, `slide`, `none`                                                    | `scale`       |

Palette maps to Nuxt UI's `--ui-primary`; surface/accent derive the semantic background, text and border tints together, and border strength adjusts border contrast. The selected brand color also moves the neutral surface and accent hues into its color family; style presets keep that hue and only adjust tint strength. Font maps to `--font-sans`, density adjusts `--spacing`, and motion tokens drive page transitions and tab motion. The color picker sets `primaryColor`; its light and dark variants are normalized for contrast before feeding `--ui-primary`, and selecting a preset palette clears it. The appearance slideover is split into 外观 / 布局 tabs, with reset actions fixed in the footer. It exposes all of these tokens, five style presets, sidebar/content/header layout options and section visibility toggles. The same state is available programmatically through the Pinia store:

```ts
const appearance = useAppearanceStore();
appearance.setPalette("blue");
appearance.setRadius(0.5);
```

`index.html` contains a small synchronous script that restores the persisted light/dark preference before first paint, avoiding a flash of light mode on reload. Other appearance tokens are applied once the Vue app mounts.

## KeepAlive

Page state is cached per open tab. Routes rendered inside the app shell become tabs automatically unless they set `meta.tab: false`. `src/lib/tab-cache.ts` creates a named wrapper for each tab so `KeepAlive` in `Main.vue` preserves the page; closing a tab drops its cache, and the tab bar can refresh one tab by remounting it.

No extra route flag is required for caching. Up to 10 tabs and 12 cached views are kept. Use `onActivated` inside a page when it should refresh data each time the tab is revisited.

## Request Layer

`src/lib/request.ts` wraps a ky client with the configured base URI, a 10-second timeout and automatic envelope unwrapping. Paths are relative and must not start with `/`; with the default base URI, `projects` resolves to `/api/projects`.

```ts
import { get, post } from "@/lib/request";

const projects = await get<Project[]>("projects", { page: 1, pageSize: 20 });
const created = await post<Project>("projects", { name: "Demo" });
```

Responses with `{ code, data, message? }` are unwrapped: `code === 0` resolves to `data`, while any other code throws `ApiError`. The success code is defined by `SUCCESS_CODE` in `src/lib/request.ts`. Responses that are not JSON or do not match the envelope are left untouched for ky's normal body parsing, and non-2xx responses throw ky's `HTTPError`.

`put`, `patch`, `del`, `upload` and `download` are also exported. `upload` and `download` accept progress callbacks and an `AbortSignal`; `download` returns the file `Blob` and the filename parsed from `Content-Disposition`. The configured `client` is exported for custom ky requests.

## Error Handling

- `components/ErrorBoundary.vue` catches render errors and offers a reset key for navigation
- `components/layout/PageError.vue` keeps the layout shell and offers a retry
- `components/layout/RootError.vue` covers application-level failures
- `app.config.errorHandler` and `router.onError` log failures outside the component tree
- environment variables are validated before the app renders

## Git Hooks

- `.husky/pre-commit` runs `pnpm exec lint-staged`
- Staged JS/TS/Vue files: `oxlint --fix` + `oxfmt --write`
- Staged JSON/CSS/Markdown: `oxfmt --write`

Without a Git repository the `prepare` script skips Husky installation. Run `pnpm prepare` after `git init`.

## Contributing

Issues and pull requests are welcome.

Before opening a PR, please run:

```bash
pnpm lint
pnpm fmt:check
pnpm build
```

## License

[MIT](./LICENSE) © 2026 [rxxx979](https://github.com/rxxx979)

## Acknowledgements

Built with [Vue](https://vuejs.org), [Vite](https://vite.dev), [Nuxt UI](https://ui.nuxt.com), [Tailwind CSS](https://tailwindcss.com), [Reka UI](https://reka-ui.com), [Pinia](https://pinia.vuejs.org), [VueUse](https://vueuse.org) and [Geist](https://vercel.com/font).
