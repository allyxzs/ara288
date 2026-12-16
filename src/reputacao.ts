// reputacao.ts — núcleo do ARA 288 · Reputação & Confiança.
// Avaliações justas: nota ponderada por verificação e recência,
// encolhimento bayesiano para amostras pequenas e sinais
// anti-manipulação (rajada, duplicidade, autor repetido, extremos).
// Tudo local e determinístico; segredos na entrada são mascarados.

export class ErroReputacao extends Error {}

export interface Avaliacao {
  autor: string;
  nota: number; // 1..5
  contexto: string;
  verificada: boolean;
  diasAtras: number;
  texto: string;
}

export interface Entrada {
  perfil: string;
  avaliacoes: Avaliacao[];
}

export interface ContextoResumo {
  contexto: string;
  total: number;
  media: number;
}

export interface Alerta {
  tipo: string;
  detalhe: string;
}

export interface Resultado {
  perfil: string;
  total: number;
  verificadas: number;
  notaBruta: number;
  notaJusta: number;
  confianca: number; // 0..100
  selo: string;
  contextos: ContextoResumo[];
  alertas: Alerta[];
  recomendacoes: string[];
  recentes: Avaliacao[];
}

const PRIOR_NOTA = 3.6;
const PRIOR_PESO = 4;

export function mascararSegredos(texto: string): string {
  return texto
    .replace(
      /\b(token|senha|password|api[_-]?key|secret|segredo)\s*[:=]\s*\S+/gi,
      "$1=••••",
    )
    .replace(/\bBearer\s+[A-Za-z0-9._-]+/gi, "Bearer ••••")
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, "••••");
}

function ehObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function validarEntrada(dados: unknown): Entrada {
  if (!ehObjeto(dados)) throw new ErroReputacao("entrada precisa ser um objeto JSON");
  const perfil = dados.perfil;
  if (typeof perfil !== "string" || perfil.trim() === "") {
    throw new ErroReputacao("campo 'perfil' (texto) é obrigatório");
  }
  if (!Array.isArray(dados.avaliacoes) || dados.avaliacoes.length === 0) {
    throw new ErroReputacao("campo 'avaliacoes' precisa ser uma lista não vazia");
  }
  const avaliacoes: Avaliacao[] = dados.avaliacoes.map((item, i) => {
    if (!ehObjeto(item)) throw new ErroReputacao(`avaliacoes[${i}] precisa ser objeto`);
    const autor = item.autor;
    const nota = item.nota;
    const contexto = item.contexto ?? "geral";
    const verificada = item.verificada ?? false;
    const diasAtras = item.diasAtras ?? 0;
    const texto = item.texto ?? "";
    if (typeof autor !== "string" || autor.trim() === "") {
      throw new ErroReputacao(`avaliacoes[${i}].autor é obrigatório`);
    }
    if (typeof nota !== "number" || nota < 1 || nota > 5) {
      throw new ErroReputacao(`avaliacoes[${i}].nota precisa estar entre 1 e 5`);
    }
    if (typeof contexto !== "string" || typeof texto !== "string") {
      throw new ErroReputacao(`avaliacoes[${i}].contexto/texto precisam ser texto`);
    }
    if (typeof verificada !== "boolean") {
      throw new ErroReputacao(`avaliacoes[${i}].verificada precisa ser true/false`);
    }
    if (typeof diasAtras !== "number" || diasAtras < 0) {
      throw new ErroReputacao(`avaliacoes[${i}].diasAtras precisa ser número >= 0`);
    }
    return {
      autor: mascararSegredos(autor.trim()),
      nota,
      contexto: contexto.trim() === "" ? "geral" : contexto.trim(),
      verificada,
      diasAtras,
      texto: mascararSegredos(texto),
    };
  });
  return { perfil: mascararSegredos(perfil.trim()), avaliacoes };
}

function peso(a: Avaliacao): number {
  const verificacao = a.verificada ? 1.6 : 0.7;
  const recencia = 1 / (1 + a.diasAtras / 180);
  return verificacao * recencia;
}

const arred = (n: number): number => Math.round(n * 100) / 100;

