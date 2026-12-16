// servidor.ts — HTTP local do ARA 288, só em 127.0.0.1:2880.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";
import { analisar, validarEntrada, ErroReputacao } from "./reputacao.ts";

export const PORTA_PADRAO = 2880;
export const VERSAO = "1.0.0";
const LIMITE_CORPO = 1024 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

async function lerCorpo(req: IncomingMessage): Promise<string> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroReputacao("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  return Buffer.concat(pedacos).toString("utf8");
}

export function criarServidor(): Server {
  const demo = executarDemo();
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const caminho = url.pathname;
    try {
      if (caminho === "/") {
        if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        const html = paginaHtml(demo);
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html),
          "cache-control": "no-store",
        });
        return res.end(html);
      }
      if (caminho === "/api/health") {
        if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        return responderJson(res, 200, {
          ok: true, agente: "ara288", nome: "Reputação & Confiança",
          versao: VERSAO, porta: PORTA_PADRAO,
        });
      }
      if (caminho === "/api/demo") {
        if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        return responderJson(res, 200, { ok: true, resultado: demo });
      }
      if (caminho === "/api/avaliar") {
        if (req.method !== "POST") return responderJson(res, 405, { ok: false, erro: "use POST /api/avaliar" });
        let dados: unknown;
        try {
          dados = JSON.parse(await lerCorpo(req));
        } catch (e) {
          if (e instanceof ErroReputacao) throw e;
          throw new ErroReputacao("corpo não é JSON válido");
        }
        return responderJson(res, 200, { ok: true, resultado: analisar(validarEntrada(dados)) });
      }
      return responderJson(res, 404, { ok: false, erro: `rota não encontrada: ${caminho}` });
    } catch (erro) {
      if (erro instanceof ErroReputacao) {
        return responderJson(res, 400, { ok: false, erro: erro.message });
      }
      return responderJson(res, 500, { ok: false, erro: "erro interno" });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 288 · Reputação & Confiança em http://127.0.0.1:${porta}/`);
    console.log("Selo âmbar no grafite. Ctrl+C para fechar.");
  });
  return servidor;
}
