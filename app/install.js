// 홈페이지의 "휴대폰에 앱으로 깔아 두세요" 칸. 휴대폰 종류에 맞는 설치 순서를 보여 줍니다.
(function(){
if (window.__FOGAPP) return;
var ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1), and=/Android/i.test(ua), phone=ios||and;
var kakao=/KAKAOTALK/i.test(ua), other=ios&&(kakao||/CriOS|FxiOS|EdgiOS|GSA|NAVER|Instagram|FBAN|FBAV|Line\//i.test(ua));
var v=+((ua.match(/Version\/(\d+)/)||[])[1]||0), URL0='https://firstonegroup.org/?install=1#install', prompt=null, box=null, last='';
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
 var el=document.getElementById('install'); if(!el) return;
 var on=[].slice.call(document.querySelectorAll('#sitenav button')).filter(function(b){return b.textContent.trim()==='English'})[0];
 var en=!!on&&/rgb\(255, 255, 255\)/.test(getComputedStyle(on).color);
 if(!force&&box===el&&last===String(en)&&el.firstChild) return; box=el; last=String(en);
 var z=phone&&innerWidth>screen.width*1.3?innerWidth/screen.width:1;
 var h='<div class="ins" style="zoom:'+z+'"><img class="ic" src="app/icon-192.png" alt=""><h2>'+(en?'Put our app on your phone':'휴대폰에 앱으로 깔아 두세요')+'</h2><p>'+(en?'Free, no sign-up. Tap once to visit the center.':'무료이고 회원가입도 없습니다. 한 번만 누르면 센터로 들어옵니다.')+'</p>';
 if(phone){
  if(prompt) h+='<button class="go" type="button" data-a="p">'+(en?'Install the app':'앱 설치하기')+'</button>';
  else { h+='<ol>'+steps(en).map(function(x){return '<li><div>'+x+'</div></li>'}).join('')+'</ol>';
   if(other||kakao) h+='<a class="go" href="'+(kakao?'kakaotalk://web/openExternal?url='+encodeURIComponent(URL0):URL0.replace('https:','x-safari-https:'))+'">'+(ios?(en?'Open in Safari':'사파리로 열기'):(en?'Open in browser':'인터넷 창으로 열기'))+'</a>'; }
 } else h+='<div class="qr"><img src="app/qr-install.png" alt="QR"><p>'+(en?'Point your phone camera here.<br>The install steps will open.':'휴대폰 카메라로 비춰 보세요.<br>설치 화면이 열립니다.')+'</p></div>';
 el.innerHTML=h+'</div>';
 var b=el.querySelector('[data-a]'); if(b) b.onclick=function(){var p=prompt;prompt=null;p.prompt();p.userChoice.then(function(){draw(true)})};
}
var c=document.createElement('style');
c.textContent='#install{background:#f3f8ff;padding:0 16px 56px;scroll-margin-top:'+(/[?&]install=1/.test(location.search)&&phone?12:124)+'px}.ins{max-width:560px;margin:0 auto;box-sizing:border-box;background:#0d2b5e;color:#fff;border-radius:26px;padding:22px 18px;text-align:center;word-break:keep-all;font-size:19px;line-height:1.45}.ins .ic{width:76px;height:76px;border-radius:18px;display:block;margin:0 auto 10px}.ins h2{margin:0;font-size:26px;font-weight:900;line-height:1.3;letter-spacing:-.02em}.ins p{margin:6px 0 0;color:#dbe7fb}.ins ol{margin:16px 0 0;padding:0;list-style:none;display:grid;gap:10px;counter-reset:n;text-align:left}.ins li{counter-increment:n;display:grid;grid-template-columns:40px 1fr;gap:12px;background:#fff;color:#1d1d1f;border-radius:16px;padding:14px;font-size:20px}.ins li::before{content:counter(n);width:40px;height:40px;border-radius:50%;background:#2563c9;color:#fff;font-weight:900;display:grid;place-items:center}.ins li b{font-weight:900;color:#2563c9}.ins small{display:block;font-size:16px;color:#4a4f5a}.ins svg{width:28px;height:28px;vertical-align:-7px;fill:none;stroke:#2563c9;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.sb{display:flex;align-items:center;gap:8px;margin-top:10px;background:#dfe3ea;border-radius:999px;padding:6px 8px;font-size:16px;color:#333}.ins li>div{min-width:0}.sb em{font-style:normal;flex:1;min-width:0;overflow:hidden;font-size:15px;text-align:center}.sb u{text-decoration:none;flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center}.sb u.on{background:#fff;box-shadow:0 0 0 4px #e04a3a}.sb .dots{font-weight:900;font-size:22px;color:#2563c9}.ins .go{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:66px;margin-top:16px;border:0;border-radius:18px;background:#fff;color:#0d2b5e;font:inherit;font-size:23px;font-weight:900;cursor:pointer}.ins .qr img{width:190px;border-radius:16px;display:block;margin:16px auto 8px}';
document.head.appendChild(c);
addEventListener('beforeinstallprompt',function(e){if(!phone)return;e.preventDefault();prompt=e;draw(true)});
setInterval(draw,500); draw();
})();
