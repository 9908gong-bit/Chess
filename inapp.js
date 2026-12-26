// 카톡·인스타처럼 앱 안에서 링크를 연 경우, 게임 대신 "기본 브라우저로 넘기는 작은 화면"을 보냄. ?here=1 이면 그냥 게임을 보냄
const APPS=[['kakao',/KAKAOTALK/],['line',/\bLine\/\d/],['etc',/Instagram|FBAN|FBAV|FB_IAB|NAVER\(inapp|DaumApps|everytimeApp|BytedanceWebview|musical_ly|trill_|Twitter for|Snapchat/]];
/* 링크 미리보기를 만드는 로봇에게는 원래 화면을 줌 */
const which=ua=>/scrap|bot\b|crawler|facebookexternalhit/i.test(ua)?'':(APPS.find(([,r])=>r.test(ua))||[''])[0];
exports.which=which;
exports.page=(ua,host,query)=>{const app=which(String(ua||'').slice(0,600));if(!app||/(^|&)here=1(&|$)/.test(query||''))return null;
  if(!/^[a-z0-9.\-]+(:\d+)?$/i.test(host||''))return null;
  const aos=/Android/i.test(ua),loc=/^(localhost|127\.)/.test(host),sch=loc?'http':'https',url=sch+'://'+host+'/',tried=/openExternalBrowser=1/.test(query||'');
  const go=app=='kakao'?'kakaotalk://web/openExternal?url='+encodeURIComponent(url):app=='line'?url+'?openExternalBrowser=1':aos?'intent://'+host+'/#Intent;scheme='+sch+';action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end':'';
  const auto=go&&!tried;
  return`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>증강 체스</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:#070b20 url(ui/lobby.webp) center/cover;color:#f3ecd8;font-family:system-ui,sans-serif;text-align:center;word-break:keep-all}
main{width:min(100%,360px);padding:26px 20px 20px;border-radius:20px;background:#0c1230f0;box-shadow:0 0 0 2px #c9a24a,0 12px 40px #000c}h1{margin:0 0 10px;font-size:25px;color:#ffe39a}p{margin:0 0 16px;font-size:16px;line-height:1.6}small{display:block;margin-top:14px;font-size:13px;line-height:1.5;color:#b9c2e6}
a{display:block;margin:10px 0 0;padding:15px 10px;border-radius:14px;font-size:18px;font-weight:700;text-decoration:none}.go{background:#f2b33d;color:#1b1320}.here{background:#ffffff14;color:#dfe5ff;font-size:15px;font-weight:400}</style></head><body><main><h1>증강 체스</h1>
${go?`<p>${auto?'브라우저로 여는 중이에요.<br>안 넘어가면 아래 버튼을 눌러 주세요.':'아래 버튼을 눌러 브라우저로 열어 주세요.'}</p><a class="go" href="${go.replace(/&/g,'&amp;')}">브라우저로 열기</a>`:'<p>브라우저로 열면 더 크고 편하게 할 수 있어요.<br>화면의 <b>⋯</b> 메뉴에서 <b>브라우저로 열기</b>를 눌러 주세요.</p>'}
<a class="here" href="/?here=1">그냥 여기서 하기</a>
<small>여기서 로그인한 적이 있으면, 브라우저에서 한 번만 다시 로그인하면 돼요. 계정은 그대로예요.</small></main>${auto?`<script>setTimeout(function(){location.href=${JSON.stringify(go)}},60)</script>`:''}</body></html>`};
