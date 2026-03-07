# Funcionalidade — Gestão de Perfis

## Visão Geral

Cada contexto (produto, indexador) pode ter até **3 perfis fixos** de parametrização. Os perfis permitem alternar rapidamente entre conjuntos de configurações — por exemplo, entre uma parametrização normal (Default) e uma para cenários de alta volatilidade (Alta Vol).

---

## Perfis Fixos

Os 3 nomes de perfis são definidos pela constante `FIXED_PROFILES`:

| Nome | Propósito |
|------|-----------|
| **Default** | Parametrização padrão para operações normais |
| **Alta Vol** | Parametrização para cenários de alta volatilidade |
| **After Market** | Parametrização para operações fora do horário de mercado |

> Não é possível criar perfis com outros nomes. O limite de 3 perfis por contexto é enforced no `LayerService.saveProfile()`.

---

## Ciclo de Vida de um Perfil

### 1. Criação Lazy (ensureDefaultProfiles)

Os perfis **não existem** até serem necessários. A criação é feita sob demanda:

```
ensureDefaultProfiles(product, indexer)
│
├── Se 'Default' não existe → cria com blocks: []
├── Se 'Alta Vol' não existe → cria clonando blocos do perfil ativo (ou Default)
└── Se 'After Market' não existe → cria clonando blocos do perfil ativo (ou Default)
```

Esse método é chamado automaticamente em:
- `saveProfileByName()` — sempre antes de salvar
- `LayerParamComponent` — ao carregar um contexto

### 2. Criação Explícita

Quando um perfil existe mas está vazio (sem blocos), o painel mostra o botão **"Criar"**. Isso salva os blocos atuais do formulário sob o nome daquele perfil.

### 3. Ativação

Ao ativar um perfil (`activateProfile(profileId)`):

```
1. Desativa TODOS os perfis do mesmo contexto (isActive = false)
2. Ativa o perfil selecionado (isActive = true)
3. Copia blocks do perfil para a LayerParameterization correspondente
4. Atualiza activeProfileId na parametrização
5. Persiste tudo no localStorage
```

**Regra:** Apenas 1 perfil pode estar ativo por contexto a qualquer momento.

### 4. Salvamento

Quando o perfil ativo é editado (form dirty), o botão **"Salvar"** aparece. Salvar atualiza:
- Os `blocks` do `LayerProfile`
- Os `blocks` da `LayerParameterization`
- Marca o form como pristine

### 5. Aplicação

Para perfis inativos com blocos, o botão **"Aplicar"** carrega os blocos no formulário e ativa o perfil, substituindo a parametrização ativa.

---

## Estados do Perfil na UI

```
┌─────────────────────────────────────────────┐
│ Perfil          Estado           Ação        │
├─────────────────────────────────────────────┤
│ Default         Ativo (limpo)    ✓ (nenhuma)│
│ Alta Vol        Vazio            [Criar]    │
│ After Market    Inativo (blocos) [Aplicar]  │
└─────────────────────────────────────────────┘

Após editar o form:
┌─────────────────────────────────────────────┐
│ Default         Ativo (dirty)    [Salvar]   │
│ Alta Vol        Vazio            [Criar]    │
│ After Market    Inativo (blocos) [Aplicar]  │
└─────────────────────────────────────────────┘
```

---

## Regras de Negócio

### Máximo de 3 perfis

`saveProfile()` lança erro se:
- O perfil é **novo** (não existe por ID)
- E o contexto já possui **3 perfis**

Atualização de perfis existentes é sempre permitida.

### ID do Perfil

O ID segue o padrão: `${product}_${indexer}_${profileName}`

Exemplo: `"NDF Commodity_USDBRL_Default"`

### Sincronização Dupla

Os blocos de parametrização existem em duas entidades:
1. **LayerProfile.blocks** — blocos do perfil nomeado
2. **LayerParameterization.blocks** — blocos atualmente aplicados

A sincronização é mantida por `activateProfile()` e pelos métodos de salvamento.

---

## Fluxo Completo: Primeira Parametrização

```
1. Usuário seleciona produto + indexador (contexto novo)
2. Nenhuma parametrização existe → exibe alerta de "first-save"
3. Usuário preenche blocos e faixas no formulário
4. Clica "Salvar"
   │
   ├── Cria perfil 'Default' com blocos atuais
   ├── ensureDefaultProfiles() → cria 'Alta Vol' e 'After Market' (clones)
   ├── activateProfile('Default') → perfil Default ativo
   └── saveParameterization() → salva com activeProfileId = Default
5. Painel de perfis aparece com os 3 perfis
```

---

## Métodos do LayerService Envolvidos

| Método | Papel no ciclo de vida |
|--------|----------------------|
| `ensureDefaultProfiles()` | Cria perfis que não existem (lazy init) |
| `saveProfileByName()` | Cria ou atualiza perfil por nome |
| `activateProfile()` | Ativa perfil + sincroniza com parametrização |
| `applyProfileByName()` | Busca e ativa perfil por nome |
| `getProfilesByContext()` | Lista perfis do contexto para o painel |

---

## Arquivos-Fonte

| Arquivo | Relevância |
|---------|-----------|
| `src/app/services/layer.service.ts` | Toda a lógica de perfis (save, activate, ensure) |
| `src/app/pages/layer-param/layer-param.component.ts` | UI do painel de perfis e ações |
| `src/app/pages/layer-param/layer-param.component.html` | Template do painel com botões condicionais |
