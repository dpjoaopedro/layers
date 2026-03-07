# Página — Lista de Parametrizações

## Visão Geral

A página de **Lista de Parametrizações** (`/parametrizacoes`) é o **dashboard principal** do app — a página inicial após login. Exibe todas as parametrizações salvas em formato de tabela com navegação rápida para edição e um modal de aplicação em massa.

**Componente:** `LayerParamListComponent`
**Arquivos:** `src/app/pages/layer-param-list/`

---

## Funcionalidades

### 1. Tabela de Parametrizações

Lista todas as parametrizações salvas com as seguintes colunas:

| Coluna | Conteúdo | Estilo |
|--------|----------|--------|
| **Produto** | Nome do produto | Cor de acento (laranja) |
| **Indexador** | Nome do indexador | Cor ciano |
| **Perfil Ativo** | Nome do perfil ativo ou "—" | — |
| **Blocos** | Contagem de blocos + label do agregador (se existir) | — |
| **Ação** | Botão "Editar →" | Opacity hover |

**Estado vazio:** Exibe a mensagem "Nenhuma parametrização encontrada." quando não há dados.

---

### 2. Navegação para Editor

| Ação | Navegação | Query Params |
|------|-----------|-------------|
| **Editar** (botão na linha) | `/parametrizacao` | `?product=X&indexer=Y` |
| **Nova** (botão no cabeçalho) | `/parametrizacao` | Nenhum (seleção vazia) |

---

### 3. Modal de Aplicação em Massa

Permite aplicar um perfil nomeado a múltiplos indexadores de um mesmo produto.

#### Fluxo do Modal

```
1. Selecionar Produto (dropdown)
     │
     ▼
2. Selecionar Perfil (dropdown — filtrado por produto)
     │
     ▼
3. Selecionar Indexadores (checkboxes)
   - Mostra apenas indexadores com parametrização existente
   - Botões "Selecionar Todos" / "Desmarcar Todos"
     │
     ▼
4. Aplicar
   - Chama applyProfileToMultipleIndexers()
   - Exibe resultado com contagem de aplicados
   - Lista indexadores ignorados (se houver)
   - Auto-fecha em 1.5s após sucesso
```

#### Campos do Modal

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| Produto | Dropdown | Sim | Produto alvo |
| Perfil | Dropdown | Sim | Nome do perfil a aplicar (Default, Alta Vol, After Market) |
| Indexadores | Checkboxes | ≥ 1 | Indexadores que receberão o perfil |

#### Validação

O botão "Aplicar" é desabilitado se:
- Nenhum produto selecionado
- Nenhum perfil selecionado
- Nenhum indexador marcado

#### Resultado

Após aplicação:
- **Sucesso total:** "Perfil aplicado em X indexadores."
- **Sucesso parcial:** "Perfil aplicado em X indexadores. Ignorados: [lista de nomes]"
- **Nenhum aplicado:** Mensagem com lista completa de ignorados

---

## Dados Auxiliares

O componente carrega dados de lookup para resolver nomes:

| Dado | Método | Uso |
|------|--------|-----|
| Todos os produtos | `getProducts()` | Dropdown + resolução de nomes |
| Todos os indexadores | `getIndexers()` | Resolução de nomes na tabela |
| Todos os perfis | `getProfiles()` | Dropdown de perfis no modal |
| Config por produto | `getConfig(product)` | Label do agregador na coluna "Blocos" |
| Todas as parametrizações | `getAllParameterizations()` | Dados da tabela |

---

## Métodos Auxiliares

| Método | Descrição |
|--------|-----------|
| `getProfilesForProduct(productId)` | Filtra perfis por produto (para dropdown do modal) |
| `getIndexersForBulkApply(productId)` | Retorna indexadores com parametrização existente para o produto |
| `toggleIndexerSelection(indexerId)` | Adiciona/remove indexador do Set de selecionados |
| `selectAllIndexers()` | Marca todos os indexadores disponíveis |
| `deselectAllIndexers()` | Desmarca todos os indexadores |
| `getAggregatorLabel(product)` | Retorna label do campo agregador (ou campo name) da config |

---

## Interação com LayerService

| Operação | Método chamado |
|----------|---------------|
| Carregar parametrizações | `getAllParameterizations()` |
| Carregar lookup de produtos | `getProducts()` |
| Carregar lookup de indexadores | `getIndexers()` |
| Carregar perfis | `getProfiles()` |
| Buscar config de produto | `getConfig(product)` |
| Aplicar perfil em massa | `applyProfileToMultipleIndexers(profileName, product, indexerIds)` |

---

## Layout

```
┌──────────────────────────────────────────────────────────┐
│ Parametrizações                                           │
│                                    [Aplicar em Massa] [Nova] │
├──────────┬───────────┬──────────┬────────┬──────────────┤
│ Produto  │ Indexador │ Perfil   │ Blocos │ Ação         │
├──────────┼───────────┼──────────┼────────┼──────────────┤
│ NDF Comm │ USDBRL    │ Default  │ 3 blocos│ Editar →    │
│ NDF Comm │ SOJA      │ Alta Vol │ 2 blocos│ Editar →    │
│ SPOT     │ USDBRL    │ —        │ 0      │ Editar →     │
└──────────┴───────────┴──────────┴────────┴──────────────┘
```

---

## Arquivos-Fonte

| Arquivo | Conteúdo |
|---------|----------|
| `src/app/pages/layer-param-list/layer-param-list.component.ts` | Classe com lógica de listagem e bulk apply |
| `src/app/pages/layer-param-list/layer-param-list.component.html` | Template da tabela + modal |
| `src/app/pages/layer-param-list/layer-param-list.component.css` | Estilos (vazio — usa Tailwind) |
| `src/app/pages/layer-param-list/layer-param-list.component.spec.ts` | Testes unitários |
