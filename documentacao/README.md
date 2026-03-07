# Documentação — Layer App

## Propósito

O **Layer App** é uma aplicação SPA (Single Page Application) desenvolvida em **Angular 21** para configuração e parametrização de produtos financeiros (NDF Commodity, NDF Moedas, SPOT) com indexadores (USDBRL, USDCOP, SOJA, OURO).

A aplicação permite criar **perfis nomeados** de parametrização — conjuntos de blocos com faixas de valores — para cada combinação de produto e indexador. Não há backend; todo o estado é persistido em `localStorage`.

---

## Stack Tecnológica

| Tecnologia | Versão | Uso |
|------------|--------|-----|
| Angular | 21.2 | Framework SPA (standalone components) |
| TypeScript | 5.9 | Linguagem principal |
| Tailwind CSS | 4.x | Estilização via utilitários + CSS custom properties |
| Vitest | 4.x | Framework de testes (ambiente jsdom) |
| Prettier | 3.8 | Formatação de código |
| RxJS | 7.8 | Programação reativa |

---

## Funcionalidades Principais

1. **Cadastro** de produtos, indexadores e vínculos entre eles
2. **Configuração** de endpoints, campos dinâmicos e campo agregador por produto
3. **Parametrização** com blocos (agrupados por agregador) contendo faixas de valores (min/max + campos customizados)
4. **Gestão de perfis** — 3 perfis fixos por contexto (Default, Alta Vol, After Market) com ativação, criação lazy e salvamento
5. **Cópia de parametrização** entre indexadores e entre perfis
6. **Aplicação em massa** de um perfil para múltiplos indexadores de um produto
7. **Dashboard** com listagem de todas as parametrizações e navegação rápida

---

## Índice da Documentação

### Arquitetura
- [Visão Geral](arquitetura/visao-geral.md) — SPA sem backend, componentes standalone, tema dark
- [Modelo de Dados](arquitetura/modelo-dados.md) — Interfaces, relacionamentos, localStorage
- [Navegação](arquitetura/navegacao.md) — Rotas, sidebar, query params

### Serviços
- [LayerService](servicos/layer-service.md) — Serviço central: métodos, constantes, regras de negócio

### Páginas
- [Cadastros](paginas/cadastros.md) — CRUD de produtos, indexadores e vínculos
- [Configuração](paginas/configuracao.md) — Configuração por produto (endpoint, campos, agregador)
- [Parametrização](paginas/parametrizacao.md) — Editor de blocos, faixas, perfis e modais de cópia
- [Lista de Parametrizações](paginas/lista-parametrizacoes.md) — Dashboard + aplicação em massa

### Funcionalidades Transversais
- [Perfis](funcionalidades/perfis.md) — Gestão dos 3 perfis fixos, ciclo de vida, regras
- [Cópia de Parametrização](funcionalidades/copia-parametrizacao.md) — Cópia entre indexadores e entre perfis
- [Aplicação em Massa](funcionalidades/aplicacao-em-massa.md) — Bulk apply de perfil para múltiplos indexadores

### Desenvolvimento
- [Setup & Scripts](desenvolvimento/setup.md) — Instalação, scripts npm, dependências
- [Convenções](desenvolvimento/convencoes.md) — Padrões de código, Tailwind, Prettier, testes

---

## Estrutura de Pastas do Projeto

```
src/
├── app/
│   ├── app.ts / app.html / app.css      — Shell principal (sidebar + router-outlet)
│   ├── app.config.ts                     — Configuração Angular (providers)
│   ├── app.routes.ts                     — Definição de rotas
│   ├── pages/
│   │   ├── layer-cadastros/              — Página de cadastros
│   │   ├── layer-config/                 — Página de configuração
│   │   ├── layer-param/                  — Editor de parametrização
│   │   └── layer-param-list/             — Lista de parametrizações
│   └── services/
│       └── layer.service.ts              — Serviço único (interfaces + lógica)
├── styles.css                            — Estilos globais + tema Tailwind
└── index.html                            — Entry point HTML
```
