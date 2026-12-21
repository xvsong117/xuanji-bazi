(function(){
  'use strict';

  // 1–9: positive / negative from doc1, already in the study note. Gist is a plain-language rewrite.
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
  var INNER_MAP=[2,4,6,8,1,3,5,7,9];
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

  var NUM={
    1:{name:'子',animal:'鼠',elem:'水',yin:'阳中阳',dir:'正北',person:'中男'},
    2:{name:'丑',animal:'牛',elem:'水',yin:'阳中阴',dir:'东北',person:'流男'},
    3:{name:'寅',animal:'虎',elem:'土',yin:'阳中阳',dir:'东北',person:'少男'},
    4:{name:'卯',animal:'兔',elem:'木',yin:'阳中阴',dir:'正东',person:'长男'},
    5:{name:'辰',animal:'龙',elem:'木',yin:'阴中阳',dir:'东南',person:'长女'},
    6:{name:'巳',animal:'蛇',elem:'火',yin:'阴中阴',dir:'东南',person:'流女'},
    7:{name:'午',animal:'马',elem:'火',yin:'阴中阳',dir:'正南',person:'中女'},
    8:{name:'未',animal:'羊',elem:'土',yin:'阴中阴',dir:'西南',person:'少妇'},
    9:{name:'申',animal:'猴',elem:'土',yin:'阴中阳',dir:'西南',person:'老母'},
    10:{name:'酉',animal:'鸡',elem:'金',yin:'阴中阴',dir:'正西',person:'少女'},
    11:{name:'戌',animal:'狗',elem:'金',yin:'阳中阳',dir:'西北',person:'叔伯'},
    12:{name:'亥',animal:'猪',elem:'水',yin:'阳中阴',dir:'西北',person:'老父'}
  };
  var ZHI={子:1,丑:2,寅:3,卯:4,辰:5,巳:6,午:7,未:8,申:9,酉:10,戌:11,亥:12};
  var SHENG={木:'火',火:'土',土:'金',金:'水',水:'木'};
  var KE={木:'土',土:'水',水:'火',火:'金',金:'木'};
  var TERMS=[3,8,9];
  var numObserver=null;

  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function pad2(n){ return (n<10?'0':'')+n; }
  function digitSum(n){ return String(n).split('').reduce(function(a,b){return a+Number(b);},0); }
  function digitRoot(n){ n=Number(n); while(n>9) n=digitSum(n); return n; }
  function chong(n){ return n>6?n-6:n+6; }

  function lifeCalc(str){
    var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(str||'');
    if(!m) return {error:'请选择公历生日。'};
    var y=+m[1], mo=+m[2], d=+m[3];
    var dt=new Date(y,mo-1,d);
    if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d||y<1900||y>2100) return {error:'请填 1900–2100 之间的合法公历日期。'};
    var digits=String(y)+pad2(mo)+pad2(d);
    var arr=digits.split('').map(Number);
    var s=arr.reduce(function(a,b){return a+b;},0);
    var cur=s, steps=[], chain=[s];
    while(cur>9){ var ds=String(cur).split('').map(Number); var ns=ds.reduce(function(a,b){return a+b;},0); steps.push(ds.join(' + ')+' = '+ns); chain.push(ns); cur=ns; }
    return {y:y,mo:mo,d:d,arr:arr,first:s,steps:steps,root:cur,chain:chain};
  }

  function renderLife(){
    var out=$('lifeOut'); var r=lifeCalc($('lifeDate').value);
    if(r.error){ out.innerHTML='<p class="num-err">'+esc(r.error)+'</p>'; $('lifeVerdict').textContent='日期没填对，先别急着断。'; return; }
    var info=LIFE[r.root], inner=INNER_MAP[r.root-1], innerD=INNER[inner];
    var f=r.arr.join(' + ')+' = '+r.first;
    if(r.steps.length) f+='　→　'+r.steps.join('　→　');
    var spirit = r.first>9 ? String(r.first).split('').join('、') : '（本身一位，原文未定义）';
    var h='';
    h+='<div class="life-result">';
    h+='<div class="life-big"><span>生命数</span><strong>'+r.root+'</strong><em>'+r.root+' 号人</em></div>';
    h+='<div class="life-main">';
    h+='<div class="life-formula">'+esc(f)+'</div>';
    h+='<div class="life-tags"><span class="life-pos">正面 · '+esc(info.pos)+'</span><span class="life-neg">负面 · '+esc(info.neg)+'</span></div>';
    h+='<p class="life-inner"><span>内心码 '+inner+'</span>'+esc(innerD)+'　<small>（原文称“生命灵数”：'+esc(spirit)+'）</small></p>';
    h+='</div></div>';
    h+='<div class="num-judg"><span class="nj-k">再断一句</span><p>'+esc(LIFE_MORE[r.root])+'</p></div>';
    out.innerHTML=h;
    $('lifeVerdict').textContent=r.root+' 号人：'+info.gist;
  }

  function buildLifeRef(){
    var h='';
    for(var i=1;i<=9;i++){
      var d=LIFE[i];
      h+='<div class="life-mini"><b>'+i+'</b><div><strong>'+esc(d.pos)+'</strong><span>'+esc(d.neg)+'</span></div></div>';
    }
    $('lifeRef').innerHTML=h;
  }

  function pairRel(a,b){
    var A=NUM[a], B=NUM[b]; if(!A||!B) return null;
    var r='';
    if(a===b) r='同数，比和';
    else if(A.elem===B.elem){
      if(TERMS.indexOf(a)>=0 && TERMS.indexOf(b)>=0) r='同属土，书称相克（3／8／9 特例）';
      else r='同属'+A.elem+'，比和';
    } else if(SHENG[A.elem]===B.elem) r=A.elem+'生'+B.elem+'（'+a+' 生 '+b+'）';
    else if(SHENG[B.elem]===A.elem) r=B.elem+'生'+A.elem+'（'+b+' 生 '+a+'）';
    else if(KE[A.elem]===B.elem) r=A.elem+'克'+B.elem+'（'+a+' 克 '+b+'）';
    else if(KE[B.elem]===A.elem) r=B.elem+'克'+A.elem+'（'+b+' 克 '+a+'）';
    else r='—';
    if(Math.abs(a-b)===6) r+=' · 六冲';
    return r;
  }

  var PAIR_DETAIL={
    '生':['年—月相生：早年有人扶，环境顺着你。被照顾得多，容易晚熟；有人递梯子，也要自己肯爬。','月—日相生：中年有人帮，家与事业能互相成全。别把帮忙当应该，账和情要分开。','日—时相生：晚年有人靠，子女、晚辈与你合得来。留点余地，别把担子全压给孩子。'],
    '克':['年—月相克：早年管得紧，长辈给的压力大。先学会不被吓住，也别把硬话全咽下去。','月—日相克：中年内外拉扯多，钱和家容易顶在一起。先定规矩，再讲情分。','日—时相克：晚年为子女、晚辈操心。钱和住处要早安排，别等事情逼到眼前。'],
    '比和':['年—月同气：早年像家里人的翻版，好的赖的都容易学。先看清，再照抄。','月—日同气：中年多要自己扛，身边人未必顶用。靠得住的是手艺和现金流。','日—时同气：晚景冷暖，多半由你早年的安排决定。早留退路。'],
    '冲':['年—月相冲：早年搬家、换环境多，亲缘聚少离多。','月—日相冲：中年变动大，工作、住处、婚姻都可能换。冲不是灾，是要变；变前先留后手。','日—时相冲：晚年也闲不住，住处、身体、子女往来多变动。']
  };
  var STAGE_SHORT={
    '生':['早年有人扶','中年有人帮','晚年有人靠'],
    '克':['早年管得紧','中年拉扯多','晚年多操心'],
    '比和':['早年随家人','中年自己扛','晚年靠安排'],
    '冲':['早年多迁徙','中年多变动','晚年闲不住']
  };
  function relKind(rel){
    if(!rel) return '';
    if(rel.indexOf('六冲')>=0) return '冲';
    if(rel.indexOf('克')>=0) return '克';
    if(rel.indexOf('生')>=0) return '生';
    return '比和';
  }

  function triCalc(){
    var v=$('triDate').value;
    var m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(v||'');
    if(!m) return {error:'请选择公历生日时辰。'};
    var y=+m[1], mo=+m[2], d=+m[3], hh=+m[4], mi=+m[5];
    var dt=new Date(y,mo-1,d,hh,mi);
    if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d||y<1900||y>2100) return {error:'请填 1900–2100 之间的合法公历日期与时间。'};
    if(typeof Solar==='undefined') return {error:'农历转换库未加载，请刷新重试。'};
    var solar=Solar.fromYmdHms(y,mo,d,hh,mi,0);
    var lu=solar.getLunar();
    var yearZhi=lu.getYearZhi(), timeZhi=lu.getTimeZhi();
    var yearNum=ZHI[yearZhi], monthNum=Math.abs(lu.getMonth()), dayNum=lu.getDay(), hourNum=ZHI[timeZhi];
    if(!yearNum||!hourNum) return {error:'农历换算失败，请换一个日期时间。'};
    return {y:y,mo:mo,d:d,hh:hh,mi:mi,yearNum:yearNum,monthNum:monthNum,dayNum:dayNum,hourNum:hourNum,yearZhi:yearZhi,timeZhi:timeZhi,
      lunarText:lu.getYearInGanZhi()+'年 '+lu.getMonthInChinese()+'月'+lu.getDayInChinese()+' · '+timeZhi+'时'};
  }

  function renderTri(){
    var out=$('triOut'); var r=triCalc();
    if(r.error){ out.innerHTML='<p class="num-err">'+esc(r.error)+'</p>'; $('triVerdict').textContent='先填对公历生日时辰。'; return; }
    var doFold=$('triFold').checked && r.dayNum>12;
    var dUsed=doFold?digitRoot(r.dayNum):r.dayNum;
    var used=[r.yearNum,r.monthNum,dUsed,r.hourNum];
    var labels=['年支','农历月','农历日','时支'];
    var raw=[r.yearNum,r.monthNum,r.dayNum,r.hourNum];
    var h='';
    h+='<div class="tri-lunar"><span>农历</span><b>'+esc(r.lunarText)+'</b></div>';
    h+='<div class="tri-nums">';
    for(var i=0;i<4;i++){
      var n=used[i], info=NUM[n];
      var sub=info ? info.name+' · '+info.animal+' · '+info.elem : '超出 1–12';
      h+='<div class="tri-num"><span>'+labels[i]+'</span><b>'+n+'</b><em>'+esc(sub)+'</em>'+((n>=1&&n<=12)?'<small>冲 '+chong(n)+'</small>':'')+'</div>';
    }
    h+='</div>';
    if(r.dayNum>12){
      if(doFold) h+='<div class="tri-foldline">日数原数 '+r.dayNum+' → 数根 '+dUsed+'　<em>演示折法，非原书定法</em></div>';
      else h+='<div class="tri-foldline tri-warnline">日数原数 '+r.dayNum+' 超出 1–12；原书未统一定折法，下面对含日的两组暂不查表。可勾选上方“按数根折”。</div>';
    }
    h+='<div class="tri-pairs">';
    var pairs=[['年—月','少年',0,1],['月—日','中年',1,2],['日—时','晚年',2,3]];
    for(var k=0;k<pairs.length;k++){
      var a=used[pairs[k][2]], b=used[pairs[k][3]];
      var rel=pairRel(a,b);
      h+='<div class="tri-pair"><div class="tri-pair-k">'+pairs[k][0]+' <small>'+pairs[k][1]+'</small></div><div class="tri-pair-n">'+a+' — '+b+'</div><div class="tri-pair-r">'+(rel?esc(rel):'日数超出 12，不查表')+'</div></div>';
    }
    h+='</div>';
    var cnt={};
    for(var j=0;j<used.length;j++){ var e=NUM[used[j]]&&NUM[used[j]].elem; if(e) cnt[e]=(cnt[e]||0)+1; }
    var ec=Object.keys(cnt).map(function(x){return x+' '+cnt[x];}).join(' · ');
    h+='<div class="tri-sum"><span>五行分布</span>'+esc(ec)+'</div>';
    h+='<p class="tri-bound">本页断语只到“四数—五行—三组相邻生克”这一层。169 卦、四邻、交通、阳宅等大量内容，原书口径互相打架，不在这里硬算。</p>';
    var triKinds=[], triValid=true;
    for(var k3=0;k3<3;k3++){ var kd=relKind(pairRel(used[pairs[k3][2]],used[pairs[k3][3]])); triKinds.push(kd); if(!kd) triValid=false; }
    if(triValid){
      var rh='';
      for(var k4=0;k4<3;k4++) rh+='<p>'+esc(PAIR_DETAIL[triKinds[k4]][k4])+'</p>';
      h+='<div class="num-judg tri-judg"><span class="nj-k">三组细看</span>'+rh+'</div>';
    }
    out.innerHTML=h;
    var vbits=[];
    for(var k2=0;k2<3;k2++){ vbits.push(triValid?STAGE_SHORT[triKinds[k2]][k2]:''); }
    var lead='四数 '+used.join('-')+(doFold?'（日数 '+r.dayNum+' 折 '+dUsed+'）':'')+'：';
    if(triValid) $('triVerdict').textContent=lead+vbits.join('，')+'。';
    else $('triVerdict').textContent=lead+'日数 '+r.dayNum+' 超出 12，含日的两组不查表。';
  }

  function buildNumRef(){
    var h='<table class="num-table"><thead><tr><th>数</th><th>地支 · 生肖</th><th>五行</th><th>阴阳</th><th>方位</th><th>人物</th></tr></thead><tbody>';
    for(var i=1;i<=12;i++){
      var d=NUM[i];
      h+='<tr><td><b>'+i+'</b></td><td>'+d.name+' · '+d.animal+'</td><td>'+d.elem+'</td><td>'+d.yin+'</td><td>'+d.dir+'</td><td>'+d.person+'</td></tr>';
    }
    h+='</tbody></table>';
    $('numRef').innerHTML=h;
  }

  function inheritLastInput(){
    var note=$('autoNote'); if(!note) return false;
    var input=null;
    try{ input=JSON.parse(localStorage.getItem('xuanji.last.v1')||'null'); }catch(e){}
    if(!input||!input.mode){
      note.textContent='还没有八字排盘记录；下面先用资料里的示例日期。';
      note.hidden=false; return false;
    }
    if(input.mode==='pillars'){
      note.textContent='你上次用的是「四柱直排」，只有四柱、没有完整公历生日，无法自动换算；请在下面手填日期。';
      note.hidden=false; return false;
    }
    var sol=null, lunarBit='';
    try{
      if(input.mode==='solar' && input.solar){
        sol=input.solar;
      } else if(input.mode==='lunar' && input.lunar){
        var l=input.lunar;
        var lu=Lunar.fromYmdHms(l.y,(l.leap?-l.m:l.m),l.d,l.h,l.min,0);
        var so=lu.getSolar();
        sol={y:so.getYear(),m:so.getMonth(),d:so.getDay(),h:so.getHour(),min:so.getMinute()};
        lunarBit='农历 '+l.y+'年'+(l.leap?'闰':'')+l.m+'月'+l.d+'日 '+pad2(l.h)+':'+pad2(l.min)+' → ';
      }
    }catch(e){}
    if(!sol){
      note.textContent='没能读取上次八字盘的日期；请在下面手填。';
      note.hidden=false; return false;
    }
    $('lifeDate').value=sol.y+'-'+pad2(sol.m)+'-'+pad2(sol.d);
    $('triDate').value=sol.y+'-'+pad2(sol.m)+'-'+pad2(sol.d)+'T'+pad2(sol.h)+':'+pad2(sol.min);
    renderLife(); renderTri();
    note.textContent='已从你刚排的八字盘带入：'+lunarBit+'公历 '+sol.y+'-'+pad2(sol.m)+'-'+pad2(sol.d)+' '+pad2(sol.h)+':'+pad2(sol.min)+'。两套数字已自动算好，无需重填。'+(input.useTrue?' 八字盘用了真太阳时校正；本页按你输入的钟表时间计。':'');
    note.hidden=false;
    return true;
  }

  function setupNumNav(){
    var links=document.querySelectorAll('.num-reading-nav .rn-link');
    for(var i=0;i<links.length;i++){
      links[i].addEventListener('click',function(e){
        e.preventDefault(); var t=document.getElementById(this.getAttribute('data-target')); if(t) t.scrollIntoView({behavior:'smooth',block:'start'});
      });
    }
    if(typeof IntersectionObserver==='undefined') return;
    if(numObserver) numObserver.disconnect();
    numObserver=new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ var id=en.target.id; for(var j=0;j<links.length;j++) links[j].classList.toggle('is-active',links[j].getAttribute('data-target')===id); } });
    },{rootMargin:'-12% 0px -80% 0px',threshold:0});
    var secs=document.querySelectorAll('.reading-book .reading-sec'); for(var k=0;k<secs.length;k++) numObserver.observe(secs[k]);
  }

  function init(){
    buildLifeRef();
    $('lifeForm').addEventListener('submit',function(e){e.preventDefault();renderLife();});
    $('triForm').addEventListener('submit',function(e){e.preventDefault();renderTri();});
    $('triFold').addEventListener('change',renderTri);
    setupNumNav();
    if(!inheritLastInput()){ renderLife(); renderTri(); }
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
