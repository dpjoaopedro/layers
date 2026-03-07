# Página — Cadastros

## Visão Geral

A página de **Cadastros** (`/cadastros`) é responsável pelo gerenciamento dos dados mestres da aplicação: produtos, indexadores e os vínculos entre eles.

**Componente:** `LayerCadastrosComponent`
**Arquivos:** `src/app/pages/layer-cadastros/`

---

## Funcionalidades

### 1. Cadastro de Produtos

Formulário para criar novos produtos financeiros.

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| Nome | Texto | Sim | Nome do produto (ex: "NDF Commodity") |

**Comportamento:**
- O ID é gerado automaticamente via `Date.now().toString()`
- Após salvar, o formulário é resetado
- Produtos duplicados (por ID) não são criados
- A lista é recarregada automaticamente

---

### 2. Cadastro de Indexadores

Formulário para criar novos indexadores/taxas.

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| Nome | Texto | Sim | Nome do indexador (ex: "USDBRL") |

**Comportamento:** Idêntico ao cadastro de produtos.

---

### 3. Vinculação Produto ↔ Indexador

Formulário para criar vínculos N:N entre produtos e indexadores.

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| Produto | Dropdown | Sim | Seleciona um produto existente |
| Indexador | Dropdown | Sim | Seleciona um indexador existente |

**Comportamento:**
- Vínculos duplicados (mesmo `productId` + `indexerId`) são ignorados
- Após salvar, o formulário é resetado
- A tabela de vínculos é atualizada

---

## Visualização de Vínculos

A página exibe uma **tabela agrupada** mostrando os vínculos existentes:

```
┌──────────────┬────────────────────────┐
│ Produto      │ Indexadores Vinculados  │
├──────────────┼────────────────────────┤
│ NDF Commodity│ USDBRL, SOJA, OURO     │
│ NDF Moedas   │ USDBRL, USDCOP         │
│ SPOT         │ USDBRL                 │
└──────────────┴────────────────────────┘
```

Os vínculos são agrupados por produto usando o getter `groupedLinks`, que:
1. Itera os `productIndexers`
2. Agrupa por `productId`
3. Resolve nomes de produtos e indexadores via lookup

---

## Formulários (Reactive Forms)

O componente usa 3 `FormGroup` independentes:

```typescript
productForm = new FormGroup({
  name: new FormControl('', Validators.required),
});

indexerForm = new FormGroup({
  name: new FormControl('', Validators.required),
});

linkForm = new FormGroup({
  productId: new FormControl('', Validators.required),
  indexerId: new FormControl('', Validators.required),
});
```

---

## Interação com LayerService

| Operação | Método chamado |
|----------|---------------|
| Listar produtos | `getProducts()` |
| Listar indexadores | `getIndexers()` |
| Listar vínculos | `getProductIndexers()` |
| Criar produto | `addProduct(product)` |
| Criar indexador | `addIndexer(indexer)` |
| Vincular | `linkProductIndexer(productId, indexerId)` |

---

## Layout

- Cabeçalho com título "Cadastros" e subtítulo
- Grid de 3 colunas (desktop) / 1 coluna (mobile) com os 3 formulários
- Tabela agrupada de vínculos abaixo dos formulários

---

## Arquivos-Fonte

| Arquivo | Conteúdo |
|---------|----------|
| `src/app/pages/layer-cadastros/layer-cadastros.component.ts` | Classe do componente |
| `src/app/pages/layer-cadastros/layer-cadastros.component.html` | Template |
| `src/app/pages/layer-cadastros/layer-cadastros.component.css` | Estilos (vazio — usa Tailwind) |
| `src/app/pages/layer-cadastros/layer-cadastros.component.spec.ts` | Testes unitários |
