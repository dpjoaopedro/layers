# Desenvolvimento — Setup & Scripts

## Pré-requisitos

| Ferramenta | Versão Mínima |
|-----------|---------------|
| Node.js | 18+ (recomendado: 20+) |
| npm | 9+ |

---

## Instalação

```bash
# Clonar o repositório
git clone <repo-url>
cd layer-app

# Instalar dependências
npm install
```

---

## Scripts npm

| Comando | Descrição | Detalhes |
|---------|-----------|---------|
| `npm start` | Servidor de desenvolvimento | `ng serve` → http://localhost:4200 |
| `npm test` | Executar testes | `ng test` (Vitest + jsdom) |
| `npm run build` | Build de produção | `ng build` → `dist/` |
| `npm run watch` | Build em modo watch | `ng build --watch --configuration development` |

---

## Servidor de Desenvolvimento

```bash
npm start
```

- Inicia o `ng serve` na porta **4200**
- Hot-reload automático ao salvar arquivos
- Acessível em http://localhost:4200
- A rota padrão redireciona para `/parametrizacoes`

---

## Testes

```bash
npm test
```

- **Runner:** Vitest (não Karma/Jest)
- **Ambiente:** jsdom (simulação de DOM no Node.js)
- **Arquivos:** `*.spec.ts` ao lado dos componentes
- **Formato:** APIs do Vitest (`describe`, `it`, `expect`)

### Arquivos de Teste Existentes

| Arquivo | Componente Testado |
|---------|-------------------|
| `src/app/app.spec.ts` | AppComponent |
| `src/app/pages/layer-cadastros/layer-cadastros.component.spec.ts` | LayerCadastrosComponent |
| `src/app/pages/layer-param-list/layer-param-list.component.spec.ts` | LayerParamListComponent |

---

## Build de Produção

```bash
npm run build
```

- **Builder:** `@angular/build:application` (Angular 21)
- **Output:** `dist/`
- **Orçamento de tamanho:**
  - Bundle inicial: warning 500kB / erro 1MB
  - Estilos de componentes: warning 4kB / erro 8kB
- **Otimizações:** minificação, tree-shaking, AOT compilation

---

## Dependências Principais

### Produção

| Pacote | Versão | Propósito |
|--------|--------|-----------|
| `@angular/core` | ^21.2.0 | Framework Angular |
| `@angular/router` | ^21.2.0 | Roteamento |
| `@angular/forms` | ^21.2.0 | Reactive Forms / FormsModule |
| `@angular/common` | ^21.2.0 | Diretivas comuns (ngIf, ngFor, etc.) |
| `@angular/platform-browser` | ^21.2.0 | Plataforma browser |
| `rxjs` | ~7.8.0 | Programação reativa |
| `tslib` | ^2.3.0 | Helpers TypeScript |

### Desenvolvimento

| Pacote | Versão | Propósito |
|--------|--------|-----------|
| `@angular/cli` | ^21.2.0 | CLI do Angular |
| `@angular/build` | ^21.2.0 | Builder para `ng build`/`ng serve` |
| `typescript` | ~5.9.2 | Compilador TypeScript |
| `@tailwindcss/postcss` | ^4.1.12 | Tailwind CSS v4 via PostCSS |
| `vitest` | ^4.0.8 | Framework de testes unitários |
| `jsdom` | ^28.0.0 | Ambiente DOM para testes |
| `prettier` | ^3.8.1 | Formatador de código |

---

## Configuração de TypeScript

### tsconfig.json (Base)

| Opção | Valor |
|-------|-------|
| `target` | ES2022 |
| `module` | ES2022 |
| `strict` | true |
| `forceConsistentCasingInFileNames` | true |
| `experimentalDecorators` | true |

### tsconfig.app.json (Aplicação)

Estende `tsconfig.json` com:
- `outDir: ./out-tsc/app`
- Inclui `src/**/*.ts`

### tsconfig.spec.json (Testes)

Estende `tsconfig.json` com configurações para testes Vitest.

---

## Estrutura de Diretórios

```
layer-app/
├── angular.json            — Configuração do Angular CLI
├── package.json            — Dependências e scripts
├── tsconfig.json           — Config base TypeScript
├── tsconfig.app.json       — Config TypeScript para app
├── tsconfig.spec.json      — Config TypeScript para testes
├── public/                 — Assets estáticos (copiados para dist/)
├── src/
│   ├── index.html          — HTML entry point
│   ├── main.ts             — Bootstrap da aplicação
│   ├── styles.css          — Estilos globais + tema Tailwind
│   └── app/                — Código da aplicação
│       ├── app.ts          — Componente raiz
│       ├── app.html        — Template do shell
│       ├── app.css         — Estilos da sidebar
│       ├── app.config.ts   — Providers (router, error handling)
│       ├── app.routes.ts   — Definição de rotas
│       ├── pages/          — Componentes de página
│       └── services/       — Serviços da aplicação
└── documentacao/           — Esta documentação
```
