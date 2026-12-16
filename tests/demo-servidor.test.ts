import { test } from "node:test";
import assert from "node:assert/strict";
import { executarDemo, ENTRADA_DEMO } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";
import { criarServidor } from "../src/servidor.ts";
import { paginaHtml } from "../src/pagina.ts";

test("demo é determinística e mascara o segredo de exemplo", () => {
  const a = executarDemo();
  const b = executarDemo();
  assert.deepEqual(a, b);
  assert.equal(a.total, ENTRADA_DEMO.avaliacoes.length);
  assert.ok(!JSON.stringify(a).includes("exemplo-secreto-123"));
  assert.ok(a.notaJusta > 3.5 && a.notaJusta <= 5);
});

test("grafico é determinístico e cita a nota justa", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes(executarDemo().notaJusta.toFixed(2)));
});

test("página traz selo, paleta âmbar e nome do agente", () => {
  const html = paginaHtml(executarDemo());
  assert.ok(html.includes("Reputação"));
  assert.ok(html.includes("#f5b942"));
  assert.ok(html.includes("selo"));
});

test("servidor: health, demo, POST avaliar e página", async () => {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  const base = `http://127.0.0.1:${endereco.port}`;
  try {
    const health = await (await fetch(`${base}/api/health`)).json() as any;
    assert.equal(health.ok, true);
    assert.equal(health.agente, "ara288");
    assert.equal(health.porta, 2880);

    const demo = await (await fetch(`${base}/api/demo`)).json() as any;
    assert.equal(demo.ok, true);
    assert.equal(demo.resultado.total, executarDemo().total);

    const post = await fetch(`${base}/api/avaliar`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        perfil: "Teste",
        avaliacoes: [{ autor: "Ana", nota: 4, contexto: "geral", verificada: true, diasAtras: 1, texto: "bom serviço prestado" }],
      }),
    });
    const corpo = await post.json() as any;
    assert.equal(post.status, 200);
    assert.equal(corpo.resultado.perfil, "Teste");

    const ruim = await fetch(`${base}/api/avaliar`, { method: "POST", body: "{ops" });
    assert.equal(ruim.status, 400);

    const pagina = await (await fetch(`${base}/`)).text();
    assert.ok(pagina.includes("ARA 288"));
    const naoExiste = await fetch(`${base}/nada`);
    assert.equal(naoExiste.status, 404);
  } finally {
    servidor.close();
  }
});
