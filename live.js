// 새 버전 확인과 "전부 새로고침" 신호, 접속자 수. /ver 는 DB를 안 읽는 가벼운 응답
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const FILES=['index.html','rogue.js','duoeng.js','duo.js','play.js','guide.js','tut.js','pull.js','shop.js','pulltab.js','rogue.css','play.css','guide.css','tut.css','pull.css','shop.css'];
const BUILD=(()=>{const h=crypto.createHash('sha256');for(const f of FILES)try{h.update(fs.readFileSync(path.join(__dirname,f)))}catch{}return h.digest('hex').slice(0,12)})();
let sig=null;const on=new Map(); // sig: 마지막 새로고침 신호 (서버가 다시 켜져도 남게 DB에 저장), on: 탭마다 마지막으로 물어본 때
exports.init=async q=>{await q('CREATE TABLE IF NOT EXISTS meta(k text PRIMARY KEY,v text NOT NULL)');sig=(await q("SELECT v FROM meta WHERE k='reload'"))[0]?.v||'0'};
exports.force=async q=>{const v=String(Date.now());await q("INSERT INTO meta(k,v) VALUES('reload',$1) ON CONFLICT (k) DO UPDATE SET v=EXCLUDED.v",[v]);sig=v};
exports.ver=query=>{const m=/(?:^|&)t=([a-z0-9]{6,16})&g=([01])(?:&|$)/.exec(query||'');if(m){on.delete(m[1]);on.set(m[1],{at:Date.now(),g:m[2]=='1'});if(on.size>3000)on.delete(on.keys().next().value)}return JSON.stringify({b:BUILD,f:sig})};
exports.count=()=>{const t=Date.now()-75000;let n=0,g=0;for(const[k,x]of on)if(x.at<t)on.delete(k);else{n++;if(x.g)g++}return{n,g}};
