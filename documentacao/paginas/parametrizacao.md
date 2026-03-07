# Página — Parametrização (Editor)

## Visão Geral

A página de **Parametrização** (`/parametrizacao`) é o componente **mais complexo** do app. Permite configurar blocos de parametrização com faixas de valores para um par (produto, indexador), gerenciar perfis e realizar operações de cópia.

**Componente:** `LayerParamComponent`
**Arquivos:** `src/app/pages/layer-param/`

---

## Funcionalidades

### 1. Seleção de Contexto

Dois dropdowns para selecionar o contexto de trabalho:

| Campo | Descrição |
|-------|-----------|
| Produto | Lista de produtos cadastrados |
| Indexador | Lista de indexadores vinculados ao produto selecionado |

A seleção pode vir via **query params** (`?product=X&indexer=Y`) quando se navega a partir da lista.

Ao mudar o contexto:
- Carrega a configuração do produto (`LayerConfig`)
- Carrega a parametrização existente (se houver)
- Carrega os perfis do contexto (3 fixos)
- Popula o formulário com os blocos do perfil ativo

---

### 2. Blocos (Grupos)

Se a configuração do produto definir um **campo agregador**, a parametrização é dividida em blocos:

```
┌─── Bloco: USDBRL ──────────────────────┐
│ Agregador: USDBRL                       │
│ ┌─ Faixa 1 ─┐  ┌─ Faixa 2 ─┐         │
│ │ min: 0     │  │ min: 100   │         │
│ │ max: 100   │  │ max: 500   │         │
│ │ spread: 5  │  │ spread: 10 │         │
│ └────────────┘  └────────────┘         │
└─────────────────────────────────────────┘
```

**Operações em blocos:**

| Ação | Descrição |
|------|-----------|
| **Adicionar bloco** | Botão "+ Bloco" (disponível se existe agregador) |
| **Remover bloco** | Ícone de delete no cabeçalho do bloco |
| **Expandir/colapsar** | Accordion — cada bloco pode ser expandido ou colapsado |
| **Copiar faixas** | Ícone de cópia no cabeçalho: clona faixas deste bloco para todos os outros |

---

### 3. Faixas (Ranges)

Dentro de cada bloco, o usuário pode adicionar múltiplas faixas. Cada faixa contém os campos definidos na configuração do produto:

| Campo | Tipo HTML | Origem |
|-------|-----------|--------|
| `min` | `number` | Campo obrigatório fixo |
| `max` | `number` | Campo obrigatório fixo |
| Campos customizados | `text` | Definidos na configuração do produto |

**Operações em faixas:**

| Ação | Descrição |
|------|-----------|
| **Adicionar faixa** | Botão "+ Faixa" dentro de cada bloco |
| **Remover faixa** | Botão X ao lado de cada faixa |

---

### 4. Validação de Overlap

O editor implementa um **validador customizado** que detecta sobreposição de faixas `min`/`max` dentro do mesmo bloco:

```
Faixa 1: min=0, max=100
Faixa 2: min=50, max=200   ← OVERLAP com Faixa 1!
```

**Comportamento:**
- O validador (`overlapValidator`) é aplicado ao `FormArray` de ranges de cada bloco
- Detecta pares de faixas com intervalos sobrepostos
- Exibe mensagem de erro com os índices das faixas conflitantes
- Formato do erro: `{ overlap: true, overlapIndexes: [i, j] }`

---

### 5. Painel de Perfis

À direita do formulário (ou abaixo em mobile), um painel mostra os 3 perfis fixos do contexto:

| Perfil | Descrição |
|--------|-----------|
| **Default** | Perfil padrão, ativado automaticamente na primeira salvação |
| **Alta Vol** | Perfil para cenários de alta volatilidade |
| **After Market** | Perfil para operações após o mercado |

**Estados de cada perfil:**

| Estado | Indicador | Ações Disponíveis |
|--------|-----------|-------------------|
| Vazio (não criado) | Sem blocos | **Criar** — salva os blocos atuais do form neste perfil |
| Inativo | Tem blocos, não é o ativo | **Aplicar** — carrega blocos no form e ativa o perfil |
| Ativo (sem alterações) | Checkmark verde | Nenhuma ação necessária |
| Ativo (com alterações) | Form dirty | **Salvar** — atualiza o perfil com os blocos atuais |

**Ações no painel:**

