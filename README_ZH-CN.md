<h1 align="center">Vue Nuxt UI Admin Template</h1>

<p align="center">
  一个基于 Nuxt UI 的 Vue 后台起点，包含可折叠壳层、<br />
  标签页缓存与命令面板。
</p>

<p align="center">
  <a href="./README.md">English</a> · 简体中文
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
  <img src="./docs/preview.png" alt="Vue Nuxt UI Admin Template 预览" width="100%" />
</p>

## 分支

| 分支       | 用途                                 |
| ---------- | ------------------------------------ |
| `main`     | Nuxt UI 起点：App Shell + Home       |
| `showcase` | 旧的示例页面分支，尚未迁移到 Nuxt UI |

新项目使用 `main`。

## 包含内容

- **Nuxt UI 4** — 在纯 Vue + Vite 应用中使用无障碍组件与 Tailwind CSS 4
- **响应式壳层** — `USidebar`，持久化停靠位置、变体、折叠方式、宽度与展开状态
- **颜色模式** — 浅色 / 深色 / 跟随系统，本地持久化并与 Nuxt UI 同步
- **命令面板** — 按 `⌘K` / `Ctrl+K` 跳转页面、切换颜色模式或收起侧边栏
- **标签页缓存** — 打开的标签保留页面状态，支持拖拽排序，以及右键菜单（刷新、关闭、关闭其他、关闭左侧/右侧、关闭全部）
- **错误边界** — 页面级与应用级 fallback，避免白屏
- **环境校验** — 启动时用 Zod 校验应用名与 API 基础 URI
- **请求层** — ky 客户端，自动拆封统一响应信封，支持上传与下载
- **严格工具链** — type-aware Oxlint、Oxfmt、Husky 与 lint-staged

## 技术栈

| 领域   | 选择                                    |
| ------ | --------------------------------------- |
| 框架   | Vue 3.5 `<script setup>`、TypeScript 6  |
| 构建   | Vite 8                                  |
| UI     | Nuxt UI 4、Reka UI、Tailwind CSS 4      |
| 图标   | Iconify（`@iconify-json/lucide`）       |
| 路由   | Vue Router 5                            |
| 状态   | Pinia 4 + `pinia-plugin-persistedstate` |
| 工具库 | VueUse、Zod                             |
| 请求   | ky                                      |
| 质量   | Oxlint、Oxfmt、Husky、lint-staged       |

## 环境要求

- Node.js `^20.19.0 || >=22.12.0`
- pnpm 12+

## 快速开始

```bash
git clone git@github.com:rxxx979/vue-ts-template.git
cd vue-ts-template

pnpm install
cp .env.example .env
pnpm dev
```

打开 <http://localhost:5173>。

## 使用这个模板

```bash
npx tiged rxxx979/vue-ts-template my-app
cd my-app
git init
cp .env.example .env
pnpm install
pnpm dev
```

`tiged` 只会复制文件，不会携带原仓库的 Git 历史，所以需要自己初始化仓库。

如果在 `git init` 之前执行了 `pnpm install`，Husky 的 prepare 步骤会被跳过。`git init` 之后运行：

```bash
pnpm prepare
```

## 环境变量

复制示例文件：

```bash
cp .env.example .env
```

| 变量                | 默认值          | 说明           |
| ------------------- | --------------- | -------------- |
| `VITE_APP_NAME`     | `Nuxt UI Admin` | 应用默认名称   |
| `VITE_API_BASE_URI` | `/api`          | 请求层基础 URI |

`.env` 已被 Git 忽略，仓库只提供 `.env.example`。

环境变量在启动时由 Zod 校验。品牌文案从持久化的 app store 读取，初始值来自 `VITE_APP_NAME`。

## 页面

模板包含壳层、Home 与 NotFound fallback：

```text
/    Home
```

新增页面时，在 `src/router/routes.ts` 注册路由，并把页面放到 `src/pages/`。路由 `meta` 驱动侧边栏菜单与面包屑：

