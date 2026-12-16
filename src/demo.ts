// demo.ts — demonstração determinística offline (dados fictícios,
// data de referência fixa: diasAtras relativos, sem relógio).
import { analisar, validarEntrada } from "./reputacao.ts";
import type { Resultado } from "./reputacao.ts";

export const ENTRADA_DEMO = {
  perfil: "Ateliê Aurora (fictício)",
  avaliacoes: [
    { autor: "Marina F.", nota: 5, contexto: "qualidade", verificada: true, diasAtras: 3, texto: "Acabamento impecável, chegou antes do prazo." },
    { autor: "Rui T.", nota: 5, contexto: "prazo", verificada: true, diasAtras: 6, texto: "Entregou dois dias antes do combinado." },
    { autor: "Lia P.", nota: 4, contexto: "atendimento", verificada: true, diasAtras: 9, texto: "Respondeu rápido, só faltou foto do processo." },
    { autor: "Otávio M.", nota: 5, contexto: "qualidade", verificada: true, diasAtras: 14, texto: "Material melhor do que o anunciado." },
    { autor: "Bia S.", nota: 4, contexto: "preço", verificada: false, diasAtras: 20, texto: "Justo pelo que entrega, mas não é barato." },
    { autor: "Caio R.", nota: 5, contexto: "atendimento", verificada: true, diasAtras: 27, texto: "Trocou a peça sem burocracia. token=exemplo-secreto-123" },
    { autor: "Dora L.", nota: 3, contexto: "prazo", verificada: true, diasAtras: 35, texto: "Atrasou uma semana, avisou só no fim." },
    { autor: "Enzo V.", nota: 5, contexto: "qualidade", verificada: true, diasAtras: 44, texto: "Segunda compra, padrão mantido." },
    { autor: "Fafa N.", nota: 4, contexto: "preço", verificada: true, diasAtras: 58, texto: "Vale o preço em promoção." },
    { autor: "Guto A.", nota: 5, contexto: "prazo", verificada: false, diasAtras: 73, texto: "Chegou certinho na data." },
    { autor: "Helo B.", nota: 4, contexto: "atendimento", verificada: true, diasAtras: 90, texto: "Atenciosa do início ao fim." },
    { autor: "Igor C.", nota: 5, contexto: "qualidade", verificada: true, diasAtras: 120, texto: "Recomendo de olhos fechados." },
  ],
};

export function executarDemo(): Resultado {
  return analisar(validarEntrada(ENTRADA_DEMO));
}
