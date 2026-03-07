# Arquitetura — Visão Geral

## Tipo de Aplicação

O Layer App é uma **SPA (Single Page Application)** construída com **Angular 21** usando exclusivamente **standalone components** (sem `NgModule`).

Não existe backend — toda a persistência é feita via `localStorage` do navegador, gerenciada por um único serviço (`LayerService`).

---

## Componentes Standalone

Todos os componentes utilizam a API standalone do Angular 21:

```typescript
@Component({
  selector: 'app-example',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './example.component.html',
  styleUrl: './example.component.css',
})
```

- Sem `NgModule` em nenhum lugar do projeto
- Dependências importadas diretamente no array `imports` de cada componente
- `ReactiveFormsModule` para formulários complexos
- `FormsModule` apenas para bindings simples com `ngModel`

---

## Árvore de Componentes

```
AppComponent (shell: sidebar + router-outlet)
│
├── /cadastros → LayerCadastrosComponent
│     CRUD de produtos, indexadores e vínculos
│
├── /config → LayerConfigComponent
│     Configuração de endpoint, campos e agregador por produto
│
├── /parametrizacoes → LayerParamListComponent
│     Dashboard com listagem + modal de aplicação em massa
│
└── /parametrizacao → LayerParamComponent
      Editor completo de parametrização com perfis e modais
```

---

## Tema Visual

O app utiliza um tema **dark monocromático** com acento laranja:

| Variável CSS | Valor | Uso |
|-------------|-------|-----|
| `--color-bb-bg` | `#0a0a0a` | Fundo geral |
| `--color-bb-panel` | `#111` | Painéis laterais |
| `--color-bb-surface` | `#1a1a1a` | Superfícies elevadas |
| `--color-bb-border` | `#2a2a2a` | Bordas |
| `--color-bb-accent` | `#ff8c00` | Cor de destaque (laranja) |
| `--color-bb-text` | `#e0e0e0` | Texto principal |
| `--color-bb-text-muted` | `#555` | Texto secundário |

### Cores Semânticas

| Variável | Cor | Uso |
|----------|-----|-----|
| `--color-bb-cyan` | Ciano | Elementos informativos (ex: nome do indexador) |
| `--color-bb-success` | `#22c55e` | Sucesso / confirmação |
| `--color-bb-error` | Vermelho | Erros de validação |
| `--color-bb-warning` | Amarelo | Avisos |

### Tipografia

- **Família:** Consolas → Fira Code → Roboto Mono (fallback monospace)
- **Tamanho base:** 13px
- **Line-height:** 1.4

### Scrollbar Customizada

Scrollbar fina com cores escuras (`#333` thumb / `#111` track), consistente com o tema dark.

---

## Persistência

Todo o estado da aplicação é armazenado em `localStorage` com 6 chaves JSON:

| Chave | Conteúdo |
|-------|----------|
| `layer_products` | Lista de produtos |
| `layer_indexers` | Lista de indexadores |
| `layer_product_indexers` | Vínculos produto-indexador |
| `layer_configs` | Configurações por produto |
| `layer_profiles` | Perfis de parametrização |
| `layer_parameterizations` | Parametrizações ativas |

Toda mutação (create/update) no `LayerService` chama `saveToStorage()` automaticamente, garantindo persistência imediata.

---

## Dependências Principais

| Pacote | Versão | Papel |
|--------|--------|-------|
| `@angular/core` | ^21.2.0 | Framework principal |
| `@angular/router` | ^21.2.0 | Navegação por rotas |
| `@angular/forms` | ^21.2.0 | Reactive Forms + FormsModule |
| `rxjs` | ~7.8.0 | Observables e subscriptions |
| `@tailwindcss/postcss` | ^4.1.12 | Tailwind CSS v4 via PostCSS |
| `typescript` | ~5.9.2 | Compilador TypeScript |

---

## Arquivos-Fonte Relevantes

| Arquivo | Papel |
|---------|-------|
| `src/app/app.ts` | Componente raiz (shell) |
| `src/app/app.html` | Template do shell (sidebar + outlet) |
| `src/app/app.config.ts` | Configuração de providers |
| `src/app/app.routes.ts` | Definição de rotas |
| `src/app/services/layer.service.ts` | Serviço único com interfaces e lógica |
| `src/styles.css` | Tema global Tailwind + CSS custom properties |