```ts
{
  path: "list",
  name: "ListPage",
  component: () => import("@/pages/ListPage.vue"),
  meta: { title: "列表", breadcrumb: "列表", icon: "i-lucide-list" },
}
```

不需要出现在标签栏和页面缓存中的路由，可设置 `meta.tab: false`。

## 脚本

| 命令               | 说明                   |
| ------------------ | ---------------------- |
| `pnpm dev`         | 启动开发服务器         |
| `pnpm build`       | 类型检查并构建生产产物 |
| `pnpm preview`     | 预览生产构建           |
| `pnpm lint`        | 运行 Oxlint            |
| `pnpm lint:fix`    | 运行 Oxlint 并自动修复 |
| `pnpm fmt`         | 使用 Oxfmt 格式化      |
| `pnpm fmt:check`   | 检查格式               |
| `pnpm lint:staged` | 手动运行 lint-staged   |

## 目录结构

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

- `components/layout/` — Nuxt UI 壳层：侧边栏、顶栏、标签栏、通知中心、命令面板、页脚与错误 fallback
- `components/appearance/` — 外观抽屉容器、三个 Tab 与共享的 Token 控件
- `composables/` — 路由加载、滚动恢复与颜色模式
- `lib/` — 外观 Token 与选项（`appearance/`）、持久化（`storage/`），以及请求、布局选项、环境变量、校验和标签缓存工具
- `stores/` — 持久化的应用、布局与外观设置，以及会话级标签页
- `router/routes.ts` — 路由表与页面元信息
- `index.html` — 挂载入口，并在首帧前应用持久化的颜色模式
- `.agents/skills/` — 通过 `skills-lock.json` 锁定的项目级 UI、交互与设计系统 skills

## 布局与颜色模式

侧边栏位置、变体、收起方式、宽度与展开状态由 `stores/layout.ts` 管理，并直接驱动 `USidebar`。应用名、副标题与显示项由 `stores/app.ts` 管理。`inset` 变体是带轻微抬升底色的无边框停靠皮肤；`sidebar` 是标准侧栏皮肤。整体布局只有两种方式：`docked`（Stick，贴边）和整体 `floating`（Float，浮动）。贴边时顶栏、内容平面和底栏都贴边铺满主区域，内容平面位于顶栏与底栏之间，没有圆角、外边框和阴影；侧栏样式只保留 `inset` 或 `sidebar`。整体浮动时顶栏 + 标签栈、侧栏、内容和底栏（显示时）都是圆角卡片，共同使用 `floatingGap`（默认 `1rem`，范围 `0.5`–`2rem`，在整体布局分组中显示为「卡片间距」）；侧栏自动使用浮动样式，侧栏样式设置隐藏。`floatingGap` 在贴边模式下不生效。内容留白是 `8`–`32px` 的滑杆，步进 `2px`。布局 Tab 顶部有「界面大小」预设（紧凑 / 标准 / 宽松），一次组合侧栏宽度、顶栏高度、内容留白和外观密度：紧凑为 14rem 侧栏 + 紧凑顶栏 + 16px 留白 + 紧凑密度，标准为默认值（16px 留白），宽松为 18rem 侧栏 + 标准顶栏 + 24px 留白 + 舒适密度。手动修改其中任一项后，大小会标记为「自定义」。`stickyHeader`（默认 `true`）控制顶栏滚动时是否固定，在顶栏分组中显示为「滚动时」。拖动侧栏边缘可以按 `0.25rem` 步进调整 `width`，单击仍会折叠侧栏。`menuDisplay` 控制侧栏菜单的显示方式：`text` 或 `icon-text`（默认）；侧栏收起时始终显示图标。纯图标栏使用侧栏收起按钮（或 ⌘B）。带有 `meta.navGroup` 的路由会变成可展开的侧栏分组；`/components` 是分组概览页，`/components/buttons` 和 `/components/forms` 提供按钮与表单示例页，`/components/buttons/icons` 是第三级嵌套示例。

