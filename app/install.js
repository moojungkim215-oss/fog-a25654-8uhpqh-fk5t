// 홈페이지의 "휴대폰에 앱으로 깔아 두세요" 칸. 휴대폰 종류에 맞는 설치 순서를 보여 줍니다.
(function(){
if (window.__FOGAPP) return;
var ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1), and=/Android/i.test(ua), phone=ios||and;
var kakao=/KAKAOTALK/i.test(ua), other=ios&&(kakao||/CriOS|FxiOS|EdgiOS|GSA|NAVER|Instagram|FBAN|FBAV|Line\//i.test(ua));
var v=+((ua.match(/Version\/(\d+)/)||[])[1]||0), URL0='https://firstonegroup.org/?install=1#install', prompt=null, box=null, last='', open=/[?&]install=1/.test(location.search)&&phone;
var SH='<svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>', LN='<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';
function bar(l,r){return '<div class="sb"><u class="'+(l?'on':'')+'">'+LN+'</u><em>firstonegroup.org</em>'+(r?'<u class="on dots">···</u>':'')+'</div>'}
function steps(en){
 if(other) return en?['Open this page in <b>Safari</b> (blue compass icon). Tap the button below.','The steps for Safari will show there.']:['이 화면을 <b>사파리</b>(파란 나침반)로 여세요. 아래 단추를 누르시면 됩니다.','사파리로 열리면 거기에 설치 순서가 나옵니다.'];
 if(ios){
  var one=v>=27?(en?'Tap the <b>three lines</b> at the left of the address, at the bottom of the screen.':'맨 아래 주소 <b>왼쪽의 줄 세 개</b>를 누르세요.')+bar(1,0):v===26?(en?'Tap the <b>three dots</b> or the <b>three lines</b> next to the address.':'주소 옆의 <b>점 세 개</b> 또는 <b>줄 세 개</b>를 누르세요.')+bar(1,1):'';
  var r=[]; if(one) r.push(one);
  r.push(en?'Tap <b>Share</b> '+SH+'.':'<b>공유</b> '+SH+' 를 누르세요.');
  r.push(en?'Scroll down (or tap <b>View More</b>) and tap <b>Add to Home Screen</b>.':'목록을 위로 올리거나 <b>더 보기</b>를 누른 뒤, <b>홈 화면에 추가</b>를 누르세요.<small>영어 휴대폰: Add to Home Screen</small>');
  r.push(en?'Tap <b>Add</b> at the top right. Done.':'오른쪽 위 <b>추가</b>를 누르면 끝입니다.<small>영어 휴대폰: Add</small>');
  return r;
 }
 return en?['Tap the browser <b>menu</b> (three dots or three lines).','Tap <b>Install app</b> or <b>Add to Home screen</b>.','Tap <b>Install</b> or <b>Add</b>. Done.']:['화면 구석의 <b>점 세 개</b> 또는 <b>줄 세 개</b>를 누르세요.','<b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 누르세요.','<b>설치</b> 또는 <b>추가</b>를 누르면 끝입니다.'];
}
function draw(force){
 var el=document.querySelector('#dc-root #install'); if(!el) return; // 홈페이지가 다 그려진 뒤에만 채웁니다 (먼저 채우면 화면 오류)
 var on=[].slice.call(document.querySelectorAll('#sitenav button')).filter(function(b){return b.textContent.trim()==='English'})[0];
 var en=!!on&&/rgb\(255, 255, 255\)/.test(getComputedStyle(on).color);
 if(!force&&box===el&&last===String(en)&&el.firstChild) return; box=el; last=String(en);
 var r=phone&&innerWidth>screen.width*1.3?innerWidth/screen.width:1, z=open?r:Math.max(1,r*.82);
 var h='<div><div class="ins'+(open?' open':'')+'" style="zoom:'+z+'"><div class="row"><img class="ic" src="app/icon-192.png" alt=""><div class="tx"><h2>'+(en?'Get the center app':'센터 앱 설치')+'</h2><p>'+(phone?(en?'Free, no sign-up':'무료이고 회원가입도 없습니다'):(en?'Point your phone camera at the code.':'휴대폰 카메라로 비춰 보세요.'))+'</p></div>'+(phone?'':'<img class="q" src="app/qr-install.png" alt="QR">');
 if(phone&&!open) h+='<button class="sm" type="button" data-a="1">'+(prompt?(en?'Install':'설치'):(en?'How to':'방법 보기'))+'</button>';
 h+='</div>';
 if(phone&&open){ h+='<ol>'+steps(en).map(function(x){return '<li><div>'+x+'</div></li>'}).join('')+'</ol>';
  if(other||kakao) h+='<a class="go" href="'+(kakao?'kakaotalk://web/openExternal?url='+encodeURIComponent(URL0):URL0.replace('https:','x-safari-https:'))+'">'+(ios?(en?'Open in Safari':'사파리로 열기'):(en?'Open in browser':'인터넷 창으로 열기'))+'</a>';
  if(prompt) h+='<button class="go" type="button" data-a="1">'+(en?'Install the app':'앱 설치하기')+'</button>';
 }
 el.innerHTML=h+'</div></div>';
 var b=el.querySelector('[data-a]'); if(b) b.onclick=function(){ if(!prompt){open=true;draw(true);return} var p=prompt;prompt=null;p.prompt();p.userChoice.then(function(){draw(true)})};
}
var c=document.createElement('style');
c.textContent='#install{background:#fffaf2;padding:0 16px 48px;scroll-margin-top:'+(/[?&]install=1/.test(location.search)&&phone?12:124)+'px}.ins{max-width:460px;margin:0 auto;box-sizing:border-box;background:#fff;color:#1d1d1f;border:2px solid #d3e2f7;border-radius:22px;padding:12px 14px;word-break:keep-all;line-height:1.4;box-shadow:0 8px 22px rgba(37,99,201,.08)}.ins .row{display:flex;align-items:center;gap:12px}.ins .tx{flex:1;min-width:0}.ins .ic{flex:none;width:52px;height:52px;border-radius:13px;border:1px solid #e3ebf6;box-sizing:border-box}.ins h2{margin:0;font-size:19px;font-weight:900;color:#0d2b5e;letter-spacing:-.02em}.ins p{margin:1px 0 0;font-size:15px;color:#4a4f5a}.ins .q{flex:none;width:92px;height:92px}.ins .sm{flex:none;border:0;cursor:pointer;background:#2563c9;color:#fff;font:inherit;font-size:16px;font-weight:700;border-radius:999px;min-height:44px;padding:0 16px}.ins ol{margin:12px 0 2px;padding:0;list-style:none;counter-reset:n}.ins li{counter-increment:n;display:grid;grid-template-columns:32px 1fr;gap:10px;padding:11px 0;border-top:1px solid #e3ebf6;font-size:18px}.ins li::before{content:counter(n);width:30px;height:30px;border-radius:50%;background:#2563c9;color:#fff;font-size:16px;font-weight:900;display:grid;place-items:center}.ins li b{font-weight:900;color:#2563c9}.ins li>div{min-width:0}.ins small{display:block;font-size:15px;color:#4a4f5a}.ins svg{width:26px;height:26px;vertical-align:-7px;fill:none;stroke:#2563c9;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.sb{display:flex;align-items:center;gap:8px;margin-top:9px;background:#e6eaf1;border-radius:999px;padding:5px 7px;color:#333}.sb em{font-style:normal;flex:1;min-width:0;overflow:hidden;font-size:15px;text-align:center}.sb u{text-decoration:none;flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center}.sb u.on{background:#fff;box-shadow:0 0 0 3px #e04a3a}.sb .dots{font-weight:900;font-size:20px;color:#2563c9}.ins .go{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:54px;margin-top:8px;border:0;border-radius:999px;background:#2563c9;color:#fff;font:inherit;font-size:19px;font-weight:700;cursor:pointer}';
document.head.appendChild(c);
// 메뉴의 "앱 설치"를 누르면 설치 순서를 미리 펼쳐 둡니다.
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href="#install"]');if(a&&phone&&!prompt&&!open){open=true;draw(true)}},true);
addEventListener('beforeinstallprompt',function(e){if(!phone)return;e.preventDefault();prompt=e;draw(true)});
// 홈페이지 화면이 그려지는 순간 바로 칸을 채웁니다. (느린 휴대폰에서도 늦지 않게)
new MutationObserver(function(){var el=document.querySelector('#dc-root #install');if(el&&!el.firstChild)draw(true)}).observe(document.documentElement,{childList:true,subtree:true});
setInterval(function(){draw()},500); draw();
})();
