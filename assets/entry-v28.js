/* entry-v28 — 玄机子平 · 观象开卷（v28 性能版：动画不变形，只走合成层）
   每次会话第一次进入网站时的一张墨金卷首；?entry=1 强制重播，?entry=0 跳过。 */
(function(){
  'use strict';
  var KEY='xuanji.entry.v27';
  var docEl=document.documentElement;
  var q=location.search||'';
  var force=q.indexOf('entry=1')>=0;
  var skipParam=q.indexOf('entry=0')>=0;
  var seen=false;
  try{ seen=sessionStorage.getItem(KEY)==='1'; }catch(e){}
  if(skipParam || (!force && seen)){ docEl.classList.remove('v27-gate-lock'); return; }
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    try{ sessionStorage.setItem(KEY,'1'); }catch(e){}
    docEl.classList.remove('v27-gate-lock');
    return;
  }

  var TRIS=[['乾','☰'],['兑','☱'],['离','☲'],['震','☳'],['巽','☴'],['坎','☵'],['艮','☶'],['坤','☷']];
  var started=false;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function wheelSVG(){
    var a=[];
    a.push('<svg class="v27-gate-wheel-svg" viewBox="0 0 640 640" aria-hidden="true">');
    a.push('<circle class="v27-w-ring r1" cx="320" cy="320" r="303"/>');
    a.push('<circle class="v27-w-ring r2" cx="320" cy="320" r="286"/>');
    a.push('<circle class="v27-w-ticks" cx="320" cy="320" r="270"/>');
    a.push('<g class="v27-w-spin">');
    for(var i=0;i<8;i++){
      a.push('<line class="v27-w-spoke" x1="320" y1="183" x2="320" y2="206" transform="rotate('+(i*45)+' 320 320)"/>');
    }
    a.push('<circle class="v27-w-seg" cx="320" cy="320" r="242"/>');
    a.push('</g>');
    a.push('<circle class="v27-w-ring r3" cx="320" cy="320" r="148"/>');
    a.push('<circle class="v27-w-taiji-ring" cx="320" cy="320" r="126"/>');
    a.push('<path class="v27-w-taiji-fill" d="M320 194a126 126 0 0 1 0 252a63 63 0 0 1 0-126a63 63 0 0 0 0-126Z"/>');
    a.push('<circle class="v27-w-taiji-dark" cx="320" cy="257" r="15"/>');
    a.push('<circle class="v27-w-taiji-light" cx="320" cy="383" r="15"/>');
    a.push('</svg>');
    return a.join('');
  }
  function gateHTML(){
    var a=[];
    a.push('<div class="v27-gate-noise" aria-hidden="true"></div>');
    a.push('<div class="v27-gate-flare" aria-hidden="true"></div>');
    a.push('<span class="v27-gate-yi" aria-hidden="true">易</span>');
    a.push('<span class="v27-gate-vert vl" aria-hidden="true">仰以观于天文</span>');
    a.push('<span class="v27-gate-vert vr" aria-hidden="true">俯以察于地理</span>');
    a.push('<i class="v27-gate-corner tl" aria-hidden="true"></i><i class="v27-gate-corner tr" aria-hidden="true"></i>');
    a.push('<i class="v27-gate-corner bl" aria-hidden="true"></i><i class="v27-gate-corner br" aria-hidden="true"></i>');
    a.push('<button type="button" class="v27-gate-skip" data-v27-skip>跳过 · 入卷 <span>→</span></button>');
    a.push('<div class="v27-gate-scene" aria-hidden="true">');
    a.push('  <div class="v27-gate-kicker"><span>玄机子平</span><i></i><span>观象 · 开卷</span></div>');
    a.push('  <div class="v27-gate-wheel">');
    a.push(wheelSVG());
    for(var i=0;i<TRIS.length;i++){
      a.push('<span class="v27-gate-radial" style="--ang:'+(i*45)+'deg"><span class="v27-gate-upright"><span class="v27-gate-tri" style="--td:'+(0.52+i*0.09).toFixed(2)+'s"><b>'+TRIS[i][1]+'</b><i>'+TRIS[i][0]+'</i></span></span></span>');
    }
    a.push('  </div>');
    a.push('  <h1 class="v27-gate-title">');
    var chars=['玄','机','子','平'];
    for(var k=0;k<chars.length;k++) a.push('<span style="--ld:'+(1.02+k*0.09).toFixed(2)+'s">'+chars[k]+'</span>');
    a.push('  </h1>');
    a.push('  <p class="v27-gate-sub">一纸生辰 · 排尽一生</p>');
    a.push('  <p class="v27-gate-verse">易有太极，是生两仪，两仪生四象，四象生八卦。</p>');
    a.push('  <span class="v27-gate-seal">观</span>');
    a.push('</div>');
    a.push('<div class="v27-gate-foot" aria-hidden="true"><span>岁次丙午</span><i></i><span>冬月 · 观象</span></div>');
    return a.join('');
  }

  function play(){
    if(started) return; started=true;
    try{ sessionStorage.setItem(KEY,'1'); }catch(e){}
    var gate=document.createElement('div');
    gate.className='v27-gate';
    gate.id='v27Gate';
    gate.setAttribute('role','dialog');
    gate.setAttribute('aria-modal','true');
    gate.setAttribute('aria-label','玄机子平 · 观象开卷');
    gate.innerHTML=gateHTML();
    document.body.appendChild(gate);
    docEl.classList.add('v27-gate-lock');
    var inertTargets=[];
    ['site-header','site-main','site-footer'].forEach(function(cls){
      var el=document.querySelector('.'+cls);
      if(el){ el.setAttribute('inert',''); inertTargets.push(el); }
    });
    var done=false;
    var timer=null;
    function finish(){
      if(done) return; done=true;
      if(timer) clearTimeout(timer);
      gate.classList.add('is-out');
      document.body.classList.add('v27-revealed');
      setTimeout(function(){
        if(gate.parentNode) gate.parentNode.removeChild(gate);
        docEl.classList.remove('v27-gate-lock');
        inertTargets.forEach(function(el){ el.removeAttribute('inert'); });
      }, 700);
    }
    var skipBtn=gate.querySelector('[data-v27-skip]');
    if(skipBtn){
      skipBtn.addEventListener('click',function(e){ e.preventDefault(); finish(); });
      try{ skipBtn.focus({preventScroll:true}); }catch(e){}
    }
    document.addEventListener('keydown',function onKey(e){
      if(done){ document.removeEventListener('keydown',onKey); return; }
      if(e.key==='Escape' || e.key==='Esc'){ e.preventDefault(); finish(); }
    });
    timer=setTimeout(finish,4000);
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',play,{once:true});
  else play();
})();
