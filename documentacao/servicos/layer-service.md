# Serviço — LayerService

## Visão Geral

O `LayerService` é o **único serviço** do app, definido em `src/app/services/layer.service.ts`. Ele centraliza:

- Todas as **interfaces/tipos** do domínio
- Toda a **lógica de negócio** (CRUD, perfis, cópia, bulk apply)
- A **persistência** em `localStorage`

É um serviço Angular injetável (`@Injectable({ providedIn: 'root' })`) — singleton disponível em toda a aplicação.

---

## Constantes

### FIXED_PROFILES

```typescript
readonly FIXED_PROFILES = ['Default', 'Alta Vol', 'After Market'] as const;
```

Os 3 nomes de perfis fixos que existem para cada contexto (produto, indexador). No máximo 3 perfis por contexto são permitidos.

---

## Dados Iniciais (Hardcoded)

O construtor inicializa produtos e indexadores padrão caso não existam no `localStorage`:

**Produtos:**
| ID | Nome |
|----|------|
| `1` | NDF Commodity |
| `2` | NDF Moedas |
| `3` | SPOT |

**Indexadores:**
| ID | Nome |
|----|------|
| `1` | USDBRL |
| `2` | USDCOP |
| `3` | SOJA |
| `4` | OURO |

---

## Métodos

### Gestão de Configuração

| Método | Parâmetros | Retorno | Descrição |
|--------|-----------|---------|-----------|
| `saveConfig(config)` | `config: LayerConfig` | `void` | Cria ou atualiza a configuração de um produto. Identifica pelo campo `product`. |
| `getConfig(product)` | `product: string` | `LayerConfig \| undefined` | Retorna a configuração de um produto pelo nome. |

---

### Gestão de Produtos e Indexadores

| Método | Parâmetros | Retorno | Descrição |
|--------|-----------|---------|-----------|
| `getProducts()` | — | `LayerProduct[]` | Retorna todos os produtos cadastrados. |
| `getIndexers()` | — | `LayerIndexer[]` | Retorna todos os indexadores cadastrados. |
| `getProductIndexers()` | — | `LayerProductIndexer[]` | Retorna todos os vínculos produto-indexador. |
| `addProduct(product)` | `product: LayerProduct` | `void` | Adiciona um produto se o ID ainda não existir. |
| `addIndexer(indexer)` | `indexer: LayerIndexer` | `void` | Adiciona um indexador se o ID ainda não existir. |
| `linkProductIndexer(productId, indexerId)` | `productId: string`, `indexerId: string` | `void` | Cria vínculo entre produto e indexador (se não existir). |
| `getIndexersForProduct(productId)` | `productId: string` | `LayerIndexer[]` | Retorna indexadores vinculados a um produto via tabela de junção. |

---

### Gestão de Perfis

| Método | Parâmetros | Retorno | Descrição |
|--------|-----------|---------|-----------|
| `getProfiles()` | — | `LayerProfile[]` | Retorna todos os perfis de todos os contextos. |
| `getProfilesByContext(product, indexer)` | `product: string`, `indexer: string` | `LayerProfile[]` | Retorna perfis filtrados por contexto (produto, indexador). |
| `saveProfile(profile)` | `profile: LayerProfile` | `void` | Cria ou atualiza um perfil. **Lança erro** se for novo perfil e o contexto já tiver 3 perfis. |
| `activateProfile(profileId)` | `profileId: string` | `void` | Desativa todos os perfis do mesmo contexto e ativa o especificado. Copia os blocos do perfil para a parametrização correspondente. |
| `ensureDefaultProfiles(product, indexer)` | `product: string`, `indexer: string` | `void` | Cria os 3 perfis fixos se não existirem para o contexto. Perfis não-Default clonam blocos do perfil ativo ou do Default. |
| `saveProfileByName(name, product, indexer, blocks)` | `name: string`, `product: string`, `indexer: string`, `blocks: LayerProfileBlock[]` | `LayerProfile` | Cria ou atualiza perfil por nome. Chama `ensureDefaultProfiles()` internamente. Retorna o perfil salvo. |
| `applyProfileByName(name, product, indexer)` | `name: string`, `product: string`, `indexer: string` | `boolean` | Busca perfil por nome e ativa-o. Retorna `true` se encontrado. |

