# Controle de Caixa

Sistema web para pequenos negócios registrarem entradas e saídas do caixa e acompanharem receitas, despesas, lucro e margem por período.

![Painel](docs/painel.png)

**Stack:** React 19 · Vite · Firebase (Realtime Database e Authentication) · Google Charts · Vitest

## Funcionalidades

- **Painel** com receitas, despesas, lucro e margem para qualquer período, e gráfico mensal por ano
- **Lançamentos** de vendas e despesas, com data e categoria
- **Histórico** com busca, filtro por tipo e por período, paginação e exclusão
- Dados em tempo real: o que é lançado aparece na hora em todas as telas
- Login com Firebase Authentication e regras do banco que exigem usuário autenticado
- **Modo demonstração:** sem configurar o Firebase, o sistema abre com seis meses de dados de exemplo salvos no navegador

| Lançamentos | Histórico |
|---|---|
| ![Lançamentos](docs/lancamentos.png) | ![Histórico](docs/historico.png) |

## Como rodar

```bash
npm install
npm run dev
```

Sem arquivo `.env`, o sistema abre direto no modo demonstração em http://localhost:5173.

### Com Firebase

1. Crie um projeto no [Firebase](https://console.firebase.google.com), ative o **Realtime Database** e o login por **e-mail e senha** em Authentication.
2. Cadastre o usuário que vai usar o sistema em *Authentication > Users*.
3. Copie `.env.example` para `.env` e preencha com as chaves do app web do projeto.
4. Publique as regras de `database.rules.json` em *Realtime Database > Regras*.

## Estrutura

```
src/
  lib/finance.js        cálculos (período, resumo, agrupamento por mês) e formatação
  lib/finance.test.js   testes dos cálculos
  data/store.js         leitura e gravação (Firebase ou modo demonstração)
  data/auth.jsx         sessão do usuário
  pages/                Painel, Lançamentos, Histórico e Login
  components/           barra de navegação, rota protegida e gráfico
```

Os cálculos ficam em funções puras, separadas da interface, o que permite testá-los sem Firebase. Eles também leem os registros do formato antigo (data como `dd/mm/aaaa, hh:mm:ss` e valores como texto), então dados já cadastrados continuam funcionando.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm test` | testes com Vitest |
| `npm run lint` | ESLint |
| `npm run build` | build de produção em `dist/` |
