// 웹 앱: 홈 화면에 설치할 때 쓰는 이름표(manifest)·아이콘, 그리고 받은 그림을 폰에 저장해 두는 sw.js
const fs=require('fs'),path=require('path'),crypto=require('crypto'),UI=path.join(__dirname,'ui');
const MF=JSON.stringify({id:'/',name:'증강 체스',short_name:'증강 체스',description:'증강을 골라 싸우는 체스',lang:'ko',start_url:'/?app=1',scope:'/',display:'standalone',display_override:['fullscreen','standalone'],orientation:'portrait',background_color:'#2a1650',theme_color:'#2a1650',categories:['games'],
 icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'/icon-m192.png',sizes:'192x192',type:'image/png',purpose:'maskable'},{src:'/icon-m512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]});
/* 그림 파일마다 짧은 번호. 그림이 바뀌면 번호가 달라져서, 폰은 바뀐 그림만 다시 받음 */
let SW=null;const list=()=>{const o={};for(const f of fs.readdirSync(UI))if(/^[a-z0-9_]{1,12}\.webp$/.test(f))o['/ui/'+f]=crypto.createHash('sha1').update(fs.readFileSync(path.join(UI,f))).digest('hex').slice(0,8);return o};
let TAGS=null;const tags=()=>TAGS=TAGS||list();exports.tag=u=>{try{return tags()[u]||''}catch{return''}};
const sw=()=>SW=SW||`const V=${JSON.stringify(tags())},N='chess-ui';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();const c=await caches.open(N);for(const q of await c.keys()){const u=new URL(q.url);if(V[u.pathname]!==u.searchParams.get('h'))await c.delete(q)}})().catch(()=>{})));
const pic=async(p,req)=>{const k=p+'?h='+V[p];let c=null;try{c=await caches.open(N);const h=await c.match(k);if(h)return h}catch{}const r=await fetch(p,/^\\/ui\\/b[0-9a-f]{10}\\./.test(p)?{}:{cache:'no-cache'});if(r.ok&&c)c.put(k,r.clone()).catch(()=>{});return r};
const page=async req=>{try{return await fetch(req)}catch(e){return new Response('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#2a1650;color:#fff;font:18px sans-serif"><p>인터넷에 연결되지 않았어요</p><button style="padding:14px 24px;border:0;border-radius:12px;font:700 17px sans-serif;background:#ffd98a" onclick="location.reload()">다시 시도</button>',{status:503,headers:{'content-type':'text/html; charset=utf-8'}})}};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET')return;const u=new URL(q.url);if(u.origin!=location.origin)return;if(V[u.pathname]&&!u.search)return e.respondWith(pic(u.pathname,q));if(q.mode=='navigate'&&(u.pathname=='/'||u.pathname=='/index.html'))e.respondWith(page(q))});
`;
exports.serve=(q,s)=>{const u=q.url.split('?')[0],m=/^\/(icon-(?:192|512|180|m192|m512)\.png)$/.exec(u);
  if(u=='/manifest.webmanifest'){s.writeHead(200,{'content-type':'application/manifest+json; charset=utf-8','cache-control':'no-cache'});s.end(MF);return true}
  if(u=='/sw.js'){let t;try{t=sw()}catch(e){console.error(e.message);s.writeHead(404);s.end();return true}s.writeHead(200,{'content-type':'text/javascript; charset=utf-8','cache-control':'no-cache'});s.end(t);return true}
  if(m||u=='/favicon.ico'){fs.readFile(path.join(UI,m?m[1]:'icon-192.png'),(e,b)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':'image/png','cache-control':'public, max-age=604800','content-length':b.length});s.end(b)});return true}
  return false};
