# Página — Configuração

## Visão Geral

A página de **Configuração** (`/config`) permite definir o schema de campos e o endpoint de API para cada produto. É a etapa intermediária entre o cadastro de produtos e a parametrização.

**Componente:** `LayerConfigComponent`
**Arquivos:** `src/app/pages/layer-config/`

---

## Funcionalidades

### 1. Seleção de Produto

Dropdown que lista apenas produtos que possuem pelo menos um indexador vinculado. Ao selecionar um produto, a configuração existente (se houver) é carregada no formulário.

---

### 2. Definição de Endpoint

Campo texto para a URL do endpoint de API do produto.

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| Endpoint | Texto | Sim | URL do endpoint (ex: `/api/ndf-commodity/layers`) |

---

### 3. Campos Dinâmicos

Lista editável de campos que definirão o formulário de parametrização para o produto.

#### Campos Obrigatórios Fixos

Dois campos são criados automaticamente e **não podem ser removidos nem renomeados**:

| Nome | Label | Obrigatório | Editável |
|------|-------|-------------|----------|
| `min` | Min | Sim | Não (nome bloqueado) |
| `max` | Max | Sim | Não (nome bloqueado) |

#### Campos Customizados

O usuário pode adicionar campos adicionais:

| Propriedade | Tipo | Descrição |
|-------------|------|-----------|
| Nome | Texto (obrigatório) | Identificador do campo |
| Label | Texto (opcional) | Rótulo de exibição |
| Obrigatório | Boolean (readonly) | Sempre `false` para campos customizados |

**Operações:**
- **Adicionar campo:** Botão "+ Campo" cria novo campo com valores padrão
- **Remover campo:** Botão de remoção para campos não-obrigatórios. Se o campo removido for o agregador atual, o agregador é limpo

---

### 4. Campo Agregador

Dropdown opcional que seleciona qual campo será usado para agrupar blocos de parametrização.

- Lista apenas campos customizados (exclui `min` e `max`)
- Se definido, a parametrização terá blocos agrupados pelo valor deste campo
- Se o campo selecionado for removido, o agregador é automaticamente limpo

---

### 5. Salvar Configuração

Ao submeter o formulário:
1. Validação de todos os campos obrigatórios
2. Se inválido: marca todos os campos como `touched` para exibir erros
3. Se válido: salva via `LayerService.saveConfig()` e exibe toast de sucesso por 3 segundos

---

## Formulário (Reactive Forms)

```typescript
layerForm = new FormGroup({
  product: new FormControl('', Validators.required),
  endpoint: new FormControl('', Validators.required),
  fields: new FormArray([...]),   // FormGroup[] dinâmico
  aggregator: new FormControl(''),
});
```

Cada campo no `FormArray` é:
```typescript
new FormGroup({
  name: new FormControl('', Validators.required),
  label: new FormControl(''),
  isRequired: new FormControl(false),
});
```

---

## Validações

| Regra | Comportamento |
|-------|--------------|
| Produto obrigatório | Dropdown com validação `required` |
| Endpoint obrigatório | Campo texto com validação `required` |
| Nome do campo obrigatório | Cada campo na lista deve ter nome |
| Campos `min`/`max` bloqueados | Nome desabilitado (`disabled`) para campos obrigatórios |
| Botão submit desabilitado | Quando formulário é inválido |

---

## Feedback Visual

- **Campos inválidos:** borda vermelha + asterisco vermelho no label
- **Toast de sucesso:** notificação verde no topo por 3 segundos após salvar
- **Botão submit:** desabilitado visualmente quando formulário é inválido

---

## Interação com LayerService

| Operação | Método chamado |
|----------|---------------|
| Listar produtos | `getProducts()` |
| Verificar indexadores vinculados | `getIndexersForProduct(productId)` |
| Salvar configuração | `saveConfig(config)` |

---

## Layout

- Cabeçalho com título "Configuração" e subtítulo
- Grid 2 colunas: Produto (dropdown) + Endpoint (texto)
- Seção "Campos" com lista dinâmica + botão adicionar
- Dropdown do agregador
- Barra de ações: Salvar + Descartar

---

## Arquivos-Fonte

| Arquivo | Conteúdo |
|---------|----------|
| `src/app/pages/layer-config/layer-config.component.ts` | Classe com formulário e lógica |
| `src/app/pages/layer-config/layer-config.component.html` | Template do formulário |
| `src/app/pages/layer-config/layer-config.component.css` | Estilos (vazio — usa Tailwind) |
