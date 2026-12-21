(function(){
  'use strict';

  var LIFE={
    1:{pos:'领导、创造、自信、独立',neg:'自我、最佳沉迷者',gist:'天生要强，能带头；肯听人把话说完，路会更宽。'},
    2:{pos:'沟通、温和、有耐性',neg:'犹豫不决、优柔寡断',gist:'会倾听、会配合，也容易委屈自己；安全感别全押在别人身上。'},
    3:{pos:'行动、威信、表达',neg:'坏脾气、不专情、任性',gist:'点子快、表达强；别三分钟热度，脾气上来先停一秒。'},
    4:{pos:'策划、知识、聪明、稳定',neg:'单刀直入、犹疑不定、死板',gist:'稳当、可靠，能把事落地；安全感要从自己心里长出来。'},
    5:{pos:'方向、幽默感、自由自在',neg:'固执、猜疑、冲动',gist:'爱自由、会来事；别把摊子铺太大，先收住一样。'},
    6:{pos:'忠诚、远见、财富',neg:'浪费、挑剔',gist:'会照顾人，也会解决问题；别热心过头，先顾好自己。'},
    7:{pos:'人缘、博学',neg:'不体贴、迟缓、冷淡',gist:'爱追问、爱研究，直觉准；先做好手上的事，别只想不问。'},
    8:{pos:'责任、丰足、权力、亲善',neg:'压力、消极、野心',gist:'扛得住大场面，也能挣钱；最怕为了赢，把自己撑坏。'},
    9:{pos:'机会、正直、智慧、爱冒险、洞察力',neg:'寂寞、无原则、贪心',gist:'心软、有人缘、肯帮忙；学会拒绝和收尾，别什么都接。'}
  };
  var LIFE_MORE={
    1:'你这种人，最怕的不是没人服，是没人敢劝。一个人能冲，一群人才能走远；学会分权、分钱、分功，你才不只是能人，而是能成事的人。',
    2:'你靠人和、靠细节吃饭，最会看人脸色。可你越怕冲突，越容易把不满攒成内伤；该说“不”的时候，别绕。',
    3:'你靠脑子和嘴吃饭，起势快，也容易把热闹当成果。定一件事做满，比开十个头值钱；脾气上来，先停一秒。',
    4:'你适合把混乱变成流程，是团队里最能落地的人。别把谨慎拖成犹豫，也别把全家的期待都背在身上。',
    5:'你学东西快，朋友多，直觉灵敏。最怕兴趣太广、承诺太多；收窄一条路，反而能走远。',
    6:'你像个“问题回收站”，别人一张口，你就想接。先问自己愿不愿意、值不值得；不然帮到最后，只剩抱怨。',
    7:'你最大的本钱是脑子，不是人脉。少纠结别人怎么想，多把一个问题钻透；拿得出手的东西，比合群更能让你站住。',
    8:'你有野心，也会算账，越难的事越能显出你。钱要挣，局要控；别把每场都当决战，也别为了面子硬撑。',
    9:'你共情强，是天然的连接者；但你的时间容易被所有人分走。先定自己的边界，再帮人，你的好才值钱。'
  };
  var INNER={
    1:'外刚内柔，渴望被理解；别一到没把握就先退。',
    2:'要稳定、要安全感，爱分析；想太多时，先做再说。',
    3:'对人对己要求高，想变强；先接受不完美。',
    4:'内心压力大，想往上走；别在安稳和野心之间来回撕。',
    5:'内心独立、想自己说了算；自由也要有边界。',
    6:'心里急、想表达；话到嘴边先过一遍，别图快。',
    7:'爱玩、爱自由，兴趣广；不喜欢被管，但别只顾自己。',
    8:'愿意信人、照顾别人；别把别人的人生背在自己身上。',
    9:'心肠热、想法多，什么都想要；学会取舍。'
  };

  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function pad2(n){ return (n<10?'0':'')+n; }
  function sumDigits(n){ return String(n).split('').reduce(function(a,b){return a+Number(b);},0); }
  function digitRoot(n){ n=Number(n); while(n>9) n=sumDigits(n); return n; }
  function stepChain(s){ var arr=[s], cur=s; while(cur>9){ var ns=sumDigits(cur); arr.push(ns); cur=ns; } return arr; }
  function stepTextChain(chain){
    var out=[];
    for(var i=1;i<chain.length;i++){ out.push(String(chain[i-1]).split('').join(' + ')+' = '+chain[i]); }
    return out;
  }

  function validSolar(y,m,d){
    if(y<1900||y>2100) return false;
    var dt=new Date(y,m-1,d);
    return dt.getFullYear()===y&&dt.getMonth()===m-1&&dt.getDate()===d;
  }
  function parseDate(str){
    var mm=/^(\d{4})-(\d{2})-(\d{2})$/.exec(str||'');
    if(!mm) return null;
    return {y:+mm[1],m:+mm[2],d:+mm[3]};
  }
  function readMode(){ var e=document.querySelector('input[name="calMode"]:checked'); return e?e.value:'solar'; }

  function resolveDate(){
    var p=parseDate($('lifeDate').value);
    if(!p) return {error:'请选择生日。'};
    if(readMode()==='lunar'){
      var leap=!!$('lifeLeap').checked;
      if(p.y<1900||p.y>2100) return {error:'农历年份请在 1900–2100 之间。'};
      if(p.m<1||p.m>12) return {error:'农历月份请选 1–12 月。'};
      try{
        var cnt=LunarMonth.fromYm(p.y, leap?-p.m:p.m).getDayCount();
        if(p.d<1||p.d>cnt) return {error:'农历 '+p.y+'年'+(leap?'闰':'')+p.m+'月只有 '+cnt+' 天，请改日。'};
        var lu=Lunar.fromYmdHms(p.y, leap?-p.m:p.m, p.d, 12, 0, 0);
        var so=lu.getSolar();
        var sy=so.getYear(), sm=so.getMonth(), sd=so.getDay();
        return {y:sy,m:sm,d:sd,fromLunar:true,lunarText:'农历 '+p.y+'年'+(leap?'闰':'')+p.m+'月'+p.d+'日',solarText:sy+'-'+pad2(sm)+'-'+pad2(sd)};
      }catch(e){ return {error:'这个农历日期不存在，请检查年份、月份和闰月。'}; }
    }
    if(!validSolar(p.y,p.m,p.d)) return {error:'请填 1900–2100 之间的合法公历日期。'};
    return {y:p.y,m:p.m,d:p.d,fromLunar:false,solarText:p.y+'-'+pad2(p.m)+'-'+pad2(p.d)};
  }

  function calcAll(y,m,d){
    var digits=String(y)+pad2(m)+pad2(d);
    var arr=digits.split('').map(Number);
    var first=arr.reduce(function(a,b){return a+b;},0);
    var chain=stepChain(first), root=chain[chain.length-1];
    var master=chain.filter(function(v){return v===11||v===22||v===33;});
    var firstDigits=first>9?String(first).split('').map(Number):null;
    var dayRoot=digitRoot(d), monthRoot=digitRoot(m), yearRoot=digitRoot(y);
    var westParts=[monthRoot,dayRoot,yearRoot];
    var westSum=westParts.reduce(function(a,b){return a+b;},0);
    var westChain=stepChain(westSum);
    var front=Math.floor(y/100), back=y%100;
    var frontDigits=String(front); var backDigits=pad2(back);
    var fr=digitRoot(front), br=digitRoot(back);
    var left=digitRoot(dayRoot+monthRoot), right=digitRoot(fr+br), top=digitRoot(left+right);
    return {y:y,m:m,d:d,digits:digits,arr:arr,first:first,chain:chain,root:root,firstDigits:firstDigits,master:master,
      dayRoot:dayRoot,monthRoot:monthRoot,yearRoot:yearRoot,westParts:westParts,westSum:westSum,westChain:westChain,westRoot:westChain[westChain.length-1],
      front:front,back:back,frontDigits:frontDigits,backDigits:backDigits,fr:fr,br:br,left:left,right:right,top:top};
  }

  function firstFormula(r){
    var s=r.arr.join(' + ')+' = '+r.first;
    if(r.chain.length>1) s+='　→　'+stepTextChain(r.chain).join('　→　');
    return s;
  }
  function rootAfterSum(sum){ var ch=stepChain(sum); return String(sum)+(ch.length>1?' → '+stepTextChain(ch).join(' → '):''); }
  function pairStep(a,b){ return a+' + '+b+' = '+rootAfterSum(a+b); }
  function digitFormula(d){
    var p=pad2(d);
    if(d<10) return String(d);
    var sum=(+p.charAt(0))+(+p.charAt(1));
    return p.charAt(0)+' + '+p.charAt(1)+' = '+rootAfterSum(sum);
  }
  function rootFormula(n){ return rootAfterSum(n); }
  function digitsFormula(n){
    var s=String(n);
    if(s.length<2) return String(n);
    return s.split('').join(' + ')+' = '+rootAfterSum(sumDigits(n));
  }
  function masterNote(r){
    if(!r.master.length) return '';
    return '<div class="num-master-note"><b>卓越数 '+r.master.join(' / ')+'</b>　途中出现 '+r.master.join('、')+'，可以不再往下加；本页主性格仍按常规归到 '+r.root+'。</div>';
  }

  function renderLife(){
    var out=$('lifeOut'), aos=$('algoOut'); var r=resolveDate();
    if(r.error){ out.innerHTML='<p class="num-err">'+esc(r.error)+'</p>'; aos.innerHTML=''; $('lifeVerdict').textContent='日期没填对，先别急着断。'; $('algoVerdict').textContent='先选对生日。'; return; }
    if(!$('lifeVerdict')) return;
    var c=calcAll(r.y,r.m,r.d), info=LIFE[c.root];
    var conv=r.fromLunar?'<div class="num-conv"><span>农历换阳历</span>'+esc(r.lunarText)+' → '+esc(r.solarText)+'</div>':'';
    var h='';
    h+=conv;
    h+='<div class="life-result">';
    h+='<div class="life-big"><span>主性格</span><strong>'+c.root+'</strong><em>常规算法</em></div>';
    h+='<div class="life-main">';
    h+='<div class="life-formula">'+esc(firstFormula(c))+'</div>';
    h+='<div class="life-tags"><span class="life-pos">长处 · '+esc(info.pos)+'</span><span class="life-neg">短处 · '+esc(info.neg)+'</span></div>';
    h+='<p class="life-more">'+esc(LIFE_MORE[c.root])+'</p>';
    h+='</div></div>';
    h+=masterNote(c);
    h+='<div class="num-judg"><span class="nj-k">占断</span><p>'+esc(info.gist)+'</p></div>';
    out.innerHTML=h;
    $('lifeVerdict').textContent='主性格 '+c.root+'：'+info.gist;

    var aos2='';
    var firstNote='';
    if(c.firstDigits){
      var fd=c.firstDigits.map(function(d){ return d?(d+'：'+(LIFE[d]?LIFE[d].pos:'—')):'0：空、重新开始'; }).join('；');
      firstNote='第一次相加得 '+c.first+'，拆成 '+c.firstDigits.join(' 与 ')+' 两条天赋通道：'+fd+'。';
    } else firstNote='第一次相加只有一位数，没有单独的天赋数。';
    var inner=INNER[c.dayRoot]||'';
    var outer=LIFE[c.monthRoot]?LIFE[c.monthRoot].gist:'';
    var westDetail='月 '+digitFormula(c.m)+'；日 '+digitFormula(c.d)+'；年 '+digitsFormula(c.y);
    var triDetail='日 '+digitFormula(c.d)+'；月 '+digitFormula(c.m);
    var baseFormula='日 '+c.dayRoot+' + 月 '+c.monthRoot+' = '+rootAfterSum(c.dayRoot+c.monthRoot)+'；年首 '+c.fr+' + 年末 '+c.br+' = '+rootAfterSum(c.fr+c.br)+'；'+c.left+' + '+c.right+' = '+rootAfterSum(c.left+c.right);
    function algoCard(kicker,val,formula,note,extra){
      return '<article class="num-algo'+(extra?' '+extra:'')+'"><div class="na-kicker">'+esc(kicker)+'</div><div class="na-val">'+esc(val)+'</div><div class="na-formula">'+formula+'</div>'+(note?'<p class="na-note">'+esc(note)+'</p>':'')+'</article>';
    }
    aos2+='<div class="num-algo-grid">';
    aos2+=algoCard('天赋数', c.firstDigits?c.firstDigits.join(' · '):'—', c.firstDigits?('第一次相加 '+c.first+' → '+c.firstDigits.join('、')):'第一次相加就是一位数', firstNote);
    aos2+=algoCard('内心码', String(c.dayRoot), '出生日 '+digitFormula(c.d), (INNER[c.dayRoot]||''));
    aos2+=algoCard('外心码', String(c.monthRoot), '出生月 '+digitFormula(c.m), outer);
    aos2+=algoCard('西式算法', String(c.westRoot), '月 '+c.westParts[0]+' + 日 '+c.westParts[1]+' + 年 '+c.westParts[2]+' = '+rootAfterSum(c.westSum), '与主性格'+(c.westRoot===c.root?'一致':'不一致（请核对生日）')+'。'+westDetail);
    aos2+='</div>';
    // triangle figure
    aos2+='<div class="num-tri-wrap">';
    aos2+='<div class="num-tri">';
    aos2+='<div class="tri-top">'+c.top+'</div>';
    aos2+='<div class="tri-row tri-two"><span>'+c.left+'</span><span>'+c.right+'</span></div>';
    aos2+='<div class="tri-row tri-four"><span>'+c.dayRoot+'</span><span>'+c.monthRoot+'</span><span>'+c.fr+'</span><span>'+c.br+'</span></div>';
    aos2+='<div class="tri-labels"><span>日</span><span>月</span><span>年前</span><span>年后</span></div>';
    aos2+='</div><div class="tri-text"><div class="na-kicker">三角形九宫法</div><div class="na-val">'+c.top+'</div><div class="na-formula">'+esc(baseFormula)+'</div><p class="na-note">底数依次是日 '+c.dayRoot+'、月 '+c.monthRoot+'、年前 '+c.fr+'、年后 '+c.br+'；两两上推得左 '+c.left+'、右 '+c.right+'，最上 '+c.top+'。'+(c.top===c.root?'与主性格一致。':'与主性格不同，按各自口径看。')+'</p></div></div>';
    // master number
    if(c.master.length){
      aos2+='<div class="num-master-note"><b>卓越数 '+c.master.join(' / ')+'</b>　相加途中出现 '+c.master.join('、')+'：可以保留，不再往下加；本页主性格（常规算法）仍归到 '+c.root+'。</div>';
    } else {
      aos2+='<div class="num-master-note is-empty">本次相加途中未见 11、22、33 的卓越数。</div>';
    }
    aos.innerHTML=aos2;
    $('algoVerdict').textContent='天赋数 '+(c.firstDigits?c.firstDigits.join('、'):'—')+' · 内心码 '+c.dayRoot+' · 外心码 '+c.monthRoot;
  }

  function buildLifeRef(){
    var h='';
    for(var i=1;i<=9;i++){ var d=LIFE[i]; h+='<div class="life-mini"><b>'+i+'</b><div><strong>'+esc(d.pos)+'</strong><span>'+esc(d.neg)+'</span></div></div>'; }
    $('lifeRef').innerHTML=h;
  }

  function syncMode(){
    var lunar=readMode()==='lunar';
    $('leapWrap').hidden=!lunar;
    $('lifeDateLabel').textContent=lunar?'农历生日（按农历年月日选）':'阳历生日';
    $('calHint').textContent=lunar?'当前按农历读：上面的年月日先当农历，本页自动换成阳历再算；有闰月请勾「闰月」。':'填公历生日；只记得农历时切到「农历」，本页会自动换成阳历再算。';
  }

  function inheritLastInput(){
    var note=$('autoNote'); if(!note) return false;
    var input=null;
    try{ input=JSON.parse(localStorage.getItem('xuanji.last.v1')||'null'); }catch(e){}
    if(!input||!input.mode){ note.textContent='还没有八字排盘记录；下面先按 1996-05-16 这个例子来。'; note.hidden=false; return false; }
    if(input.mode==='pillars'){ note.textContent='你上次用的是「四柱直排」，没有完整公历生日；下面请手填生日。'; note.hidden=false; return false; }
    var sol=null, lunarBit='';
    try{
      if(input.mode==='solar'&&input.solar){ sol=input.solar; }
      else if(input.mode==='lunar'&&input.lunar){ var l=input.lunar; var lu=Lunar.fromYmdHms(l.y,(l.leap?-l.m:l.m),l.d,12,0,0); var so=lu.getSolar(); sol={y:so.getYear(),m:so.getMonth(),d:so.getDay()}; lunarBit='农历 '+l.y+'年'+(l.leap?'闰':'')+l.m+'月'+l.d+'日 → '; }
    }catch(e){}
    if(!sol){ note.textContent='没能读取上次八字盘的日期；请在下面手填。'; note.hidden=false; return false; }
    $('lifeDate').value=sol.y+'-'+pad2(sol.m)+'-'+pad2(sol.d);
    var radios=document.querySelectorAll('input[name="calMode"]'); for(var i=0;i<radios.length;i++) radios[i].checked=(radios[i].value==='solar');
    syncMode();
    note.textContent='已从你刚排的八字盘带入：'+lunarBit+'阳历 '+sol.y+'-'+pad2(sol.m)+'-'+pad2(sol.d)+'。下面直接算，无需重填。';
    note.hidden=false;
    renderLife();
    return true;
  }

  function setupNav(){
    var links=document.querySelectorAll('.num-reading-nav .rn-link');
    for(var i=0;i<links.length;i++){ links[i].addEventListener('click',function(e){ e.preventDefault(); var t=document.getElementById(this.getAttribute('data-target')); if(t) t.scrollIntoView({behavior:'smooth',block:'start'}); }); }
    if(typeof IntersectionObserver==='undefined') return;
    var ob=new IntersectionObserver(function(entries){ entries.forEach(function(en){ if(en.isIntersecting){ var id=en.target.id; for(var j=0;j<links.length;j++) links[j].classList.toggle('is-active',links[j].getAttribute('data-target')===id); } }); },{rootMargin:'-12% 0px -80% 0px',threshold:0});
    var secs=document.querySelectorAll('.reading-book .reading-sec'); for(var k=0;k<secs.length;k++) ob.observe(secs[k]);
  }

  function init(){
    buildLifeRef(); syncMode(); setupNav();
    $('lifeForm').addEventListener('submit',function(e){e.preventDefault();renderLife();});
    var radios=document.querySelectorAll('input[name="calMode"]'); for(var i=0;i<radios.length;i++){ radios[i].addEventListener('change',function(){syncMode();renderLife();}); }
    $('lifeLeap').addEventListener('change',renderLife);
    if(!inheritLastInput()){ renderLife(); }
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
