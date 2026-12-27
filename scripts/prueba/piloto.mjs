// Servidor intermedio: sirve la web de :3100 y le añade un piloto que recorre las paradas, mide y pide una foto de la pantalla real.
import http from "node:http";
import { execSync } from "node:child_process";
import fs from "node:fs";

const O = process.env.OUT;
const [tag, shot] = process.argv.slice(2);
const log = (x) => {
  fs.appendFileSync(`${O}/${tag}.txt`, x + "\n");
  console.log(tag, x);
};

const PILOTO = `<script>try{sessionStorage.setItem('pref:motion','full')}catch(e){}
addEventListener('error',(e)=>fetch('/_i',{method:'POST',body:'ERROR '+e.message}));
addEventListener('load',async()=>{
const w=(m)=>new Promise((r)=>setTimeout(r,m));const say=(t)=>fetch('/_i',{method:'POST',body:t});const foto=(n)=>fetch('/_f?'+n);
const fps=(ms)=>new Promise((r)=>{const a=[];let l=performance.now();const t=l;const f=(n)=>{a.push(n-l);l=n;n-t<ms?requestAnimationFrame(f):r(a.slice(1).sort((x,y)=>x-y))};requestAnimationFrame(f)});
const q=(a,k)=>+(a[Math.min(a.length-1,Math.floor(a.length*k))]||0).toFixed(1);
const t0=performance.now();const st=document.querySelector('.stage');while(!st.hasAttribute('data-live')&&performance.now()-t0<30000)await w(100);
const c=document.createElement('canvas').getContext('webgl2');
await say(JSON.stringify({ua:navigator.userAgent,directo:st.hasAttribute('data-live'),tarda:Math.round(performance.now()-t0),nivel:st.dataset.tier,float:!!(c&&c.getExtension('EXT_color_buffer_float')),half:!!(c&&c.getExtension('EXT_color_buffer_half_float')),ventana:innerWidth+'x'+innerHeight+'@'+devicePixelRatio}));
const list=[...document.querySelectorAll('[data-stop]')];const N=['portada','detecto','automatizo','mido','prophero','lalala','induforum','classy','motionforge','quant','oleacarb','contacto'];
for(let i=0;i<list.length;i++){const y0=scrollY,y1=i?Math.max(0,list[i].getBoundingClientRect().top+scrollY):0,t=performance.now();
const go=(async()=>{while(performance.now()-t<900){const k=Math.min(1,(performance.now()-t)/900);scrollTo(0,y0+(y1-y0)*k);await new Promise(requestAnimationFrame)}scrollTo(0,y1)})();
const v=await fps(1800);await go;const s=await fps(1500);await say(N[i]+' viaje '+q(v,.5)+'/'+q(v,.95)+' quieto '+q(s,.5)+'/'+q(s,.95)+' ms');
if(![1,5,6].includes(i)){await w(2600);await foto(N[i])}}
scrollTo(0,document.documentElement.scrollHeight);await w(1800);await foto('final');
await say('sigue '+st.hasAttribute('data-live')+' calidad '+(st.dataset.quality||'completa')+' lienzo '+(document.querySelector('.stage canvas')||{}).width);await fetch('/_fin')})</script>`;

http
  .createServer((q, r) => {
    if (q.url === "/_i") {
      let b = "";
      q.on("data", (d) => (b += d));
      q.on("end", () => (log(b), r.end("ok")));
      return;
    }
    if (q.url.startsWith("/_f?")) {
      const name = q.url.slice(4).replace(/[^a-z]/g, "");
      try {
        execSync(shot.replace("%", `${O}/${tag}-${name}.png`));
      } catch (e) {
        log("foto " + e.message.slice(0, 200));
      }
      return r.end("ok");
    }
    if (q.url === "/_fin") {
      r.end("ok");
      log("FIN");
      setTimeout(() => process.exit(0), 300);
      return;
    }
    http
      .get({ port: 3100, path: q.url, headers: { ...q.headers, host: "localhost:3100", "accept-encoding": "identity" } }, (u) => {
        const h = { ...u.headers };
        if (!/text\/html/.test(h["content-type"] || "")) {
          r.writeHead(u.statusCode, h);
          return u.pipe(r);
        }
        let b = "";
        u.setEncoding("utf8");
        u.on("data", (d) => (b += d));
        u.on("end", () => {
          delete h["content-length"];
          r.writeHead(u.statusCode, h);
          r.end(b.replace("<head>", "<head>" + PILOTO));
        });
      })
      .on("error", (e) => (r.writeHead(502), r.end(e.message)));
  })
  .listen(3200, () => log("abierto"));
setTimeout(() => (log("SE ACABÓ EL TIEMPO"), process.exit(1)), 260000);
