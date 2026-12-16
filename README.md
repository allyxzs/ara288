# ARA 288 · Reputação & Confiança

![Demonstração do ARA 288](assets/demo.gif)

<p align="center"><img src="assets/logo.svg" width="120" alt="Logo do ARA 288: estrela dentro de um selo âmbar"></p>

> **Avaliações justas e histórico confiável** — nota que não se compra
> com três elogios combinados nem desaba com um único tropeço antigo.

O ARA 288 analisa o histórico de avaliações de um perfil (loja,
profissional, comunidade) **100% local e privado**: pondera cada
avaliação por verificação e recência, encolhe amostras pequenas em
direção a uma média prudente (3,6), quebra a nota por contexto
(qualidade, prazo, atendimento, preço…) e levanta sinais
anti-manipulação antes de conceder um selo.

## O que ele faz

- **Nota justa** — média ponderada: avaliação verificada pesa 1,6×,
  não verificada 0,7×, e o peso cai com a idade (`1/(1+dias/180)`).
  Um encolhimento bayesiano (prior 3,6, peso 4) impede que 2 notas 5
  virem "perfeição" e que 1 nota 1 destrua um histórico novo.
- **Confiança 0–100** — volume, proporção de verificadas e diversidade
  de contextos sobem; cada alerta anti-manipulação derruba 8 pontos.
- **Selos** — Ouro, Prata, Bronze, Em construção ou **Em observação**
  (quando há 2+ alertas ou confiança baixa, o selo não sai).
- **Anti-manipulação** — rajada de avaliações em 2 dias, textos
  duplicados, mesmo autor avaliando 3+ vezes, só notas extremas
  (1 ou 5) e pouca verificação.
- **Recomendações** — contexto mais fraco, onde buscar verificação e o
  que revisar antes de exibir o selo publicamente.
- **Segredos mascarados** — `token=…`, `senha: …`, `Bearer …` e
  sequências longas no texto viram `••••` em qualquer saída.

> **Ressalva honesta:** reputação calculada não é verdade absoluta nem
> prova de fraude. Os alertas são sinais para revisão humana — uma
> rajada pode ser uma campanha legítima. Não use o selo como única
> base para punir ou promover alguém.

## Demonstração

Dados fictícios, offline e determinísticos (`./bin/ara288 demo`):

```text
ARA 288 · Reputação & Confiança — Ateliê Aurora (fictício)
Nota justa: 4.31 (bruta 4.50) · confiança 85/100 · Selo Prata
Avaliações: 12 (10 verificadas)
Por contexto:
  - qualidade: média 5.00 em 4
  - atendimento: média 4.33 em 3
  - prazo: média 4.33 em 3
  - preço: média 4.00 em 2
Alertas anti-manipulação: nenhum
Recomendações:
  • Histórico saudável: mantenha o ritmo de avaliações verificadas e responda às recentes.
```

![Print da interface grafite âmbar com selo circular](assets/print.png)

![Gráfico de média por contexto gerado pelo próprio código](assets/grafico.svg)

## Como rodar

Requer Node 22+ (type stripping nativo), zero dependências.

```sh
./bin/ara288 demo                              # demonstração offline
./bin/ara288 avaliar exemplo/avaliacoes.json   # analisa um arquivo
./bin/ara288 grafico > assets/grafico.svg      # SVG determinístico
./bin/ara288 serve                             # UI em http://127.0.0.1:2880/
./bin/ara288 --version
```

O arquivo de entrada é um JSON com `perfil` e `avaliacoes`
(`autor`, `nota` 1–5, `contexto`, `verificada`, `diasAtras`, `texto`) —
veja [`exemplo/avaliacoes.json`](exemplo/avaliacoes.json).

## API local

Servidor só em `127.0.0.1:2880`, sem rede externa:

| Rota | Descrição |
| --- | --- |
| `GET /` | interface grafite âmbar (selo, contextos, recentes) |
| `GET /api/health` | `{"ok":true,"agente":"ara288","porta":2880,…}` |
| `GET /api/demo` | resultado da demonstração em JSON |
| `POST /api/avaliar` | corpo = JSON de perfil + avaliações → resultado |

## Testes

```sh
make test    # node --test tests/*.test.ts
make check   # testes + gráfico byte a byte + demo + exemplo
```

Os testes cobrem o encolhimento da nota, a ponderação, os detectores
anti-manipulação, o mascaramento de segredos, a validação de entrada,
a determinismo da demo/gráfico e o servidor (health, demo, POST,
página, 404).

## Privacidade

Nada sai da sua máquina: sem CDN, sem telemetria, sem chamadas
externas. As avaliações que você colar são analisadas em memória e
segredos nelas são mascarados antes de qualquer exibição.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [`LICENSE`](LICENSE).
