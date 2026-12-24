/* v26：数字页只留断语。
   去掉顶部主性格/天赋/四数、顶部数字结果五卡、目录与正文的「数字结果」章，
   并把目录章节重新编号。v25 的断语全部沿用。 */
(function(){
  var prev = (window.NumerologyV25 && window.NumerologyV25.render) ||
             (window.NumerologyV20 && window.NumerologyV20.render);
  function esc(s){
    return String(s==null?'':s).replace(/[&<>"']/g,function(ch){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
    });
  }
  function p2(n){ return (n<10?'0':'')+n; }
  function heroHTML(c){
    var h=[];
    h.push('<section class="paper chart-hero detail-chart-hero num-chart-hero book-hero v26-hero">');
    h.push('  <div class="chart-id">');
    h.push('    <div class="eyebrow small">命理直断 · 总览</div>');
    h.push('    <h1 class="chart-name">'+c.y+'年'+c.m+'月'+c.d+'日</h1>');
    h.push('    <div class="chart-meta"><span class="meta-strong">公历 '+c.y+'-'+p2(c.m)+'-'+p2(c.d)+' '+p2(c.hh)+':'+p2(c.mi)+'</span><span>农历 '+esc(c.lunarText)+'</span></div>');
    h.push('  </div>');
    h.push('  <div class="chart-actions"><a class="btn btn-primary" href="index.html">回八字 →</a><button type="button" class="btn btn-outline" onclick="document.getElementById(\'numInput\').scrollIntoView({behavior:\'smooth\'});">改生日</button><button type="button" class="btn btn-outline" onclick="window.print()">打印命书</button></div>');
    h.push('</section>');
    return h.join('');
  }
  function removeNumberParts(){
    var sec=document.getElementById('num-result');
    if(sec && sec.parentNode) sec.parentNode.removeChild(sec);
    var link=document.querySelector('.num-reading-nav .rn-link[data-target="num-result"]');
    if(link && link.parentNode) link.parentNode.removeChild(link);
    var nav=document.querySelector('.num-reading-nav');
    if(nav){
      var first=nav.querySelector('.rn-link');
      if(first && !nav.querySelector('.rn-link.is-active')) first.classList.add('is-active');
    }
  }
  function render(c){
    if(prev) prev(c);
    var h=document.getElementById('numHero');
    if(h) h.innerHTML=heroHTML(c);
    removeNumberParts();
  }
  window.NumerologyV26={render:render};
  window.NumerologyV25={render:render};
  window.NumerologyV20={render:render};
})();
