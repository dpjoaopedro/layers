# Arquitetura — Navegação

## Estrutura de Navegação

O app utiliza o **Angular Router** com navegação baseada em URL. A sidebar fixa à esquerda fornece links para as principais seções.

---

## Rotas Definidas

Definidas em `src/app/app.routes.ts`:

| Rota | Componente | Descrição |
|------|-----------|-----------|
| `/` | — | Redireciona para `/parametrizacoes` |
| `/cadastros` | `LayerCadastrosComponent` | CRUD de produtos, indexadores e vínculos |
| `/config` | `LayerConfigComponent` | Configuração por produto |
| `/parametrizacoes` | `LayerParamListComponent` | Lista/dashboard de parametrizações |
| `/parametrizacao` | `LayerParamComponent` | Editor de parametrização |

> A rota raiz (`''`) faz redirect para `/parametrizacoes`, que é a página principal.

---

## Sidebar

O componente raiz (`AppComponent`) renderiza uma **sidebar fixa** à esquerda com 48px de largura:

```
┌──────┬──────────────────────────────────┐
│ Logo │                                  │
│      │                                  │
│ 📋   │      <router-outlet>             │
│ ⚙️   │      (conteúdo da página)        │
│ 📊   │                                  │
│      │                                  │
│ v1.0 │                                  │
└──────┴──────────────────────────────────┘
```

### Itens da Sidebar

| Ícone | Rota | Página |
|-------|------|--------|
| 📋 | `/cadastros` | Cadastros |
| ⚙️ | `/config` | Configuração |
| 📊 | `/parametrizacoes` | Parametrizações |

### Estilos do Item Ativo

O item de navegação ativo recebe a classe `.bb-nav-active`:
- **Cor do texto:** `#ff8c00` (laranja)
- **Fundo:** overlay semi-transparente laranja
- **Transição suave** ao trocar de item

---

## Passagem de Contexto via Query Params

A navegação entre a lista de parametrizações e o editor usa **query parameters**:

### Lista → Editor

Quando o usuário clica em "Editar" na lista (`LayerParamListComponent`):

```
/parametrizacao?product=NDF%20Commodity&indexer=USDBRL
```

### Editor → Lista

Após salvar ou ao voltar, o editor navega de volta para a lista:

```
/parametrizacoes
```

### Fluxo Completo

```
/parametrizacoes                          Lista de parametrizações
       │
       ├── Clique "Editar" ──────► /parametrizacao?product=X&indexer=Y
       │                                  │
       │                                  ├── Salvar / Voltar
       │                                  │
       │ ◄────────────────────────────────┘
       │
       └── Clique "Nova" ──────► /parametrizacao  (sem query params)
```

---

## Configuração do Router

Em `src/app/app.config.ts`:

```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideBrowserGlobalErrorListeners(),
  ],
};
```

- `provideRouter(routes)` — registra as rotas definidas em `app.routes.ts`
- `provideBrowserGlobalErrorListeners()` — tratamento global de erros

---

## Arquivos-Fonte

| Arquivo | Conteúdo |
|---------|----------|
| `src/app/app.routes.ts` | Array de rotas (4 entradas + redirect) |
| `src/app/app.config.ts` | Providers do app (router + error handling) |
| `src/app/app.ts` | Componente shell com `<router-outlet>` |
| `src/app/app.html` | Template da sidebar + área de conteúdo |
| `src/app/app.css` | Estilos da sidebar (`.bb-nav-item`, `.bb-nav-active`) |