---

### Gestão de Parametrização

| Método | Parâmetros | Retorno | Descrição |
|--------|-----------|---------|-----------|
| `saveParameterization(param)` | `param: LayerParameterization` | `void` | Cria ou atualiza a parametrização de um contexto (produto, indexador). |
| `getParameterization(product, indexer)` | `product: string`, `indexer: string` | `LayerParameterization \| undefined` | Retorna a parametrização de um contexto. |
| `getAllParameterizations()` | — | `LayerParameterization[]` | Retorna todas as parametrizações salvas. |

---

### Operações em Massa / Cópia

| Método | Parâmetros | Retorno | Descrição |
|--------|-----------|---------|-----------|
| `copyParameterizationWithProfiles(srcProd, srcIdx, tgtProd, tgtIdx)` | 4 strings: produto/indexador origem e destino | `LayerParameterization` | Clona todos os perfis + parametrização de um contexto para outro. **Sobrescreve** perfis existentes no destino. Preserva o nome do perfil ativo. |
| `applyProfileToMultipleIndexers(profileName, product, indexerIds)` | `profileName: string`, `product: string`, `indexerIds: string[]` | `{ applied: number; skipped: string[] }` | Aplica um perfil nomeado a múltiplos indexadores. Só aplica a contextos que já possuem parametrização e perfil com blocos. Retorna contagem de aplicados + lista de IDs ignorados. |

---

### Métodos Internos

| Método | Visibilidade | Descrição |
|--------|-------------|-----------|
| `loadFromStorage()` | `private` | Chamado no construtor. Restaura todos os dados do `localStorage` ou inicializa arrays vazios. |
| `saveToStorage()` | `private` | Chamado após toda mutação. Persiste todos os arrays no `localStorage`. |

---

## Regras de Negócio Críticas

### 1. Máximo de 3 perfis por contexto

O método `saveProfile()` rejeita a criação de um novo perfil se o contexto já possuir 3 perfis. A atualização de perfis existentes é sempre permitida.

### 2. Perfis default obrigatórios

Antes de ler perfis de um contexto, deve-se chamar `ensureDefaultProfiles(product, indexer)`. Isso garante que os 3 perfis fixos existam (mesmo que vazios).

### 3. Um perfil ativo por contexto

`activateProfile()` desativa todos os outros perfis do mesmo contexto antes de ativar o selecionado.

### 4. Sincronização perfil ↔ parametrização

Ao ativar um perfil (`activateProfile()`), os blocos do perfil são copiados para a `LayerParameterization` correspondente. Os dados existem em ambos os lugares e são mantidos sincronizados.

### 5. Persistência imediata

Todo método que modifica dados (`save*`, `add*`, `link*`, `activate*`, `copy*`, `apply*`, `ensure*`) chama `saveToStorage()` ao final, garantindo que nenhuma alteração seja perdida.

---

## Fluxo de Dados Típico

```
Componente                    LayerService                   localStorage
    │                              │                              │
    ├── loadData() ──────────────► getProducts()                  │
    │                              getIndexers()                  │
    │                              getParameterization()          │
    │ ◄──────────────────────────── (dados em memória)            │
    │                              │                              │
    ├── (usuário edita form) ────► saveParameterization(param)    │
    │                              │──── saveToStorage() ────────►│
    │                              │                              │ JSON.stringify
    │ ◄──────────────────────────── (void)                        │
    │                              │                              │
    └── loadData() (refresh) ────► get*() (dados atualizados)    │
```

---

## Arquivo-Fonte

`src/app/services/layer.service.ts` — contém todas as interfaces, o serviço e sua lógica completa.
