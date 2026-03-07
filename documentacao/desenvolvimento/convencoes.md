# Desenvolvimento — Convenções

## Componentes

### Standalone Only

Todos os componentes são **standalone** — não existem `NgModule` no projeto.

```typescript
@Component({
  selector: 'app-example',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './example.component.html',
  styleUrl: './example.component.css',
})
export class ExampleComponent { }
```

### Estrutura de Arquivos

Cada componente tem 4 arquivos separados:

```
component-name/
├── component-name.component.ts        — Classe do componente
├── component-name.component.html      — Template (templateUrl)
├── component-name.component.css       — Estilos (styleUrl)
└── component-name.component.spec.ts   — Testes unitários
```

> Sempre usar `templateUrl` e `styleUrl` — nunca templates/estilos inline.

### Localização

| Tipo | Diretório |
|------|-----------|
| Páginas | `src/app/pages/<feature>/` |
| Serviços | `src/app/services/` |

---

## Formulários

### Reactive Forms (padrão)

Formulários complexos utilizam `ReactiveFormsModule`:

```typescript
import { ReactiveFormsModule, FormGroup, FormControl, FormArray, Validators } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  // ...
})
export class MyComponent {
  form = new FormGroup({
    name: new FormControl('', Validators.required),
    items: new FormArray([]),
  });
}
```

### FormsModule (exceção)

Usado apenas para bindings simples com `ngModel` (ex: campos de filtro/busca):

```html
<input [(ngModel)]="filterText" placeholder="Buscar..." />
```

---

## Estilização

### Tailwind CSS v4

O projeto usa **Tailwind CSS v4** integrado via PostCSS (`@tailwindcss/postcss`).

Configuração em `src/styles.css`:
```css
@import 'tailwindcss';

@theme {
  --color-bb-bg: #0a0a0a;
  --color-bb-panel: #111;
  --color-bb-surface: #1a1a1a;
  --color-bb-border: #2a2a2a;
  --color-bb-accent: #ff8c00;
  --color-bb-text: #e0e0e0;
  --color-bb-text-muted: #555;
  /* ... */
}
```

### Convenções de Estilo

- **Tema dark** por padrão — sem suporte a light mode
- Fundo base: `bg-neutral-900`; painéis: `bg-neutral-800`
- Acento principal: laranja `#ff8c00`
- Estilização **100% via classes Tailwind** nos templates — arquivos `.css` dos componentes ficam vazios
- Responsividade: `grid-cols-1` mobile → `lg:grid-cols-X` desktop
- CSS custom properties prefixadas com `--bb-` ou `--color-bb-`

---

## Prettier

Configuração em `package.json`:

| Opção | Valor |
|-------|-------|
| `singleQuote` | `true` |
| `printWidth` | `100` |
| HTML parser | Angular |

---

## Testes

### Framework: Vitest

O projeto usa **Vitest** (não Karma nem Jest) como test runner.

| Configuração | Valor |
|-------------|-------|
| Runner | Vitest 4.x |
| Ambiente DOM | jsdom 28.x |
| Arquivos | `*.spec.ts` |

### Exemplo de Teste

```typescript
import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { MyComponent } from './my.component';

describe('MyComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({
      imports: [MyComponent],
    });
    const fixture = TestBed.createComponent(MyComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
```

---

## Tipos e Interfaces

Todas as interfaces do domínio são definidas em `src/app/services/layer.service.ts`. Importar de lá — nunca redefinir inline:

```typescript
import { LayerProduct, LayerConfig, LayerProfile } from '../../services/layer.service';
```

---

## Persistência

- **Sem backend** — todo estado em `localStorage`
- Após mutações, componentes chamam `loadData()` manualmente para atualizar a UI
- Não há signals, subjects ou state management reativo entre componentes

---

## Padrões de Código

| Prática | Convenção |
|---------|-----------|
| Imports | Sempre explícitos no array `imports` do componente |
| IDs | Gerados via `Date.now().toString()` para entidades novas |
| Nomes de produto/indexador | Usados como chave em configs e parametrizações (não IDs) |
| Refresh de dados | `loadData()` manual após mutações |
| Formulários | Reactive Forms com `FormGroup`/`FormArray`/`FormControl` |
| Validação | `Validators.required` + validadores customizados (ex: `overlapValidator`) |
