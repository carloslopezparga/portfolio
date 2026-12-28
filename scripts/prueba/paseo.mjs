// Prueba temporal: recorre páginas en el Safari de un iPhone o un iPad simulados, sin 3D, y en cada sitio mide y hace una foto.
import http from "node:http"; import { execSync } from "node:child_process"; import fs from "node:fs";
const O = process.env.OUT; const [tag, shot, open, max = "1500"] = process.argv.slice(2);
const STEPS = JSON.parse(process.env.PASOS); let step = 0, hello = false;
const log = (x) => { fs.appendFileSync(`${O}/${tag}.txt`, x + "\n"); console.log(tag, x); };
const PILOT = () => `<script>(function(){const say=(t)=>fetch('/_i',{method:'POST',body:t}).catch(()=>{});addEventListener('error',(e)=>say('ERROR '+e.message));addEventListener('unhandledrejection',(e)=>say('PROMESA '+(e.reason&&e.reason.message||e.reason)));
addEventListener('load',async()=>{const S=${JSON.stringify(STEPS[step])};const w=(m)=>new Promise((r)=>setTimeout(r,m));await w(1800);
if(S===0||${step}===0)await say('ua '+navigator.userAgent+' ventana '+innerWidth+'x'+innerHeight+'@'+devicePixelRatio);
if(S.js){try{await say(S.n+' mide '+JSON.stringify(await (0,eval)('('+S.js+')')()))}catch(e){await say(S.n+' mide ERROR '+e.message)}}for(const q of S.a){const e=typeof q==='string'?document.querySelector(q):null;const y=e?e.getBoundingClientRect().top+scrollY-(S.aire||70):q*(document.documentElement.scrollHeight-innerHeight);scrollTo({top:Math.max(0,y),behavior:'instant'});await w(S.w||1500);
const over=document.documentElement.scrollWidth-document.documentElement.clientWidth;const big=[...document.querySelectorAll('main *')].filter((x)=>{const r=x.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&getComputedStyle(x).position!=='absolute'&&!x.closest('[class*=stage],.sr-only')}).slice(0,3).map((x)=>x.tagName+'.'+x.className);
await say(S.n+' '+q+(e||typeof q!=='string'?'':' NO ESTÁ')+' y '+Math.round(scrollY)+' se sale '+over+(big.length?' ANCHOS '+big.join(' '):''));await fetch('/_f?'+S.n+'-'+String(S.a.indexOf(q)).padStart(2,'0'))}
const nx=await(await fetch('/_sig',{method:'POST',body:S.n})).text();if(nx)location.href=nx})})()</script>`;
const body = (q, f) => { const b = []; q.on("data", (d) => b.push(d)); q.on("end", () => f(Buffer.concat(b).toString())); };
http.createServer((q, r) => {
  if (q.url === "/_hola") { if (!hello) log("primer contacto a los " + Math.round(process.uptime()) + " s"); hello = true; r.writeHead(200, { "content-type": "text/html", "cache-control": "no-store" }); return r.end(`<!doctype html><meta name=viewport content="width=device-width"><p>hola</p><script>setTimeout(()=>location.href=${JSON.stringify(STEPS[step].url)},1500)</script>`); }
  if (q.url === "/_i") return body(q, (b) => (log(b), r.end("ok")));
  if (q.url.startsWith("/_f?")) { try { execSync(shot.replace("%", `${O}/${tag}-${String(step).padStart(2, "0")}-${q.url.slice(4).replace(/[^a-z0-9-]/g, "")}.png`), { timeout: 25000, stdio: "pipe" }); } catch (e) { log("foto " + e.message.slice(0, 160)); } return r.end("ok"); }
  if (q.url === "/_sig") return body(q, () => { step++; if (step < STEPS.length) return r.end(STEPS[step].url); r.end(""); log("FIN"); setTimeout(() => process.exit(0), 300); });
  http.get({ port: 3100, path: q.url, headers: { ...q.headers, host: "localhost:3100", "accept-encoding": "identity" } }, (u) => { const h = { ...u.headers }; if (!/text\/html/.test(h["content-type"] || "")) { r.writeHead(u.statusCode, h); return u.pipe(r); } let b = ""; u.setEncoding("utf8"); u.on("data", (d) => (b += d)); u.on("end", () => { delete h["content-length"]; h["cache-control"] = "no-store"; r.writeHead(u.statusCode, h); r.end(b.replace("<head>", () => "<head>" + PILOT())); }); }).on("error", (e) => (r.writeHead(502), r.end(e.message)));
}).listen(3200, () => log("abierto"));
const knock = () => { if (hello) return; log("abre la página a los " + Math.round(process.uptime()) + " s"); try { execSync(open, { timeout: 40000, stdio: "pipe" }); } catch (e) { log("abrir " + e.message.slice(0, 200)); } setTimeout(knock, 45000); };
setTimeout(knock, 1500); setTimeout(() => (log("SE ACABÓ EL TIEMPO en el paso " + step), process.exit(1)), +max * 1000);
