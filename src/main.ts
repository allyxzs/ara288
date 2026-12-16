// main.ts — CLI do ARA 288 · Reputação & Confiança.
import { readFileSync } from "node:fs";
import { executarDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { analisar, formatar, validarEntrada, ErroReputacao } from "./reputacao.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

const AJUDA = `ARA 288 · Reputação & Confiança — avaliações justas e histórico confiável

Uso:
  ara288 demo                       demonstração determinística offline
  ara288 avaliar <arquivo.json>     analisa perfil + avaliações do arquivo
  ara288 grafico                    imprime o SVG (média por contexto)
  ara288 serve [--porta N]          sobe a UI em 127.0.0.1:${PORTA_PADRAO}
  ara288 --version                  versão
  ara288 ajuda                      esta ajuda

Local e privado: nada sai da sua máquina; segredos são mascarados.`;

function main(argv: string[]): number {
  const [comando, ...resto] = argv;
  try {
    switch (comando) {
      case undefined:
      case "ajuda":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "-v":
        console.log(`ara288 ${VERSAO}`);
        return 0;
      case "demo":
        console.log(formatar(executarDemo()));
        return 0;
      case "grafico":
        process.stdout.write(gerarGrafico());
        return 0;
      case "avaliar": {
        if (!resto[0]) throw new ErroReputacao("uso: ara288 avaliar <arquivo.json>");
        let dados: unknown;
        try {
          dados = JSON.parse(readFileSync(resto[0], "utf8"));
        } catch {
          throw new ErroReputacao(`não consegui ler JSON válido de ${resto[0]}`);
        }
        console.log(formatar(analisar(validarEntrada(dados))));
        return 0;
      }
      case "serve": {
        let porta = PORTA_PADRAO;
        const i = resto.indexOf("--porta");
        if (i >= 0) {
          porta = Number(resto[i + 1]);
          if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
            throw new ErroReputacao("--porta precisa ser um número entre 1 e 65535");
          }
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
        return 2;
    }
  } catch (erro) {
    if (erro instanceof ErroReputacao) {
      console.error(`erro: ${erro.message}`);
      return 1;
    }
    throw erro;
  }
}

process.exitCode = main(process.argv.slice(2));