| Botão | Condição | Efeito |
|-------|----------|--------|
| Criar | Perfil sem blocos | Salva blocos atuais sob o nome do perfil |
| Aplicar | Perfil com blocos + não ativo | Popula form com blocos do perfil e ativa-o |
| Salvar | Perfil ativo + form dirty | Atualiza blocos do perfil ativo com form atual |

---

### 6. Lógica de Primeira Salvação (First-Save)

Quando um contexto nunca foi parametrizado:

1. Exibe alerta informando que não há parametrização salva
2. Ao submeter pela primeira vez:
   - Cria perfil **Default** com os blocos do form
   - Chama `ensureDefaultProfiles()` para criar os 3 perfis fixos
   - Ativa o perfil Default
   - Salva a parametrização com o perfil Default ativo
3. A partir daí, o fluxo normal de perfis é habilitado

---

### 7. Modais

#### Modal "Copiar Parametrização" (Copiar de outro indexador)

- Abre via botão "Copiar de..."
- Mostra lista de **outros indexadores** do mesmo produto que possuem parametrização com blocos
- Campo de busca para filtrar por nome do indexador
- Ao clicar em um item: executa `copyParameterizationWithProfiles()` — clona todos os blocos e perfis do indexador origem para o contexto atual

#### Modal "Copiar entre Perfis"

- Abre via botão "Copiar entre perfis"
- **Origem:** dropdown com perfis que possuem blocos
- **Destino:** checklist com perfis que podem receber a cópia (múltiplos)
- Copia blocos do perfil origem para todos os destinos selecionados

#### Modal "Visualizar Perfil" (Somente Leitura)

- Abre ao clicar no nome de um perfil
- Mostra nome do perfil e contagem de blocos
- Para cada bloco: tabela com `aggregatorValue` e tabela de faixas com todos os campos
- Exibição somente leitura (sem edição)

---

## Formulário (Reactive Forms)

```typescript
selectionForm = new FormGroup({
  product: new FormControl(''),
  indexer: new FormControl(''),
});

paramForm = new FormArray([
  // Para cada bloco/grupo:
  new FormGroup({
    aggregatorValue: new FormControl(''),
    ranges: new FormArray([
      // Para cada faixa:
      new FormGroup({
        min: new FormControl(''),
        max: new FormControl(''),
        // + campos customizados da config
      }),
    ]),
  }),
]);
```

---

## Interação com LayerService

| Operação | Método chamado |
|----------|---------------|
| Carregar config | `getConfig(product)` |
| Listar indexadores do produto | `getIndexersForProduct(productId)` |
| Carregar parametrização | `getParameterization(product, indexer)` |
| Carregar perfis do contexto | `getProfilesByContext(product, indexer)` |
| Garantir perfis padrão | `ensureDefaultProfiles(product, indexer)` |
| Salvar perfil por nome | `saveProfileByName(name, product, indexer, blocks)` |
| Ativar perfil | `activateProfile(profileId)` |
| Salvar parametrização | `saveParameterization(param)` |
| Copiar de outro indexador | `copyParameterizationWithProfiles(src, dst)` |

---

## Layout

```
┌─────────────────────────────────────────────────────┐
│ Parametrização                                       │
│ [Produto ▼]  [Indexador ▼]                          │
├─────────────────────────────────┬───────────────────┤
│ Blocos de Parametrização        │ Perfis            │
│                                 │                   │
│ ┌─ Bloco 1 (colapsável) ─────┐ │ Default    [Ação] │
│ │ Faixa 1: min max spread    │ │ Alta Vol   [Ação] │
│ │ Faixa 2: min max spread    │ │ After Mkt  [Ação] │
│ │ [+ Faixa]                  │ │                   │
│ └────────────────────────────┘ │ [Copiar de...]    │
│                                 │ [Copiar perfis]   │
│ ┌─ Bloco 2 (colapsável) ─────┐ │                   │
│ │ ...                         │ │                   │
│ └────────────────────────────┘ │                   │
│                                 │                   │
│ [+ Bloco]        [Salvar]      │                   │
└─────────────────────────────────┴───────────────────┘
```

---

## Arquivos-Fonte

| Arquivo | Conteúdo |
|---------|----------|
| `src/app/pages/layer-param/layer-param.component.ts` | Classe com toda a lógica (perfis, modais, validação) |
| `src/app/pages/layer-param/layer-param.component.html` | Template extenso com formulário, perfis e 3 modais |
| `src/app/pages/layer-param/layer-param.component.css` | Estilos (vazio — usa Tailwind) |
