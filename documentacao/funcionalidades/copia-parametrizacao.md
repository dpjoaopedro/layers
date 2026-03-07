# Funcionalidade — Cópia de Parametrização

## Visão Geral

O app oferece duas operações de cópia para evitar retrabalho ao configurar múltiplos contextos semelhantes:

1. **Cópia entre indexadores** — clona toda a parametrização (blocos + perfis) de um indexador para outro
2. **Cópia entre perfis** — clona blocos de um perfil para outros perfis dentro do mesmo contexto

---

## 1. Cópia entre Indexadores

### Propósito

Quando dois indexadores do mesmo produto precisam de parametrizações similares, o usuário pode copiar toda a configuração de um indexador existente para o contexto atual.

### Fluxo de UI

```
1. No editor de parametrização, clicar "Copiar de..."
2. Modal abre com lista de indexadores do mesmo produto
   - Mostra apenas indexadores com parametrização existente e blocos
   - Campo de busca para filtrar por nome
3. Clicar em um indexador da lista
4. Toda a parametrização é copiada:
   - Todos os 3 perfis (Default, Alta Vol, After Market)
   - Blocos de cada perfil
   - Parametrização ativa
   - Nome do perfil ativo é preservado
5. Modal fecha e o editor é atualizado
```

### Método do Serviço

```typescript
copyParameterizationWithProfiles(
  sourceProduct: string,
  sourceIndexer: string,
  targetProduct: string,
  targetIndexer: string
): LayerParameterization
```

**Comportamento:**
- Clona todos os perfis do contexto origem para o contexto destino
- **Sobrescreve** perfis existentes no destino
- Gera novos IDs para os perfis do destino (`${targetProduct}_${targetIndexer}_${profileName}`)
- Preserva o nome do perfil ativo (não o ID)
- Retorna a parametrização criada no destino

### Exemplo

```
Origem: NDF Commodity + USDBRL
  Default:     [bloco A, bloco B]  ← ativo
  Alta Vol:    [bloco C]
  After Market:[bloco D]

           ── copiar para ──►

Destino: NDF Commodity + SOJA
  Default:     [bloco A', bloco B']  ← ativo (preserva nome)
  Alta Vol:    [bloco C']
  After Market:[bloco D']
```

---

## 2. Cópia entre Perfis

### Propósito

Dentro do mesmo contexto (produto, indexador), copiar blocos de um perfil para outros. Útil quando os perfis são variações menores uns dos outros.

### Fluxo de UI

```
1. No editor de parametrização, clicar "Copiar entre perfis"
2. Modal abre com:
   - Dropdown de perfil ORIGEM (mostra apenas perfis com blocos)
   - Checklist de perfis DESTINO (pode selecionar múltiplos)
3. Selecionar origem e destinos
4. Clicar "Copiar"
5. Blocos do perfil origem são salvos em cada perfil destino
6. Modal fecha
```

### Comportamento

- Os blocos são **clonados** (deep copy), não referenciados
- Perfis destino têm seus blocos **sobrescritos** com os blocos da origem
- Apenas blocos são copiados — o estado `isActive` não é alterado
- O perfil origem pode ser qualquer um dos 3 fixos (desde que tenha blocos)
- Os perfis destino podem ser qualquer combinação dos outros 2

### Exemplo

```
Contexto: NDF Commodity + USDBRL

Antes:
  Default:     [bloco A, bloco B]  ← origem
  Alta Vol:    [bloco X]           ← destino 1
  After Market:[]                  ← destino 2

Após copiar Default → Alta Vol, After Market:
  Default:     [bloco A, bloco B]  (inalterado)
  Alta Vol:    [bloco A', bloco B'] (sobrescrito)
  After Market:[bloco A", bloco B"] (sobrescrito)
```

---

## Comparação das Operações

| Aspecto | Entre Indexadores | Entre Perfis |
|---------|-------------------|--------------|
| **Escopo** | Contexto completo (todos perfis) | Dentro de um contexto |
| **O que copia** | Perfis + blocos + parametrização | Apenas blocos |
| **Direção** | Outro indexador → contexto atual | Um perfil → outros perfis |
| **Sobrescreve** | Sim, perfis do destino | Sim, blocos dos destinos |
| **Modal** | Lista com busca | Dropdown + checklist |
| **Método** | `copyParameterizationWithProfiles()` | `saveProfileByName()` (loop) |

---

## Arquivos-Fonte

| Arquivo | Relevância |
|---------|-----------|
| `src/app/services/layer.service.ts` | `copyParameterizationWithProfiles()`, `saveProfileByName()` |
| `src/app/pages/layer-param/layer-param.component.ts` | Lógica dos modais de cópia |
| `src/app/pages/layer-param/layer-param.component.html` | Templates dos dois modais |