侧边栏底部是账户菜单。未登录时进入本地演示登录页 `/login`，登录后返回原页面；登录后显示账号邮箱与退出登录入口。下拉中还包含外观抽屉入口和浅色、深色、跟随系统三种颜色模式；登录状态仅保存在 localStorage 中，当前没有认证 API。命令面板中同样提供这些模式选项。它封装 VueUse 的 `useColorMode`，并与 Nuxt UI 的 Vue 插件共用 `vueuse-color-scheme` 这个 localStorage 键，由插件切换 `<html>` 上的 `.dark`。顶栏保留移动端搜索按钮和一个当前为空的通知中心。`glass` 模式下，顶栏与标签栏合成一条紧贴主内容列顶部和左右两侧的玻璃栈，贴边时四角为直角，整体浮动时保留圆角；它位于主内容滚动容器内，内容会从下方穿过并被实际模糊。贴边时内容平面铺满顶栏与底栏之间的主区域，底栏是贴边表面条；整体浮动时内容与底栏是内缩的圆角卡片。外壳画布在亮色与暗色下都使用固定中性色；侧栏与内容平面仍会叠一层低对比主色染色，标准侧栏保持半透明表面，整体浮动中的侧栏卡片保持半透明玻璃。视觉主题使用 Nuxt UI 的设计 token，通用的运行时 Token 层见下一节。

使用侧边栏账户菜单中的 `外观与布局…`，或按 `⌥⌘T` / `Ctrl+Alt+T` 可以打开外观抽屉。

## 设计 Token

通用运行时 Token 定义在 `src/lib/appearance/tokens.ts`，由 `src/stores/appearance.ts` 持久化（localStorage 键为 `appearance`），并通过 `src/styles/tokens.css` 映射到 CSS。

| Token            | 可选值                                                                              | 默认值        |
| ---------------- | ----------------------------------------------------------------------------------- | ------------- |
| `palette`        | `neutral`、`blue`、`indigo`、`violet`、`emerald`、`cyan`、`amber`、`orange`、`rose` | `neutral`     |
| `primaryColor`   | `#rrggbb` 或 `null`                                                                 | `null`        |
| `surface`        | `{ hue: 0–360, strength: 0–1 }`                                                     | `250 / 0.15`  |
| `accent`         | `{ hue: 0–360, strength: 0–1 }`                                                     | `250 / 0.05`  |
| `radius`         | `0`–`1.25` rem                                                                      | `0.625` rem   |
| `border`         | `0`–`1`                                                                             | `0.4`         |
| `font`           | `geist`、`sans`、`serif`、`mono`                                                    | `geist`       |
| `fontSize`       | `14`–`17` px                                                                        | `16` px       |
| `density`        | `comfortable`、`compact`                                                            | `comfortable` |
| `motion`         | `full`、`reduced`、`auto`                                                           | `full`        |
| `motionDuration` | `80`–`800` ms                                                                       | `200` ms      |
| `motionEasing`   | `ease-out`、`ease-in-out`、`linear`、`spring`                                       | `ease-out`    |
| `pageTransition` | `fade`、`slide`、`scale`、`blur`、`flip`、`none`                                    | `slide`       |
| `tabTransition`  | `scale`、`fade`、`slide`、`none`                                                    | `scale`       |

色板映射到 Nuxt UI 的 `--ui-primary`；界面色调与强调色共同推导语义背景、文字与边框的色调，边框强度调整边框对比度。选择品牌色时，界面与强调色的色相也会跟随进入同一色系；一键风格保留该色相，只调整染色强度。字体映射到 `--font-sans`，密度调整 `--spacing`，动效 Token 驱动页面入场与标签动效。颜色选择器会设置 `primaryColor`，其浅色与深色色值会先按对比度归一化再提供给 `--ui-primary`，点击预设色板会清除该自定义色。外观抽屉分为 外观 / 布局 两个 Tab，底部固定恢复默认操作，可以实时编辑这些 Token、五种一键风格、侧边栏/内容区/顶栏布局、界面区块开关；同样的状态也可以通过 Pinia store 以编程方式修改：

