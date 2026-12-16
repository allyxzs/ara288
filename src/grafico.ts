// grafico.ts — SVG determinístico gerado pelo próprio código:
// média por contexto (barras âmbar) e a nota justa como marcador.
import { executarDemo } from "./demo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function gerarGrafico(): string {
  const r = executarDemo();
  const largura = 760;
  const altura = 120 + r.contextos.length * 56;
  const x0 = 190;
  const xMax = 640;
  const escala = (nota: number) => x0 + ((nota - 0) / 5) * (xMax - x0);
  const barras = r.contextos
    .map((c, i) => {
      const y = 92 + i * 56;
      const w = Math.max(4, escala(c.media) - x0);
      return [
        `<text x="24" y="${y + 20}" fill="#e8ddc9" font-size="16">${esc(c.contexto)} (${c.total})</text>`,
        `<rect x="${x0}" y="${y}" width="${xMax - x0}" height="26" rx="13" fill="#2b2620"/>`,
        `<rect x="${x0}" y="${y}" width="${w.toFixed(1)}" height="26" rx="13" fill="url(#ambar)"/>`,
        `<text x="${(escala(c.media) + 12).toFixed(1)}" y="${y + 20}" fill="#f5b942" font-size="16" font-weight="bold">${c.media.toFixed(2)}</text>`,
      ].join("\n");
    })
    .join("\n");
  const mx = escala(r.notaJusta).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" font-family="DejaVu Sans, sans-serif">
<defs><linearGradient id="ambar" x1="0" x2="1"><stop offset="0" stop-color="#b97a1e"/><stop offset="1" stop-color="#f5b942"/></linearGradient></defs>
<rect width="${largura}" height="${altura}" rx="18" fill="#171512"/>
<text x="24" y="40" fill="#f5b942" font-size="22" font-weight="bold">ARA 288 · média por contexto</text>
<text x="24" y="64" fill="#a99f8a" font-size="14">${esc(r.perfil)} · nota justa ${r.notaJusta.toFixed(2)} · confiança ${r.confianca}/100 · ${esc(r.selo)}</text>
${barras}
<line x1="${mx}" y1="80" x2="${mx}" y2="${altura - 24}" stroke="#ffe1a1" stroke-width="2" stroke-dasharray="5 4"/>
<text x="${mx}" y="${altura - 6}" fill="#ffe1a1" font-size="13" text-anchor="middle">nota justa</text>
</svg>
`;
}
