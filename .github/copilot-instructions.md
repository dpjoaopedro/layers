# Copilot Instructions — layer-app

## Architecture Overview

Angular 21 SPA for configuring financial product/indexer parametrization with named profiles.
No backend — all state lives in-memory and is persisted to `localStorage` via `LayerService`.

**Navigation model:** No router outlet or route definitions (`app.routes.ts` is empty).
Tab switching is done via component properties (`activeTab` on `App`, `activeSubTab` on `LayerConfigComponent` and `LayerParamComponent`).

**Component tree:**
```
App (activeTab: 'config' | 'param')
├── LayerConfigComponent  (activeSubTab: 'cadastro' | 'config')
│   └── LayerCadastrosComponent        — product/indexer/link CRUD
└── LayerParamComponent   (activeSubTab: 'list' | 'param')
    └── LayerParamListComponent         — list + bulk-apply modal
```

All pages are under `src/app/pages/`. The single service is `src/app/services/layer.service.ts`.

## Data Model & Service (`LayerService`)

All interfaces are defined in `layer.service.ts` — import them from there, not inline.

Key domain concepts:
- **Product** + **Indexer** form a context key (e.g. `NDF Commodity` + `USDBRL`).
- **Config** (`LayerConfig`): per-product endpoint, aggregator field, and field definitions.
- **Profile** (`LayerProfile`): named set of parametrization blocks for a `(product, indexer)` context. IDs follow the pattern `${product}_${indexer}_${profileName}`.
- **Parameterization** (`LayerParameterization`): active profile selection + current blocks for a `(product, indexer)` pair.
- **Fixed profiles**: exactly 3 per context — `'Default'`, `'Alta Vol'`, `'After Market'` (from `LayerService.FIXED_PROFILES`). Max 3 profiles per context is enforced in `saveProfile()`.

`ensureDefaultProfiles(product, indexer)` must be called before reading profiles for a context.
After any mutation, components call `loadData()` manually — there are no signals or subjects.

`localStorage` keys: `layer_configs`, `layer_profiles`, `layer_parameterizations`, `layer_products`, `layer_indexers`, `layer_product_indexers`.

## Developer Workflows

```bash
npm start        # ng serve → http://localhost:4200
npm test         # ng test  (Vitest, not Karma/Jest)
npm run build    # production build → dist/
```

**Test runner is Vitest** — spec files use Vitest APIs. `jsdom` is the test environment.

## Conventions

- **Standalone components** only — no `NgModule`. Always add imports to the component's `imports` array.
- **Reactive Forms** (`ReactiveFormsModule`) for all forms; `FormsModule` only for simple `ngModel` bindings (e.g. filter inputs).
- **Tailwind CSS v4** via PostCSS (`@tailwindcss/postcss`). Dark theme: `bg-neutral-900` base, `bg-neutral-800` panels.
- **Prettier**: `singleQuote: true`, `printWidth: 100`, Angular HTML parser for templates.
- Component files: `.html`, `.css`, `.ts`, `.spec.ts` — always use `templateUrl`/`styleUrl` (not inline).
- New pages go in `src/app/pages/<feature>/`; new shared services in `src/app/services/`.

## Key Files

| File | Purpose |
|------|---------|
| [src/app/services/layer.service.ts](src/app/services/layer.service.ts) | All interfaces + single data service |
| [src/app/app.ts](src/app/app.ts) | Root component, top-level tab state |
| [src/app/app.html](src/app/app.html) | Two-tab shell layout |
| [src/app/pages/layer-param/layer-param.component.ts](src/app/pages/layer-param/layer-param.component.ts) | Most complex page: profile management, form arrays, subscriptions |