```ts
const appearance = useAppearanceStore();
appearance.setPalette("blue");
appearance.setRadius(0.5);
```

`index.html` 包含一段很小的同步脚本，在首帧前恢复持久化的明暗模式，避免刷新时出现浅色闪烁；其余外观 Token 在 Vue 应用挂载后应用。

## KeepAlive

页面状态按已打开的标签缓存。应用壳层内的路由会自动成为标签（设置 `meta.tab: false` 的路由除外）。`src/lib/tab-cache.ts` 为每个标签创建具名包装组件，`Main.vue` 中的 `KeepAlive` 据此保留页面；关闭标签会移除对应缓存，标签栏也可以单独刷新某个标签，通过重新挂载页面生效。

页面缓存不需要额外的路由开关。最多保留 10 个标签、缓存 12 个视图。页面如果需要在每次重新激活时刷新数据，可在页面内使用 `onActivated`。

## 请求层

`src/lib/request.ts` 封装了一个 ky 客户端，使用配置的基础 URI、10 秒超时，并自动拆封统一响应信封。路径为相对路径且不能以 `/` 开头；在默认基础 URI 下，`projects` 会解析为 `/api/projects`。

```ts
import { get, post } from "@/lib/request";

const projects = await get<Project[]>("projects", { page: 1, pageSize: 20 });
const created = await post<Project>("projects", { name: "Demo" });
```

带 `{ code, data, message? }` 信封的响应会被自动拆封：`code === 0` 时返回 `data`，其他业务码抛出 `ApiError`，成功码由 `src/lib/request.ts` 中的 `SUCCESS_CODE` 定义。非 JSON 或不符合信封格式的响应保持原样，交给 ky 正常解析；非 2xx 响应抛出 ky 的 `HTTPError`。

另外还导出 `put`、`patch`、`del`、`upload` 和 `download`。`upload` 与 `download` 支持进度回调与 `AbortSignal`；`download` 返回文件 `Blob` 及从 `Content-Disposition` 解析出的文件名。已配置的 `client` 也会导出，可用于自定义 ky 请求。

## 错误处理

- `components/ErrorBoundary.vue` 捕获渲染错误，并提供随路由重置的能力
- `components/layout/PageError.vue` 保留 Layout 外壳并提供重试
- `components/layout/RootError.vue` 处理应用级错误
- `app.config.errorHandler` 与 `router.onError` 记录组件树之外的异常
- 环境变量在应用渲染前校验

## Git Hooks

- `.husky/pre-commit` 执行 `pnpm exec lint-staged`
- 暂存的 JS/TS/Vue 文件：`oxlint --fix` + `oxfmt --write`
- 暂存的 JSON/CSS/Markdown：`oxfmt --write`

没有 Git 仓库时，`prepare` 会跳过 Husky 安装。`git init` 后运行 `pnpm prepare` 即可。

## 贡献

欢迎提交 Issue 和 Pull Request。

提交 PR 前请先运行：

```bash
pnpm lint
pnpm fmt:check
pnpm build
```

## License

[MIT](./LICENSE) © 2026 [rxxx979](https://github.com/rxxx979)

## 致谢

使用 [Vue](https://vuejs.org)、[Vite](https://vite.dev)、[Nuxt UI](https://ui.nuxt.com)、[Tailwind CSS](https://tailwindcss.com)、[Reka UI](https://reka-ui.com)、[Pinia](https://pinia.vuejs.org)、[VueUse](https://vueuse.org) 和 [Geist](https://vercel.com/font) 构建。
