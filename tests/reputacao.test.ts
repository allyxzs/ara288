import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analisar, validarEntrada, mascararSegredos, ErroReputacao,
} from "../src/reputacao.ts";

const av = (extra: Record<string, unknown> = {}) => ({
  autor: "Ana", nota: 5, contexto: "qualidade",
  verificada: true, diasAtras: 5, texto: "Muito bom, recomendo demais.",
  ...extra,
});

test("amostra pequena encolhe em direção ao prior", () => {
  const r = analisar(validarEntrada({ perfil: "X", avaliacoes: [av()] }));
  assert.equal(r.notaBruta, 5);
  assert.ok(r.notaJusta < 4.2, `notaJusta=${r.notaJusta}`);
  assert.notEqual(r.selo, "Selo Ouro");
});

test("verificada e recente pesa mais que antiga não verificada", () => {
  const r = analisar(validarEntrada({
    perfil: "X",
    avaliacoes: [
      av({ autor: "A", nota: 5, verificada: true, diasAtras: 1, texto: "ótimo atendimento hoje" }),
      av({ autor: "B", nota: 1, verificada: false, diasAtras: 700, texto: "péssimo na época antiga" }),
    ],
  }));
  assert.ok(r.notaJusta > r.notaBruta);
});

test("detecta rajada, duplicidade e autor repetido", () => {
  const avaliacoes = Array.from({ length: 5 }, (_, i) =>
    av({ autor: "Robô", nota: 5, diasAtras: 1, texto: "melhor loja do mundo inteiro", contexto: `c${i}` }));
  const r = analisar(validarEntrada({ perfil: "X", avaliacoes }));
  const tipos = r.alertas.map((a) => a.tipo);
  assert.ok(tipos.includes("rajada"));
  assert.ok(tipos.includes("texto-duplicado"));
  assert.ok(tipos.includes("autor-repetido"));
  assert.equal(r.selo, "Em observação");
});

test("contextos resumidos e ordenados por volume", () => {
  const r = analisar(validarEntrada({
    perfil: "X",
    avaliacoes: [
      av({ autor: "A", contexto: "prazo", nota: 2, texto: "atrasou bastante mesmo" }),
      av({ autor: "B", contexto: "prazo", nota: 4, texto: "chegou no dia combinado" }),
      av({ autor: "C", contexto: "qualidade", nota: 5, texto: "qualidade excelente aqui" }),
    ],
  }));
  assert.equal(r.contextos[0].contexto, "prazo");
  assert.equal(r.contextos[0].media, 3);
});

test("segredos são mascarados na validação e na saída", () => {
  assert.equal(mascararSegredos("token=abc123 fim"), "token=•••• fim");
  const entrada = validarEntrada({
    perfil: "X",
    avaliacoes: [av({ texto: "senha: hunter2 e Bearer abc.def-123" })],
  });
  assert.ok(!entrada.avaliacoes[0].texto.includes("hunter2"));
  assert.ok(!entrada.avaliacoes[0].texto.includes("abc.def-123"));
});

test("validação rejeita nota fora da faixa e lista vazia", () => {
  assert.throws(
    () => validarEntrada({ perfil: "X", avaliacoes: [av({ nota: 9 })] }),
    ErroReputacao,
  );
  assert.throws(() => validarEntrada({ perfil: "X", avaliacoes: [] }), ErroReputacao);
  assert.throws(() => validarEntrada(null), ErroReputacao);
});
