// Abre varias variantes, una tras otra, en el navegador de verdad: en cada una anota el estado del lienzo y fotografía la pantalla.
import http from "node:http"; import { execSync } from "node:child_process"; import fs from "node:fs";
const O = process.env.OUT; const [tag, shot] = process.argv.slice(2); const log = (x) => { fs.appendFileSync(`${O}/${tag}.txt`, x + "\n"); console.log(tag, x); };
const V = [
  ["v1", "/es", ""],
  ["ligera", "/es/v2?3d=ligera", ""],
  ["alta", "/es/v2?3d=alta", ""],
  ["sintransicion", "/es/v2?3d=alta", ".stage canvas{opacity:1!important;transition:none!important}"],
  ["sinfotos", "/es/v2?3d=alta", ".stage picture,.stage>img{display:none!important}"],
  ["sinvelos", "/es/v2?3d=alta", ".act::before,.head::before{display:none!important}.act,.act-text{animation:none!important;view-timeline:none!important}"],
  ["encima", "/es/v2?3d=alta", ".stage{z-index:50!important;pointer-events:none}"],
  ["minimo", "/_minimo", ""],
];
const MIN = `<!doctype html><html><head></head><body style="margin:0;background:#0a111c"><canvas style="position:fixed;inset:0;width:100%;height:100%"></canvas><script>const g=document.querySelector('canvas').getContext('webgl2',{alpha:false,antialias:false});let t=0;(function f(){requestAnimationFrame(f);t+=.02;g.clearColor(.8,.3+.3*Math.sin(t),.1,1);g.clear(16384)})()</script></body></html>`;
const piloto = (i) => `<script>try{sessionStorage.setItem('pref:motion','full')}catch(e){}
addEventListener('error',(e)=>fetch('/_i',{method:'POST',body:'ERROR '+e.message}));
const _ce=console.error;console.error=(...a)=>{fetch('/_i',{method:'POST',body:'console.error '+a.join(' ').slice(0,500)});_ce(...a)};const _cw=console.warn;console.warn=(...a)=>{fetch('/_i',{method:'POST',body:'console.warn '+a.join(' ').slice(0,500)});_cw(...a)};
addEventListener('load',async()=>{const w=(m)=>new Promise((r)=>setTimeout(r,m));const say=(t)=>fetch('/_i',{method:'POST',body:t});const name=${JSON.stringify(V[i][0])};
const st=document.createElement('style');st.textContent=${JSON.stringify(V[i][2])};document.head.append(st);
const t0=performance.now();const s=document.querySelector('.stage');while(s&&!s.hasAttribute('data-live')&&performance.now()-t0<12000)await w(100);
await w(1500);const probe=async(where)=>{const c=[...document.querySelectorAll('canvas')].find((x)=>x.width>400)||document.querySelector('canvas');if(!c)return say(name+' '+where+' sin lienzo');const cs=getComputedStyle(c);const g=c.getContext('webgl2');
const px=await new Promise((r)=>{let k=0;const f=()=>{if(++k<3)return requestAnimationFrame(f);if(!g)return r('sin gl');const old=g.getParameter(g.READ_FRAMEBUFFER_BINDING);g.bindFramebuffer(g.READ_FRAMEBUFFER,null);const o=[];for(const [x,y] of [[.95,.7],[.75,.45],[.5,.5]]){const a=new Uint8Array(4);g.readPixels((c.width*x)|0,(c.height*y)|0,1,1,g.RGBA,g.UNSIGNED_BYTE,a);o.push([...a].join(','))}g.bindFramebuffer(g.READ_FRAMEBUFFER,old);r(o.join(' '))};requestAnimationFrame(f);setTimeout(()=>r('sin rAF'),4000)});
await say(name+' '+where+' '+c.width+'x'+c.height+' en el DOM '+c.isConnected+' lienzos '+document.querySelectorAll('canvas').length+' opacidad '+cs.opacity+' visible '+cs.visibility+' perdido '+(g?g.isContextLost():'-')+' error '+(g?g.getError():'-')+' pixeles '+px+' vivo '+(s?s.hasAttribute('data-live'):'-')+' calidad '+(s?s.dataset.quality:'-'))};
await probe('arriba');await fetch('/_f?'+name+'-arriba');
const a=document.querySelectorAll('#method .act')[2];if(a){scrollTo(0,a.getBoundingClientRect().top+scrollY);await w(4500);await probe('mido');await fetch('/_f?'+name+'-mido')}
location.href=${JSON.stringify(i + 1 < V.length ? "/_v/" + (i + 1) : "/_fin")}})</script>`;
let now = 0;
http.createServer((q, r) => {
  if (q.url === "/_i") { let b = ""; q.on("data", (d) => (b += d)); q.on("end", () => (log(b), r.end("ok"))); return; }
  if (q.url.startsWith("/_f?")) { try { execSync(shot.replace("%", `${O}/${tag}-${q.url.slice(4).replace(/[^a-z0-9-]/g, "")}.png`)); } catch (e) { log("foto " + e.message.slice(0, 200)); } return r.end("ok"); }
  if (q.url === "/_fin") { r.end("fin"); log("FIN"); return void setTimeout(() => process.exit(0), 300); }
  const v = /^\/_v\/(\d+)/.exec(q.url); if (v) { now = +v[1]; r.writeHead(302, { location: V[now][1] }); return r.end(); }
  if (q.url === "/_minimo") { r.writeHead(200, { "content-type": "text/html" }); return r.end(MIN.replace("<head>", "<head>" + piloto(now))); }
  http.get({ port: 3100, path: q.url, headers: { ...q.headers, host: "localhost:3100", "accept-encoding": "identity" } }, (u) => { const h = { ...u.headers }; if (!/text\/html/.test(h["content-type"] || "")) { r.writeHead(u.statusCode, h); return u.pipe(r); } let b = ""; u.setEncoding("utf8"); u.on("data", (d) => (b += d)); u.on("end", () => { delete h["content-length"]; h["cache-control"] = "no-store"; r.writeHead(u.statusCode, h); r.end(b.replace("<head>", "<head>" + piloto(now))); }); }).on("error", (e) => (r.writeHead(502), r.end(e.message)));
}).listen(3200, () => log("abierto")); setTimeout(() => (log("SE ACABÓ EL TIEMPO"), process.exit(1)), 280000);
