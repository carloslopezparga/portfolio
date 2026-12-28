// Safari de verdad e iPhone simulado: pasear por los proyectos con el 3D en directo y medir cada cambio de página.
process.on("uncaughtException", (e) => console.log("aviso", e.message));
import http from "node:http"; import { execSync, spawn } from "node:child_process"; import fs from "node:fs";
const O = process.env.OUT; const [tag, tier = "?3d=alta", many = "19"] = process.argv.slice(2); const UD = process.env.UDID;
const log = (x) => { fs.appendFileSync(`${O}/${tag}.txt`, x + "\n"); console.log(tag, x); }; const sh = (c, t = 240000) => { try { return execSync(c, { timeout: t, stdio: "pipe" }).toString(); } catch (e) { return "ERR " + String(e.message).slice(0, 120); } }; const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
const PILOT = `<script>try{sessionStorage.setItem('pref:motion','full')}catch(e){}
(function(){const say=(t)=>fetch('/_i',{method:'POST',body:t}).catch(()=>{});addEventListener('error',(e)=>say('ERROR '+e.message));addEventListener('unhandledrejection',(e)=>say('PROMESA '+(e.reason&&e.reason.message||e.reason)));
let g=[],l=0;(function f(t){requestAnimationFrame(f);if(l)g.push([t,t-l]);l=t})(performance.now());const w=(m)=>new Promise((r)=>setTimeout(r,m));const vis=(q)=>[...document.querySelectorAll(q)].filter((e)=>e.getClientRects().length);
const big=(a,b)=>{const v=g.filter((x)=>x[0]>=a&&x[0]<=b).map((x)=>x[1]).sort((x,y)=>x-y);return {peor:Math.round(v.at(-1)||0),perdido:Math.round(v.filter((x)=>x>50).reduce((s,x)=>s+x,0)),mitad:+(v[v.length>>1]||0).toFixed(1)}};
addEventListener('load',async()=>{const st=document.querySelector('.stage');const live=()=>st.hasAttribute('data-live');const t0=performance.now();while(!live()&&performance.now()-t0<60000)await w(50);const c0=document.querySelector('.stage canvas');
await say(JSON.stringify({ua:navigator.userAgent.slice(-60),directo:live(),tarda:Math.round(performance.now()-t0),ventana:innerWidth+'x'+innerHeight+'@'+devicePixelRatio,nivel:st.dataset.tier}));await w(2500);
const dump=async(n)=>{const c=document.querySelector('.stage canvas');if(!live())return say(n+' en fotos');const G=c.getContext('webgl2');const F=Math.max(1,Math.round(c.width/480));const W=Math.floor(c.width/F),H=Math.floor(c.height/F);let best=null,top=-1;
for(let i=0;i<4;i++)await new Promise((r)=>requestAnimationFrame(()=>{const o=G.getParameter(G.READ_FRAMEBUFFER_BINDING),p=G.getParameter(G.PIXEL_PACK_BUFFER_BINDING);G.bindFramebuffer(G.READ_FRAMEBUFFER,null);G.bindBuffer(G.PIXEL_PACK_BUFFER,null);const a=new Uint8Array(c.width*c.height*4);G.readPixels(0,0,c.width,c.height,G.RGBA,G.UNSIGNED_BYTE,a);G.bindFramebuffer(G.READ_FRAMEBUFFER,o);G.bindBuffer(G.PIXEL_PACK_BUFFER,p);let s=0,k=0;for(let j=0;j<a.length;j+=68){s+=a[j+1];k++}s/=k;if(s>top){top=s;best=a}r()}));
const o=new Uint8Array(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let q=0;q<3;q++)o[(y*W+x)*3+q]=best[((c.height-1-y*F)*c.width+x*F)*4+q];await fetch('/_p?'+n+'-'+W+'x'+H,{method:'POST',body:o});return top.toFixed(1)};
const go=async(el,n)=>{const from=location.pathname;const t=performance.now();el.click();while(location.pathname===from&&performance.now()-t<15000)await w(16);const t1=performance.now();await w(2600);const b=big(t,performance.now());return {n,a:location.pathname.split('/').pop(),abre:Math.round(t1-t),...b,directo:live(),mismo:document.querySelector('.stage canvas')===c0,arriba:Math.round(scrollY),calidad:st.dataset.quality||'completa'}};
vis('.wall a')[0].scrollIntoView();await w(1500);const N=${many};const sums=[];
for(let i=0;i<N;i++){const el=i?vis('.then > a')[0]:vis('.wall a')[0];if(!el){await say('sin enlace en '+location.pathname);break}const r=await go(el,i+1);r.luz=await dump('p'+String(i+1).padStart(2,'0'));sums.push(r);await say(JSON.stringify(r));scrollTo(0,document.documentElement.scrollHeight);await w(700)}
const t=performance.now();history.back();await w(2500);await say('atrás: '+JSON.stringify({a:location.pathname.split('/').pop(),...big(t,performance.now()),directo:live(),mismo:document.querySelector('.stage canvas')===c0}));
const h=vis('.hd-nav a[href*="#experience"]')[0];if(h){h.click();await w(3500);const e=vis('#experience')[0];await say('a Experiencia: '+JSON.stringify({a:location.pathname,queda:e?Math.round(e.getBoundingClientRect().top):null,directo:live()}));}
const med=(k)=>sums.map((x)=>x[k]).sort((a,b)=>a-b)[sums.length>>1];await say('RESUMEN '+JSON.stringify({paginas:sums.length,peor:med('peor'),peorDeTodas:Math.max(...sums.map((x)=>x.peor)),perdido:med('perdido'),fotograma:med('mitad'),directo:sums.every((x)=>x.directo),mismo:sums.every((x)=>x.mismo)}));await fetch('/_fin',{method:'POST',body:'x'})})})()</script>`;
let done; const fin = new Promise((r) => (done = r));
http.createServer((q, r) => {
  const body = (f) => { const b = []; q.on("data", (d) => b.push(d)); q.on("end", () => f(Buffer.concat(b))); };
  if (q.url === "/_i") return body((b) => (log(b.toString()), r.end("ok")));
  if (q.url === "/_fin") return body(() => (r.end("ok"), done(true)));
  if (q.url.startsWith("/_p?")) return body((b) => (fs.writeFileSync(`${O}/${tag}-${q.url.slice(4).replace(/[^a-z0-9-]/g, "")}.rgb`, b), r.end("ok")));
  http.get({ port: 3100, path: q.url, headers: { ...q.headers, host: "localhost:3100", "accept-encoding": "identity" } }, (u) => { const h = { ...u.headers }; if (!/text\/html/.test(h["content-type"] || "")) { r.writeHead(u.statusCode, h); return u.pipe(r); } let b = ""; u.setEncoding("utf8"); u.on("data", (d) => (b += d)); u.on("end", () => { delete h["content-length"]; h["cache-control"] = "no-store"; r.writeHead(u.statusCode, h); r.end(b.replace("<head>", () => "<head>" + PILOT)); }); }).on("error", (e) => { if (!r.headersSent) r.writeHead(502); r.end(e.message); });
}).listen(+(process.env.PUERTO || 3200));
const url = `http://localhost:${process.env.PUERTO || 3200}/es/v2${tier}`;
if (tag === "safari") spawn("open", ["-F", "-a", "Safari", url], { stdio: "ignore", detached: true }).unref();
else if (tag === "chrome") spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [`--user-data-dir=${sh("mktemp -d").trim()}`, "--no-first-run", "--no-default-browser-check", "--window-size=1280,860", url], { stdio: "ignore", detached: true }).unref();
else if (tag === "iphone") { sh(`xcrun simctl boot ${UD}; xcrun simctl bootstatus ${UD} -b`, 400000); await wait(50); spawn("xcrun", ["simctl", "openurl", UD, url], { stdio: "ignore", detached: true }).unref(); setTimeout(() => sh(`xcrun simctl io ${UD} screenshot ${O}/iphone-pantalla.png`), 60000); }
else console.log("abre", url);
log((await Promise.race([fin, wait(+(process.env.MAX || 420)).then(() => false)])) ? "FIN" : "SE ACABÓ EL TIEMPO"); process.exit(0);
