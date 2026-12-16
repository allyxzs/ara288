// pagina.ts — UI grafite âmbar: selo circular-herói com a nota justa,
// pílulas de navegação, cartões de vidro e barras por contexto.
import type { Resultado } from "./reputacao.ts";

export function paginaHtml(demo: Resultado): string {
  const dados = JSON.stringify(demo).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 288 — Reputação &amp; Confiança</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,'Segoe UI',sans-serif;color:#f0e7d3;
background:radial-gradient(900px 500px at 85% -10%,#4a3510 0,transparent 55%),
radial-gradient(700px 420px at -10% 110%,#33270f 0,transparent 50%),#171512;min-height:100vh}
header{max-width:1080px;margin:0 auto;padding:26px 20px 6px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between}
h1{margin:0;font-size:30px;letter-spacing:.3px}h1 .n{color:#f5b942}
.sub{color:#a99f8a;margin:4px 0 0}
nav{display:flex;gap:8px;background:rgba(255,255,255,.05);border:1px solid rgba(245,185,66,.25);
border-radius:999px;padding:5px;backdrop-filter:blur(8px)}
nav button{border:0;background:transparent;color:#d8ccb2;font:inherit;padding:7px 16px;border-radius:999px;cursor:pointer}
nav button.ativo{background:linear-gradient(120deg,#b97a1e,#f5b942);color:#241a05;font-weight:700}
main{max-width:1080px;margin:0 auto;padding:16px 20px 40px;display:grid;grid-template-columns:340px 1fr;gap:18px}
@media(max-width:820px){main{grid-template-columns:1fr}}
.cartao{background:rgba(255,255,255,.045);border:1px solid rgba(245,185,66,.22);border-radius:22px;
padding:20px;backdrop-filter:blur(10px);box-shadow:0 18px 40px rgba(0,0,0,.45)}
.selo{width:230px;height:230px;margin:6px auto;border-radius:50%;display:flex;flex-direction:column;
align-items:center;justify-content:center;text-align:center;
background:radial-gradient(circle at 35% 30%,#3a2f1c,#211b12 70%);
border:3px solid #f5b942;outline:2px dashed rgba(245,185,66,.55);outline-offset:7px;
box-shadow:0 0 44px rgba(245,185,66,.28),inset 0 0 30px rgba(0,0,0,.6)}
.selo .nota{font-size:64px;font-weight:800;color:#f5b942;line-height:1}
.selo .rotulo{color:#ffe1a1;letter-spacing:2px;text-transform:uppercase;font-size:13px;margin-top:6px}
.selo .conf{color:#a99f8a;font-size:13px;margin-top:4px}
.estrelas{color:#f5b942;font-size:20px;letter-spacing:3px;text-align:center}
h2{margin:0 0 14px;font-size:19px}
.linha{margin:0 0 14px}.linha .topo{display:flex;justify-content:space-between;color:#d8ccb2}
.trilho{height:14px;border-radius:999px;background:#2b2620;overflow:hidden;margin-top:5px}
.barra{height:100%;border-radius:999px;background:linear-gradient(90deg,#b97a1e,#f5b942);transition:width .6s}
.alerta{border-left:4px solid #e05d44;background:rgba(224,93,68,.1);border-radius:10px;padding:10px 14px;margin:0 0 10px}
.ok{border-left:4px solid #7fb069;background:rgba(127,176,105,.1);border-radius:10px;padding:10px 14px}
.av{border-bottom:1px dashed rgba(245,185,66,.25);padding:9px 0}.av .meta{color:#a99f8a;font-size:13px}
.chip{display:inline-block;background:rgba(245,185,66,.14);color:#ffe1a1;border-radius:999px;padding:1px 10px;font-size:12px}
textarea{width:100%;min-height:150px;background:#100e0b;color:#f0e7d3;border:1px solid rgba(245,185,66,.35);
border-radius:14px;padding:12px;font-family:ui-monospace,monospace;font-size:12px}
button.acao{background:linear-gradient(120deg,#b97a1e,#f5b942);border:0;color:#241a05;font-weight:700;
border-radius:999px;padding:10px 22px;font:inherit;cursor:pointer}
.nota-rodape{color:#a99f8a;font-size:13px}
.oculto{display:none}
</style></head><body>
<header><div><h1><span class="n">ARA 288</span> · Reputação &amp; Confiança</h1>
<p class="sub">Avaliações justas e histórico confiável — local, em 127.0.0.1:2880</p></div>
<nav><button data-aba="resumo" class="ativo">Resumo</button><button data-aba="recentes">Recentes</button><button data-aba="analisar">Analisar</button></nav></header>
<main>
<section class="cartao"><div class="selo"><div class="nota" id="nota">–</div>
<div class="rotulo" id="selo">selo</div><div class="conf" id="conf">confiança –</div></div>
<p class="estrelas" id="estrelas"></p>
<p style="text-align:center" id="perfil"></p>
<p class="nota-rodape">A nota justa pondera verificação e recência e encolhe amostras
pequenas em direção a 3,6 — três notas 5 não viram perfeição eterna.</p></section>
<div>
<section class="cartao" id="aba-resumo"><h2>Média por contexto</h2><div id="contextos"></div>
<h2 style="margin-top:22px">Alertas anti-manipulação</h2><div id="alertas"></div>
<h2 style="margin-top:22px">Recomendações</h2><div id="recomendacoes"></div></section>
<section class="cartao oculto" id="aba-recentes"><h2>Avaliações recentes (com contexto)</h2><div id="recentes"></div></section>
<section class="cartao oculto" id="aba-analisar"><h2>Analisar outro perfil</h2>
<p class="nota-rodape">Cole JSON com <code>perfil</code> e <code>avaliacoes</code>
(autor, nota 1–5, contexto, verificada, diasAtras, texto). Análise 100% local;
segredos no texto são mascarados (••••).</p>
<textarea id="entrada" aria-label="JSON de avaliações"></textarea>
<p><button class="acao" id="rodar">Calcular reputação</button></p><div id="erro"></div></section>
</div></main>
<script>
let dados=${dados};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mostrar(d){dados=d;
 document.getElementById('nota').textContent=d.notaJusta.toFixed(2).replace('.',',');
 document.getElementById('selo').textContent=d.selo;
 document.getElementById('conf').textContent='confiança '+d.confianca+'/100 · '+d.total+' avaliações ('+d.verificadas+' verificadas)';
 document.getElementById('perfil').innerHTML='<b>'+esc(d.perfil)+'</b><br><span class="chip">nota bruta '+d.notaBruta.toFixed(2)+'</span>';
 const cheias=Math.round(d.notaJusta);
 document.getElementById('estrelas').textContent='★'.repeat(cheias)+'☆'.repeat(5-cheias);
 document.getElementById('contextos').innerHTML=d.contextos.map(c=>
  '<div class="linha"><div class="topo"><span>'+esc(c.contexto)+' · '+c.total+'</span><b>'+c.media.toFixed(2)+'</b></div>'+
  '<div class="trilho"><div class="barra" style="width:'+(c.media/5*100)+'%"></div></div></div>').join('');
 document.getElementById('alertas').innerHTML=d.alertas.length?
  d.alertas.map(a=>'<div class="alerta"><b>'+esc(a.tipo)+'</b> — '+esc(a.detalhe)+'</div>').join(''):
  '<div class="ok">Nenhum sinal de manipulação neste histórico.</div>';
 document.getElementById('recomendacoes').innerHTML=d.recomendacoes.map(r=>'<p>• '+esc(r)+'</p>').join('');
 document.getElementById('recentes').innerHTML=d.recentes.map(a=>
  '<div class="av"><b>'+esc(a.autor)+'</b> <span class="chip">'+esc(a.contexto)+'</span> '+
  (a.verificada?'<span class="chip">verificada</span>':'')+'<div>'+esc(a.texto)+'</div>'+
  '<div class="meta">nota '+a.nota+' · há '+a.diasAtras+' dia(s)</div></div>').join('');
}
mostrar(dados);
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('ativo',x===b));
 ['resumo','recentes','analisar'].forEach(a=>
  document.getElementById('aba-'+a).classList.toggle('oculto',a!==b.dataset.aba));});
document.getElementById('rodar').onclick=async()=>{
 const r=await fetch('/api/avaliar',{method:'POST',headers:{'content-type':'application/json'},
  body:document.getElementById('entrada').value});
 const d=await r.json();
 if(d.erro){document.getElementById('erro').innerHTML='<div class="alerta">'+esc(d.erro)+'</div>';return;}
 document.getElementById('erro').innerHTML='';mostrar(d.resultado);
 document.querySelector('nav button').click();};
</script></body></html>`;
}
