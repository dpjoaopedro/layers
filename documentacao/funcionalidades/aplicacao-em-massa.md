# Funcionalidade — Aplicação em Massa

## Visão Geral

A **aplicação em massa** (bulk apply) permite aplicar um perfil nomeado a múltiplos indexadores de um mesmo produto em uma única operação. Disponível na página de listagem de parametrizações (`/parametrizacoes`).

---

## Caso de Uso

Um operador configurou o perfil "Alta Vol" para `NDF Commodity + USDBRL` e precisa que o mesmo perfil fique ativo para **todos** os indexadores de `NDF Commodity` (USDBRL, USDCOP, SOJA, OURO).

Em vez de navegar para cada contexto individualmente, ele usa o bulk apply.

---

## Fluxo de Operação

```
1. Na listagem de parametrizações, clicar "Aplicar em Massa"
   │
   ▼
2. Modal abre
   │
   ├── Selecionar Produto (dropdown)
   │     • Lista todos os produtos cadastrados
   │
   ├── Selecionar Perfil (dropdown)
   │     • Lista perfis existentes para o produto selecionado
   │     • Nomes: Default, Alta Vol, After Market
   │
   └── Selecionar Indexadores (checkboxes)
         • Mostra apenas indexadores que JÁ possuem parametrização para o produto
         • Botões de conveniência: "Selecionar Todos" / "Desmarcar Todos"
   │
   ▼
3. Clicar "Aplicar"
   │
   ▼
4. LayerService processa cada indexador:
   │
   ├── Se o contexto tem parametrização E o perfil tem blocos:
   │     → Ativa o perfil para esse contexto ✓
   │
   └── Se o contexto NÃO tem parametrização OU o perfil NÃO tem blocos:
         → Ignora (skipped) ⚠️
   │
   ▼
5. Resultado exibido no modal:
   │
   ├── "Perfil aplicado em X indexadores."
   └── Se houve skipped: "Ignorados: USDBRL, SOJA"
   │
   ▼
6. Auto-fecha em 1.5s após sucesso
```

---

## Método do Serviço

```typescript
applyProfileToMultipleIndexers(
  profileName: string,
  product: string,
  indexerIds: string[]
): { applied: number; skipped: string[] }
```

### Parâmetros

| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `profileName` | `string` | Nome do perfil a aplicar (ex: "Alta Vol") |
| `product` | `string` | Nome do produto |
| `indexerIds` | `string[]` | IDs dos indexadores selecionados |

### Retorno

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `applied` | `number` | Quantidade de contextos onde o perfil foi aplicado com sucesso |
| `skipped` | `string[]` | IDs dos indexadores onde a aplicação foi ignorada |

### Condições para Aplicação

Para cada indexador, o perfil é aplicado **somente se**:

1. ✅ Existe uma `LayerParameterization` para o contexto (produto, indexador)
2. ✅ Existe um `LayerProfile` com o nome especificado para o contexto
3. ✅ O perfil possui `blocks.length > 0` (não está vazio)

Se qualquer condição falhar, o indexador é adicionado à lista de `skipped`.

---

## Validação do Modal

O botão "Aplicar" é desabilitado quando:

| Condição | Estado do Botão |
|----------|----------------|
| Nenhum produto selecionado | Desabilitado |
| Nenhum perfil selecionado | Desabilitado |
| Nenhum indexador marcado | Desabilitado |
| Tudo selecionado | **Habilitado** |

---

## Mensagens de Resultado

| Cenário | Mensagem |
|---------|----------|
| Todos aplicados | "Perfil aplicado em 4 indexadores." |
| Parcialmente aplicado | "Perfil aplicado em 2 indexadores. Ignorados: SOJA, OURO" |
| Nenhum aplicado | "Perfil aplicado em 0 indexadores. Ignorados: USDBRL, USDCOP, SOJA, OURO" |

Os nomes dos indexadores ignorados são resolvidos de ID para nome para exibição ao usuário.

---

## Exemplo Prático

```
Produto: NDF Commodity
Perfil: Alta Vol

Indexadores existentes com parametrização:
  ✅ USDBRL  — tem parametrização + Alta Vol com blocos → APLICADO
  ✅ USDCOP  — tem parametrização + Alta Vol com blocos → APLICADO
  ⚠️ SOJA    — tem parametrização + Alta Vol VAZIO     → SKIPPED
  ⚠️ OURO    — NÃO tem parametrização                  → SKIPPED

Resultado: { applied: 2, skipped: ['3', '4'] }
Mensagem: "Perfil aplicado em 2 indexadores. Ignorados: SOJA, OURO"
```

---

## Interação com LayerService

| Operação | Método |
|----------|--------|
| Carregar produtos | `getProducts()` |
| Carregar perfis | `getProfiles()` |
| Filtrar perfis por produto | `getProfilesForProduct()` (no componente) |
| Listar indexadores com parametrização | `getAllParameterizations()` (filtro no componente) |
| Executar bulk apply | `applyProfileToMultipleIndexers()` |

---

## Arquivos-Fonte

| Arquivo | Relevância |
|---------|-----------|
| `src/app/services/layer.service.ts` | `applyProfileToMultipleIndexers()` |
| `src/app/pages/layer-param-list/layer-param-list.component.ts` | Lógica do modal e seleção |
| `src/app/pages/layer-param-list/layer-param-list.component.html` | Template do modal bulk apply |
