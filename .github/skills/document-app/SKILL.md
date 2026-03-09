---
name: document-app
description: "Generate comprehensive Markdown documentation for an application. USE FOR: documenting all features, architecture, services, pages, data models, and dev setup of a codebase; creating structured docs organized by context folders with a root index. DO NOT USE FOR: generating inline code comments; creating API reference from OpenAPI specs; single-file READMEs."
argument-hint: "Describe what to document and where to save (e.g., 'Document all features in /documentacao')"
---

# Document App — Full Markdown Documentation Generator

## When to Use

- User asks to document an entire application or codebase
- User wants structured documentation organized in folders by context
- User needs a root index file linking to all detail docs
- User asks for architecture, data model, feature, or setup documentation

## Procedure

## Important

Do not write describe the tech stack. It should be stack agnostic. Focus on the structure and content of the documentation, not the specific technologies used in the app. The goal is to create a comprehensive set of Markdown files that cover all aspects of the application in a clear and organized manner, regardless of the underlying tech stack.

### Phase 1 — Deep Codebase Exploration

Explore the codebase thoroughly BEFORE writing any documentation. Use parallel subagents for speed.

1. **Services & Data Model**: Read all service files. Extract every interface/type (fields + purpose), every method (signature + behavior), constants, and persistence strategy.
2. **Pages & Components**: For each page/component, read `.ts`, `.html`, and `.css`. Extract: purpose, CRUD operations, forms, modals, validations, lifecycle hooks, and service interactions.
3. **App Shell & Navigation**: Read root component, routes, config. Extract: routing structure, navigation UI, layout, theme, global styles.
4. **Infrastructure**: Read `package.json`, build config, test config. Extract: dependencies, scripts, framework version, test runner, formatting tools.

> Do NOT start writing docs until all exploration is complete. Incomplete exploration leads to gaps.

### Phase 2 — Plan Documentation Structure

Create a documentation tree organized by context. Adapt categories to the project:

```
<output-folder>/
├── README.md                    — Overview, purpose, feature summary, full index
├── arquitetura/                 — (or architecture/)
│   ├── visao-geral.md           — App type, framework, component tree, theme
│   ├── modelo-dados.md          — Interfaces, relationships diagram, persistence
│   └── navegacao.md             — Routes, navigation UI, URL params
├── servicos/                    — (or services/)
│   └── <service-name>.md        — Methods table, constants, business rules
├── paginas/                     — (or pages/)
│   └── <page-name>.md           — Features, forms, validations, service calls, layout
├── funcionalidades/             — (or features/)
│   └── <feature-name>.md        — Cross-cutting features spanning multiple pages
└── desenvolvimento/             — (or development/)
    ├── setup.md                 — Install, scripts, dependencies, project structure
    └── convencoes.md            — Code conventions, formatting, testing approach
```

**Rules for structure:**
- One file per logical unit (service, page, cross-cutting feature)
- Folder names match the context domain, not file names
- README.md is the entry point with links to ALL other docs
- Use the same language as the app's UI (Portuguese for PT apps, English otherwise)

### Phase 3 — Write Documentation

For each file, follow these content guidelines:

#### README.md (Root Index)
- App purpose in 2-3 sentences
- Bullet list of main features
- Full index with relative links to every other doc file
- Project folder structure overview

#### Architecture Docs
- **Overview**: App type (SPA/SSR/etc), framework, component tree (ASCII), theme/design system, persistence strategy
- **Data Model**: Every interface with field table, ASCII relationship diagram, ID schemes, storage keys
- **Navigation**: Route table, nav UI description, parameter passing patterns, flow diagrams

#### Service Docs
- Method table: name | params | return | description
- Constants with values and purpose
- Business rules as numbered list with clear enforcement descriptions
- Data flow diagram (ASCII: Component → Service → Storage)

#### Page Docs
- Feature list with sub-sections
- Form field tables: field | type | required | description
- Validation rules table
- Service interaction table: operation | method called
- ASCII layout sketch
- Source file table

#### Feature Docs (Cross-Cutting)
- Purpose and use case
- Step-by-step user flow (numbered or ASCII flowchart)
- Comparison tables when multiple related operations exist
- Practical examples with before/after state

#### Development Docs
- **Setup**: Prerequisites, install commands, npm scripts table, dependency tables (prod + dev), directory tree
- **Conventions**: Component patterns, form approach, styling system, formatting config, test framework + examples

### Phase 4 — Create Files

1. Create the root README.md first
2. Create folder docs in parallel batches (architecture, then services+pages, then features+dev)
3. Verify all files exist by listing every subdirectory

### Phase 5 — Verify

- List all created files and confirm count matches plan
- Verify every link in README.md points to an existing file
- Cross-check: every service method should appear in at least one doc
- Cross-check: every page component should have its own doc file

## Quality Checklist

- [ ] Every interface/type documented with field table
- [ ] Every service method documented with signature and behavior
- [ ] Every page has form fields, validations, and service interactions
- [ ] ASCII diagrams for data relationships and layouts
- [ ] Root README links to ALL other docs (no orphan files)
- [ ] Consistent language throughout (match app UI language)
- [ ] No placeholder text or TODOs left behind