function normalizarTexto(t: string): string {
  return t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function analisar(entrada: Entrada): Resultado {
  const { avaliacoes } = entrada;
  const total = avaliacoes.length;
  const verificadas = avaliacoes.filter((a) => a.verificada).length;
  const notaBruta = arred(avaliacoes.reduce((s, a) => s + a.nota, 0) / total);

  let somaPeso = 0;
  let somaPonderada = 0;
  for (const a of avaliacoes) {
    const p = peso(a);
    somaPeso += p;
    somaPonderada += p * a.nota;
  }
  // Encolhimento: poucas avaliações não viram nota máxima nem mínima.
  const notaJusta = arred(
    (somaPonderada + PRIOR_PESO * PRIOR_NOTA) / (somaPeso + PRIOR_PESO),
  );

  const porContexto = new Map<string, { total: number; soma: number }>();
  for (const a of avaliacoes) {
    const c = porContexto.get(a.contexto) ?? { total: 0, soma: 0 };
    c.total += 1;
    c.soma += a.nota;
    porContexto.set(a.contexto, c);
  }
  const contextos: ContextoResumo[] = [...porContexto.entries()]
    .map(([contexto, c]) => ({
      contexto,
      total: c.total,
      media: arred(c.soma / c.total),
    }))
    .sort((x, y) => y.total - x.total || x.contexto.localeCompare(y.contexto));

  const alertas: Alerta[] = [];
  const textos = new Map<string, number>();
  for (const a of avaliacoes) {
    const t = normalizarTexto(a.texto);
    if (t.length >= 12) textos.set(t, (textos.get(t) ?? 0) + 1);
  }
  const duplicados = [...textos.values()].filter((n) => n >= 2).length;
  if (duplicados > 0) {
    alertas.push({
      tipo: "texto-duplicado",
      detalhe: `${duplicados} texto(s) de avaliação repetido(s) — possível cópia ou campanha combinada.`,
    });
  }
  const autores = new Map<string, number>();
  for (const a of avaliacoes) autores.set(a.autor, (autores.get(a.autor) ?? 0) + 1);
  const repetidos = [...autores.entries()].filter(([, n]) => n >= 3);
  if (repetidos.length > 0) {
    alertas.push({
      tipo: "autor-repetido",
      detalhe: `autor(es) com 3+ avaliações: ${repetidos.map(([a, n]) => `${a} (${n})`).join(", ")}.`,
    });
  }
  const rajada = avaliacoes.filter((a) => a.diasAtras <= 2).length;
  if (rajada >= 4 && rajada / total >= 0.4) {
    alertas.push({
      tipo: "rajada",
      detalhe: `${rajada} de ${total} avaliações chegaram nos últimos 2 dias — ritmo atípico.`,
    });
  }
  const extremos = avaliacoes.filter((a) => a.nota === 1 || a.nota === 5).length;
  if (total >= 5 && extremos / total >= 0.85) {
    alertas.push({
      tipo: "so-extremos",
      detalhe: `${extremos} de ${total} notas são 1 ou 5, sem meio-termo — padrão de polarização.`,
    });
  }
  if (verificadas / total < 0.3) {
    alertas.push({
      tipo: "pouca-verificacao",
      detalhe: `só ${verificadas} de ${total} avaliações são verificadas.`,
    });
  }

  const confianca = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        Math.min(40, total * 4) +
          (verificadas / total) * 30 +
          Math.min(20, contextos.length * 5) -
          alertas.length * 8,
      ),
    ),
  );

  let selo: string;
  if (alertas.length >= 2 || confianca < 35) selo = "Em observação";
  else if (notaJusta >= 4.5 && confianca >= 70) selo = "Selo Ouro";
  else if (notaJusta >= 4.0 && confianca >= 55) selo = "Selo Prata";
  else if (notaJusta >= 3.5) selo = "Selo Bronze";
  else selo = "Em construção";

  const recomendacoes: string[] = [];
  if (verificadas / total < 0.6) {
    recomendacoes.push("Priorize avaliações verificadas (compra/atendimento confirmado): pesam mais e sobem a confiança.");
  }
  if (contextos.length < 3) {
    recomendacoes.push("Peça avaliação por contexto (qualidade, prazo, atendimento): nota única esconde onde melhorar.");
  }
  const pior = [...contextos].sort((x, y) => x.media - y.media)[0];
  if (pior && pior.media < notaJusta - 0.4) {
    recomendacoes.push(`Contexto mais fraco: ${pior.contexto} (média ${pior.media.toFixed(2)}). É onde a reputação vaza.`);
  }
  if (alertas.length > 0) {
    recomendacoes.push("Revise os alertas anti-manipulação antes de exibir o selo publicamente.");
  }
  if (recomendacoes.length === 0) {
    recomendacoes.push("Histórico saudável: mantenha o ritmo de avaliações verificadas e responda às recentes.");
  }

  const recentes = [...avaliacoes]
    .sort((x, y) => x.diasAtras - y.diasAtras || x.autor.localeCompare(y.autor))
    .slice(0, 5);

  return {
    perfil: entrada.perfil,
    total,
    verificadas,
    notaBruta,
    notaJusta,
    confianca,
    selo,
    contextos,
    alertas,
    recomendacoes,
    recentes,
  };
}

export function formatar(r: Resultado): string {
  const linhas = [
    `ARA 288 · Reputação & Confiança — ${r.perfil}`,
    `Nota justa: ${r.notaJusta.toFixed(2)} (bruta ${r.notaBruta.toFixed(2)}) · confiança ${r.confianca}/100 · ${r.selo}`,
    `Avaliações: ${r.total} (${r.verificadas} verificadas)`,
    "Por contexto:",
    ...r.contextos.map((c) => `  - ${c.contexto}: média ${c.media.toFixed(2)} em ${c.total}`),
    r.alertas.length ? "Alertas anti-manipulação:" : "Alertas anti-manipulação: nenhum",
    ...r.alertas.map((a) => `  ⚠ [${a.tipo}] ${a.detalhe}`),
    "Recomendações:",
    ...r.recomendacoes.map((x) => `  • ${x}`),
  ];
  return linhas.join("\n");
}
