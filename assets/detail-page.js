(function(){
  'use strict';
  var C=window.BaziCore;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function pad2(n){ n=Number(n); return (n<10?'0':'')+n; }
  function chartFromInput(input){
    if(!input||!input.mode) return null;
    if(input.mode==='solar' && input.solar){ var s=input.solar; return C.buildFromSolar({y:s.y,m:s.m,d:s.d,h:s.h,min:s.min,gender:input.gender,name:input.name||'',city:input.city||'',lng:input.lng,lat:input.lat,tz:input.tz,useTrue:input.useTrue}); }
    if(input.mode==='lunar' && input.lunar){ var l=input.lunar; return C.buildFromLunar({y:l.y,m:l.m,d:l.d,h:l.h,min:l.min,isLeap:l.leap,gender:input.gender,name:input.name||'',city:input.city||'',lng:input.lng,lat:input.lat,tz:input.tz,useTrue:input.useTrue}); }
    if(input.mode==='pillars' && input.pillars){ return C.buildFromPillars({gzs:input.pillars.gzs,gender:input.gender,name:input.name||'',startAge:input.pillars.startAge,birthYear:input.pillars.birthYear}); }
    return null;
  }
  function loadLastInput(){
    try{ var s=localStorage.getItem('xuanji.last.v1'); if(s) return JSON.parse(s); }catch(e){}
    try{ var r=JSON.parse(localStorage.getItem('xuanji.recent.v1')||'[]'); if(r&&r.length) return r[0].input; }catch(e){}
    return null;
  }
  function heroHTML(chart){
    var P=chart.pillars, pillars='';
    P.forEach(function(p){ pillars+='<div class="rh-pillar'+(p.index===2?' is-day':'')+'"><i>'+['年','月','日','时'][p.index]+'</i><b>'+p.gan+'</b><b>'+p.zhi+'</b></div>'; });
    var h=[];
    h.push('<section class="paper reading-hero detail-hero">');
    h.push('<div class="reading-hero-main">');
    h.push('<div class="rh-topline"><span class="eyebrow small">玄机子平 · 白话命书</span><span class="rh-series">命书 · 详批</span></div>');
    h.push('<div class="rh-name-line"><h1>'+esc(chart.name||'无名氏')+'</h1><span class="sex-badge">'+(chart.isMale?'乾造':'坤造')+'</span></div>');
    h.push('<div class="rh-pillars" aria-label="四柱">'+pillars+'</div>');
    h.push('<div class="rh-lead-wrap"><span class="rh-lead-tag">详批</span><p class="rh-lead"><span class="lead-line">格局、用神、六亲、婚姻、事业、健康、大运、流年，一次讲透。</span><span class="lead-line">好话丑话都写在纸上；命是底牌，怎么打还在你手里。</span></p></div>');
    h.push('</div>');
    h.push('<div class="rh-bigseal" aria-hidden="true">详</div>');
    h.push('<div class="reading-hero-side"><div class="rh-sel">八字主盘 · 十步大运 · 逐年流年</div>');
    h.push('<div class="rh-actions"><a class="btn btn-outline" href="index.html">← 返回命书</a><button type="button" class="btn btn-outline" onclick="window.print()">打印详批</button></div></div>');
    h.push('</section>');
    return h.join('');
  }
  function render(){
    var root=$('detailRoot'); if(!root) return;
    var input=loadLastInput();
    if(!input){ root.innerHTML='<div class="paper block detail-empty"><div class="eyebrow small">玄机子平 · 命书详批</div><h1>还没有可以详批的八字盘</h1><p>先回「起盘」填一次生日，提交后再回来；这张详批会自动用你刚才的盘，不用重新输入。</p><p><a class="btn btn-primary" href="index.html">去起盘 →</a></p></div>'; return; }
    var chart=null;
    try{ chart=chartFromInput(input); }catch(e){ chart=null; }
    if(!chart){ root.innerHTML='<div class="paper block detail-empty"><h1>没能读取上次的八字盘</h1><p>请在「起盘」页重新提交一次出生资料，再回来查看详批。</p><p><a class="btn btn-primary" href="index.html">回起盘 →</a></p></div>'; return; }
    var d=window.BaziDetail.buildDetail(chart);
    document.title=(chart.name||'无名氏')+' · 命书详批 · 玄机子平';
    var nav='<div class="rn-title">详批目录</div>'+d.sections.map(function(s){ return '<a class="rn-link" href="#detail-'+s.id+'" data-target="detail-'+s.id+'"><span class="rn-no">'+s.no+'</span><span>'+esc(s.title)+'</span></a>'; }).join('');
    var book='<article class="reading-book detail-book">';
    d.sections.forEach(function(s){
      book+='<section class="reading-sec detail-sec" id="detail-'+s.id+'"><div class="sec-head"><span class="sec-no">'+s.no+'</span><h2>'+esc(s.title)+'</h2></div><div class="sec-body">'+(s.verdict?'<div class="sec-verdict"><span class="vmark">断</span><p>'+esc(s.verdict)+'</p></div>':'')+s.html+'</div></section>';
    });
    book+='<div class="detail-disclaimer">以上为传统命理推演，不构成医疗、法律、投资或婚恋决策建议。健康问题请就医，重大决定请自己拿主意。</div>';
    book+='<div class="book-end"><span></span><b>玄机子平 · 命书详批</b><span></span></div></article>';
    root.innerHTML=heroHTML(chart)+'<div class="reading-layout num-layout detail-layout"><aside class="reading-nav paper num-reading-nav" aria-label="详批目录">'+nav+'</aside><div class="reading-body">'+book+'</div></div>';
    setupNav();
  }
  function setupNav(){
    var links=document.querySelectorAll('.detail-layout .reading-nav .rn-link');
    for(var i=0;i<links.length;i++){
      links[i].addEventListener('click',function(e){ e.preventDefault(); var t=document.getElementById(this.getAttribute('data-target')); if(t) t.scrollIntoView({behavior:'smooth',block:'start'}); });
    }
    if(typeof IntersectionObserver==='undefined') return;
    var ob=new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ var id=en.target.id; for(var j=0;j<links.length;j++) links[j].classList.toggle('is-active',links[j].getAttribute('data-target')===id); } });
    },{rootMargin:'-12% 0px -80% 0px',threshold:0});
    var secs=document.querySelectorAll('.detail-book .reading-sec'); for(var k=0;k<secs.length;k++) ob.observe(secs[k]);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',render); else render();
})();
