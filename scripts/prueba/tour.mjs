// Servidor intermedio: sirve la web de :3100 con un piloto dentro que recorre las paradas en un navegador de verdad, sin control remoto.
// En cada parada guarda lo que hay en el lienzo 3D (leído por la propia página), mide los fotogramas y hace una foto de la pantalla.
import http from "node:http"; import { execSync } from "node:child_process"; import fs from "node:fs";
const O = process.env.OUT; const [tag, shot, open, max = "840"] = process.argv.slice(2);
const STEPS = JSON.parse(process.env.PASOS);
const log = (x) => { fs.appendFileSync(`${O}/${tag}.txt`, x + "\n"); console.log(tag, x); };
let step = 0, hello = false;
const PILOT = () => `<script>try{sessionStorage.setItem('pref:motion','full')}catch(e){}
(function(){const say=(t)=>fetch('/_i',{method:'POST',body:t}).catch(()=>{});addEventListener('error',(e)=>say('ERROR '+e.message));addEventListener('unhandledrejection',(e)=>say('PROMESA '+(e.reason&&e.reason.message||e.reason)));
addEventListener('load',async()=>{const S=${JSON.stringify(STEPS[step])};const w=(m)=>new Promise((r)=>setTimeout(r,m));
const st=document.querySelector('.stage');const live=()=>st.hasAttribute('data-live');const t0=performance.now();while(!live()&&performance.now()-t0<45000)await w(100);
const g=document.createElement('canvas').getContext('webgl2');const d=g&&g.getExtension('WEBGL_debug_renderer_info');
await say(JSON.stringify({paso:S.url,ua:navigator.userAgent,directo:live(),tarda:Math.round(performance.now()-t0),nivel:st.dataset.tier,gpu:g&&g.getParameter(d?d.UNMASKED_RENDERER_WEBGL:g.RENDERER),float:!!(g&&g.getExtension('EXT_color_buffer_float')),half:!!(g&&g.getExtension('EXT_color_buffer_half_float')),ventana:innerWidth+'x'+innerHeight+'@'+devicePixelRatio,oscuro:matchMedia('(prefers-color-scheme: dark)').matches}));
const fps=(ms)=>new Promise((r)=>{const a=[];let l=performance.now();const t=l;const f=(n)=>{a.push(n-l);l=n;n-t<ms?requestAnimationFrame(f):r(a.slice(1).sort((x,y)=>x-y))};requestAnimationFrame(f)});const q=(a,k)=>+(a[Math.min(a.length-1,Math.floor(a.length*k))]||0).toFixed(1);
const dump=async(n)=>{if(!live()){const i=document.querySelector('.stage img[data-on]');return say(n+' FOTO '+(i?i.currentSrc.split('/').pop()+' cargada '+(i.complete&&i.naturalWidth>0):'ninguna'))}
const c=document.querySelector('.stage canvas');const g=c.getContext('webgl2');const F=3;const w2=Math.floor(c.width/F),h2=Math.floor(c.height/F);let best=null,top=-1;
for(let i=0;i<6;i++)await new Promise((r)=>requestAnimationFrame(()=>{const old=g.getParameter(g.READ_FRAMEBUFFER_BINDING),pb=g.getParameter(g.PIXEL_PACK_BUFFER_BINDING);g.bindFramebuffer(g.READ_FRAMEBUFFER,null);g.bindBuffer(g.PIXEL_PACK_BUFFER,null);const a=new Uint8Array(c.width*c.height*4);g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,a);g.bindFramebuffer(g.READ_FRAMEBUFFER,old);g.bindBuffer(g.PIXEL_PACK_BUFFER,pb);
let m=0,s=0,n=0;for(let j=0;j<a.length;j+=68){m=Math.max(m,a[j+1]);s+=a[j+1];n++}s/=n;if(s>top){top=s;best=[a,m,s.toFixed(1)]}r()}));
await say(n+' LIENZO '+c.width+'x'+c.height+' máx '+best[1]+' media '+best[2]+' error '+g.getError()+' perdido '+g.isContextLost());
const o=new Uint8Array(w2*h2*3);for(let y=0;y<h2;y++)for(let x=0;x<w2;x++)for(let q=0;q<3;q++){let v=0;for(let dy=0;dy<F;dy++)for(let dx=0;dx<F;dx++)v+=best[0][((c.height-1-y*F-dy)*c.width+x*F+dx)*4+q];o[(y*w2+x)*3+q]=v/(F*F)}
await fetch('/_p?'+S.n+'-'+n+'-'+w2+'x'+h2,{method:'POST',body:o})};
const list=[...document.querySelectorAll('[data-stop]')];const N=['portada','detecto','automatizo','mido','prophero','lalala','induforum','classy','motionforge','quant','oleacarb','contacto'];
for(const i of S.stops){const y0=scrollY,y1=i?Math.max(0,list[i].getBoundingClientRect().top+scrollY):0,t=performance.now();
const go=(async()=>{while(performance.now()-t<900){const k=Math.min(1,(performance.now()-t)/900);scrollTo(0,y0+(y1-y0)*k);await new Promise(requestAnimationFrame)}scrollTo(0,y1)})();
const v=await fps(1800);await go;const s=await fps(2600);await say(N[i]+' viaje '+q(v,.5)+'/'+q(v,.95)+' quieto '+q(s,.5)+'/'+q(s,.95)+' ms directo '+live()+' calidad '+(st.dataset.quality||'completa')+' '+document.visibilityState);await dump(N[i]);await fetch('/_f?'+S.n+'-'+N[i])}
if(S.pierde&&live()){const lose=()=>document.querySelector('.stage canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();lose();await w(300);await say('pierde la gráfica: directo '+live());const t=performance.now();while(!live()&&performance.now()-t<30000)await w(100);await say('la recupera: '+live()+' en '+Math.round(performance.now()-t)+' ms');if(live()){await w(2500);await dump('recuperado');lose();await w(5000);await say('segunda pérdida: directo '+live());await dump('segunda')}}
await say('fin del paso '+S.n+' directo '+live()+' calidad '+(st.dataset.quality||'completa'));const nx=await(await fetch('/_sig',{method:'POST',body:S.n})).text();if(nx)location.href=nx})})()</script>`;
const body = (q, f) => { const b = []; q.on("data", (d) => b.push(d)); q.on("end", () => f(Buffer.concat(b).toString())); };
http.createServer((q, r) => {
  if (q.url === "/_hola") { if (!hello) log("primer contacto a los " + Math.round(process.uptime()) + " s"); hello = true; r.writeHead(200, { "content-type": "text/html", "cache-control": "no-store" }); return r.end(`<!doctype html><meta name=viewport content="width=device-width"><p>hola</p><script>setTimeout(()=>location.href=${JSON.stringify(STEPS[step].url)},1500)</script>`); }
  if (q.url === "/_i") return body(q, (b) => (log(b), r.end("ok")));
  if (q.url.startsWith("/_p?")) { const b = []; q.on("data", (d) => b.push(d)); q.on("end", () => { fs.writeFileSync(`${O}/${tag}-${q.url.slice(4).replace(/[^a-z0-9-]/g, "")}.rgb`, Buffer.concat(b)); r.end("ok"); }); return; }
  if (q.url.startsWith("/_j?")) return body(q, (b) => { fs.writeFileSync(`${O}/${tag}-${q.url.slice(4).replace(/[^a-z0-9-]/g, "")}-lienzo.jpg`, Buffer.from(b.split(",")[1], "base64")); r.end("ok"); });
  if (q.url.startsWith("/_f?")) { try { execSync(shot.replace("%", `${O}/${tag}-${q.url.slice(4).replace(/[^a-z0-9-]/g, "")}.png`), { timeout: 25000, stdio: "pipe" }); } catch (e) { log("foto " + e.message.slice(0, 160)); } return r.end("ok"); }
  if (q.url === "/_sig") return body(q, () => { step++; if (step < STEPS.length) return r.end(STEPS[step].url); r.end(""); log("FIN"); setTimeout(() => process.exit(0), 300); });
  http.get({ port: 3100, path: q.url, headers: { ...q.headers, host: "localhost:3100", "accept-encoding": "identity" } }, (u) => { const h = { ...u.headers }; if (!/text\/html/.test(h["content-type"] || "")) { r.writeHead(u.statusCode, h); return u.pipe(r); } let b = ""; u.setEncoding("utf8"); u.on("data", (d) => (b += d)); u.on("end", () => { delete h["content-length"]; h["cache-control"] = "no-store"; r.writeHead(u.statusCode, h); r.end(b.replace("<head>", () => "<head>" + PILOT())); }); }).on("error", (e) => (r.writeHead(502), r.end(e.message)));
}).listen(3200, () => log("abierto"));
const knock = () => { if (hello) return; log("abre la página a los " + Math.round(process.uptime()) + " s"); try { execSync(open, { timeout: 40000, stdio: "pipe" }); } catch (e) { log("abrir " + e.message.slice(0, 200)); } setTimeout(knock, 45000); };
if (open) setTimeout(knock, 1500);
setTimeout(() => (log("SE ACABÓ EL TIEMPO en el paso " + step), process.exit(1)), +max * 1000);
