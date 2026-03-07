# Arquitetura — Modelo de Dados

## Visão Geral

Todas as interfaces são definidas em `src/app/services/layer.service.ts`. Os componentes importam os tipos diretamente desse arquivo.

---

## Interfaces

### LayerProduct

Representa um produto financeiro.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | `string` | Identificador único (gerado via `Date.now().toString()`) |
| `name` | `string` | Nome de exibição (ex: "NDF Commodity", "SPOT") |

**Produtos pré-cadastrados:**

| ID | Nome |
|----|------|
| `1` | NDF Commodity |
| `2` | NDF Moedas |
| `3` | SPOT |

---

### LayerIndexer

Representa um indexador/taxa.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | `string` | Identificador único (gerado via `Date.now().toString()`) |
| `name` | `string` | Nome de exibição (ex: "USDBRL", "SOJA") |

**Indexadores pré-cadastrados:**

| ID | Nome |
|----|------|
| `1` | USDBRL |
| `2` | USDCOP |
| `3` | SOJA |
| `4` | OURO |

---

### LayerProductIndexer

Tabela de junção — vincula um produto a um indexador (relação N:N).

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `productId` | `string` | FK para `LayerProduct.id` |
| `indexerId` | `string` | FK para `LayerIndexer.id` |

---

### LayerFieldConfig

Definição de um campo no formulário de parametrização de um produto.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `name` | `string` | Identificador do campo (ex: "min", "max", "spread") |
| `label` | `string?` | Rótulo de exibição (opcional) |
| `isRequired` | `boolean` | Se o campo é obrigatório (campos `min`/`max` são sempre `true`) |

---

### LayerConfig

Configuração de endpoint e schema de campos para um produto.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `product` | `string` | Nome do produto (chave de lookup) |
| `endpoint` | `string` | URL do endpoint de API |
| `aggregator` | `string` | Nome do campo usado como agregador de blocos |
| `fields` | `LayerFieldConfig[]` | Lista de campos do formulário de parametrização |

> **Nota:** A chave é o nome do produto (`product`), não o ID.

---

### LayerProfileBlock

Um bloco de parametrização dentro de um perfil — agrupa faixas por valor do agregador.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `aggregatorValue` | `string` | Valor do campo agregador para este bloco |
| `ranges` | `any[]` | Array de faixas (objetos com campos dinâmicos: min, max, etc.) |

---

### LayerProfile

Perfil nomeado contendo blocos de parametrização para um contexto (produto, indexador).

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | `string` | Formato: `${product}_${indexer}_${profileName}` |
| `name` | `string` | Nome do perfil (`"Default"`, `"Alta Vol"` ou `"After Market"`) |
| `product` | `string` | Nome do produto |
| `indexer` | `string` | Nome do indexador |
| `blocks` | `LayerProfileBlock[]` | Blocos de parametrização do perfil |
| `isActive` | `boolean` | Se este perfil é o ativo no contexto |

> **Regra:** Máximo de 3 perfis por contexto (produto, indexador).

---

### LayerParameterization

Estado ativo da parametrização para um par (produto, indexador).

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `product` | `string` | Nome do produto |
| `indexer` | `string` | Nome do indexador |
| `blocks` | `LayerProfileBlock[]` | Blocos atualmente aplicados (cópia do perfil ativo) |
| `activeProfileId` | `string \| null` | ID do perfil ativo, ou `null` se nenhum |

---

## Diagrama de Relacionamentos

```
┌─────────────┐         ┌──────────────────┐         ┌──────────────┐
│ LayerProduct │─── N:N ─│ LayerProduct-     │─── N:N ─│ LayerIndexer │
│             │         │ Indexer (junção)  │         │              │
│  id         │         │  productId        │         │  id          │
│  name       │         │  indexerId        │         │  name        │
└──────┬──────┘         └──────────────────┘         └──────┬───────┘
       │                                                     │
       │ 1:1 (por nome)                                      │
       ▼                                                     │
┌──────────────┐                                             │
│ LayerConfig  │                                             │
│  product     │     ┌───── contexto (product, indexer) ─────┘
│  endpoint    │     │
│  aggregator  │     │
│  fields[]    │     ▼
└──────────────┘  ┌──────────────────────┐
                  │ LayerParameterization │ ◄─── 1 por contexto
                  │  product              │
                  │  indexer              │
                  │  blocks[]             │
                  │  activeProfileId ─────┼──┐
                  └───────────────────────┘  │
                                             │ aponta para
                  ┌──────────────────────┐   │
                  │ LayerProfile         │ ◄─┘
                  │  id (prod_idx_name)  │
                  │  name                │ ◄── até 3 por contexto
                  │  product             │
                  │  indexer             │
                  │  blocks[]            │
                  │  isActive            │
                  └──────┬───────────────┘
                         │ contém N
                         ▼
                  ┌──────────────────────┐
                  │ LayerProfileBlock    │
                  │  aggregatorValue     │
                  │  ranges[]            │
                  └──────────────────────┘
```

---

## Chaves de Identificação

| Entidade | Chave | Exemplo |
|----------|-------|---------|
| Product | `id` (numérico como string) | `"1"` |
| Indexer | `id` (numérico como string) | `"3"` |
| ProductIndexer | `(productId, indexerId)` | `("1", "2")` |
| Config | `product` (nome) | `"NDF Commodity"` |
| Profile | `id` = `${product}_${indexer}_${name}` | `"NDF Commodity_USDBRL_Default"` |
| Parameterization | `(product, indexer)` (nomes) | `("NDF Commodity", "USDBRL")` |

---

## Persistência em localStorage

| Chave | Tipo Armazenado | Descrição |
|-------|-----------------|-----------|
| `layer_products` | `LayerProduct[]` | Todos os produtos |
| `layer_indexers` | `LayerIndexer[]` | Todos os indexadores |
| `layer_product_indexers` | `LayerProductIndexer[]` | Vínculos produto-indexador |
| `layer_configs` | `LayerConfig[]` | Configurações por produto |
| `layer_profiles` | `LayerProfile[]` | Todos os perfis |
| `layer_parameterizations` | `LayerParameterization[]` | Todas as parametrizações |

Todos os dados são serializados como JSON. A leitura ocorre uma vez no construtor do `LayerService` (`loadFromStorage()`), e a escrita (`saveToStorage()`) ocorre após cada operação de mutação.
