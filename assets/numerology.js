(function(){
  'use strict';
  var D=window.BAZI_DATA||{elements:{}};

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
  var ELEMWORD={木:'心软念旧',火:'性子急、动作快',土:'稳、慢热',金:'爱说、重面子',水:'心细、想得多'};
  var DAYDESC={1:'低调、聪明、想得深',2:'稳、慢、心细',3:'直接、能扛、话少',4:'有主意、心软、要面子',5:'会来事、坐不住、嘴快',6:'急、热、讲义气',7:'能干、主见强、嘴硬',8:'稳、顾家、闷',9:'敏感、顾家、心细',10:'现实、会算、嘴利',11:'硬、讲义气、要面子',12:'随和、务实、心不定'};
  var STARS=['生气','延年','天医','绝命','五鬼','祸害','六煞','伏位'];
  var STAR_DESC={
    '生气':'主财气、人丁、贵人。','延年':'主长久、婚姻、人缘。','天医':'主健康、贵人、和解。',
    '绝命':'主破财、伤身、官非。','五鬼':'主口舌、小人、火灾。','祸害':'主小病、口舌、破财。',
    '六煞':'主桃花、口舌、失财。','伏位':'主稳，守成。'
  };
  var STAR_PAIRS={
    '3-8':'生气','1-5':'生气','4-7':'生气','10-11':'生气',
    '8-11':'延年','3-10':'延年','1-7':'延年','4-5':'延年',
    '3-11':'天医','8-10':'天医','1-4':'天医','5-7':'天医',
    '7-11':'绝命','4-10':'绝命','3-5':'绝命','1-8':'绝命',
    '5-8':'五鬼','1-3':'五鬼','4-11':'五鬼','7-10':'五鬼',
    '1-10':'祸害','3-7':'祸害','4-8':'祸害','5-11':'祸害',
    '7-8':'六煞','3-4':'六煞','1-11':'六煞','5-10':'六煞',
    '1-1':'伏位','3-3':'伏位','4-4':'伏位','5-5':'伏位','7-7':'伏位','8-8':'伏位','10-10':'伏位','11-11':'伏位'
  };
  var MISS_CORNER={'乾':'父亲、男主人这一支','坤':'母亲、女主人这一支','震':'长子这一支','巽':'长女这一支','坎':'中男这一支','离':'中女这一支','艮':'少男这一支','兑':'少女这一支'};
  var PAIR_DETAIL={
    '生':['早年有人扶，环境顺着你；被照顾多了，容易晚熟。','中年有人帮，家和事能互相成全；别把帮助当应该。','晚景有人靠，子女、晚辈合得来；别把担子全压给孩子。'],
    '克':['早年管得紧，长辈压力大；先学会不被吓住。','中年拉扯多，钱和家容易顶在一起；先定规矩。','晚年为子女、晚辈操心；钱和住处早安排。'],
    '比和':['早年像家里人的翻版，好坏都学；先看清再照抄。','中年多靠自己扛，身边人未必顶用；靠手艺和现金流。','晚景冷暖，多半由早年的安排决定；早留退路。'],
    '冲':['早年搬家、换环境多；亲缘聚少离多。','中年变动大：工作、住处、感情都会换；先留后手。','晚年也闲不住；住处、身体、子女往来多变动。']
  };
  var STAGE_SHORT={'生':['早年有人扶','中年有人帮','晚年有人靠'],'克':['早年管得紧','中年拉扯多','晚年多操心'],'比和':['早年随家人','中年自己扛','晚年靠安排'],'冲':['早年多迁徙','中年多变动','晚年闲不住']};
  var STAGE_NAMES=['少年','中年','晚年'];

  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function pad2(n){ return (n<10?'0':'')+n; }
  function sumDigits(n){ return String(n).split('').reduce(function(a,b){return a+Number(b);},0); }
  function digitRoot(n){ n=Number(n); while(n>9) n=sumDigits(n); return n; }
  function stepChain(s){ var a=[s],cur=s; while(cur>9){cur=sumDigits(cur);a.push(cur);} return a; }
  function uniq(a){ var o=[],m={}; a.forEach(function(x){if(!m[x]){m[x]=1;o.push(x);}}); return o; }
  function factList(items){ return '<ul class="plain-list detail-facts">'+items.join('')+'</ul>'; }
  function fact(label,val){ return '<li><b>'+label+'：</b>'+val+'</li>'; }
  function verdict(t){ return '<div class="sec-verdict"><span class="vmark">断</span><p>'+esc(t)+'</p></div>'; }
  function readMode(){ var e=document.querySelector('input[name="calMode"]:checked'); return e?e.value:'solar'; }
  function parseDate(str){ var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(str||''); return m?{y:+m[1],m:+m[2],d:+m[3]}:null; }
  function parseTime(str){ var m=/^(\d{2}):(\d{2})$/.exec(str||''); return m?{h:+m[1],min:+m[2]}:null; }

  function calcLife(y,m,d){
    var arr=(String(y)+pad2(m)+pad2(d)).split('').map(Number);
    var first=arr.reduce(function(a,b){return a+b;},0), chain=stepChain(first), root=chain[chain.length-1];
    var master=chain.filter(function(v){return v===11||v===22||v===33;});
    var fd=first>9?String(first).split('').map(Number):null;
    var dayRoot=digitRoot(d), monthRoot=digitRoot(m), yearRoot=digitRoot(y);
    var westRoot=digitRoot(monthRoot+dayRoot+yearRoot);
    var front=Math.floor(y/100), back=y%100, fr=digitRoot(front), br=digitRoot(back);
    var left=digitRoot(dayRoot+monthRoot), right=digitRoot(fr+br), top=digitRoot(left+right);
    return {first:first,chain:chain,root:root,master:master,firstDigits:fd,dayRoot:dayRoot,monthRoot:monthRoot,yearRoot:yearRoot,
      westParts:[monthRoot,dayRoot,yearRoot],westRoot:westRoot,day:dayRoot,month:monthRoot,front:fr,back:br,left:left,right:right,top:top};
  }

  function resolveBirth(){
    var p=parseDate($('lifeDate').value); if(!p) return {error:'请选择生日。'};
    var t=parseTime($('lifeTime').value); if(!t||t.h<0||t.h>23||t.min<0||t.min>59) return {error:'请填出生时间。'};
    var y=p.y,m=p.m,d=p.d, fromLunar=false, lunarOriginal='';
    if(readMode()==='lunar'){
      var leap=!!$('lifeLeap').checked;
      try{
        var cnt=LunarMonth.fromYm(y, leap?-m:m).getDayCount();
        if(d<1||d>cnt) return {error:'这个农历日期不存在，请检查。'};
        var lu0=Lunar.fromYmdHms(y, leap?-m:m, d, t.h, t.min, 0);
        var so=lu0.getSolar();
        lunarOriginal=lu0.getYearInGanZhi()+'年'+(leap?'闰':'')+lu0.getMonthInChinese()+'月'+lu0.getDayInChinese()+' · '+lu0.getTimeZhi()+'时';
        y=so.getYear(); m=so.getMonth(); d=so.getDay(); fromLunar=true;
      }catch(e){ return {error:'这个农历日期不存在，请检查。'}; }
    }
    var dt=new Date(y,m-1,d);
    if(dt.getFullYear()!==y||dt.getMonth()!==m-1||dt.getDate()!==d||y<1900||y>2100) return {error:'请填 1900–2100 之间的合法公历日期。'};
    var lu=Solar.fromYmdHms(y,m,d,t.h,t.min,0).getLunar();
    var yearNum=ZHI[lu.getYearZhi()], monthNum=Math.abs(lu.getMonth()), dayNum=lu.getDay(), hourNum=ZHI[lu.getTimeZhi()];
    var dayTail=dayNum%10; if(dayTail===0) dayTail=10;
    var dayEff=dayNum<=12?dayNum:dayTail;
    var rawFour=[yearNum,monthNum,dayNum,hourNum];
    var four=[yearNum,monthNum,dayEff,hourNum];
    var lunarText=lu.getYearInGanZhi()+'年 '+lu.getMonthInChinese()+'月'+lu.getDayInChinese()+' · '+lu.getTimeZhi()+'时';
    return {y:y,m:m,d:d,hh:t.h,mi:t.min,fromLunar:fromLunar,lunarOriginal:lunarOriginal,lunarText:lunarText,lu:lu,
      yearNum:yearNum,monthNum:monthNum,dayNum:dayNum,hourNum:hourNum,dayEff:dayEff,rawFour:rawFour,four:four,life:calcLife(y,m,d)};
  }

  function elem(n){ return NUM[n]?NUM[n].elem:''; }
  function relDir(a,b){ var e1=elem(a),e2=elem(b); if(SHENG[e1]===e2) return '生'; if(KE[e1]===e2) return '克'; if(e1===e2) return '比和'; return ''; }
  function relKind(a,b){
    if(a===b) return '比和';
    var e1=elem(a),e2=elem(b);
    if(e1===e2){ return (TERMS.indexOf(a)>=0&&TERMS.indexOf(b)>=0)?'克':'比和'; }
    if(SHENG[e1]===e2||SHENG[e2]===e1) return '生';
    if(KE[e1]===e2||KE[e2]===e1) return '克';
    return '比和';
  }
  function pairStuff(four){
    var out=[];
    for(var i=0;i<3;i++){
      var a=four[i],b=four[i+1],kind=relKind(a,b),chong=Math.abs(a-b)===6;
      out.push({i:i,a:a,b:b,kind:kind,chong:chong,k:chong?'冲':kind,text:PAIR_DETAIL[chong?'冲':kind][i]});
    }
    return out;
  }
  function countsOf(four){
    var c={木:0,火:0,土:0,金:0,水:0}; four.forEach(function(n){ var e=elem(n); if(e) c[e]=(c[e]||0)+1; }); return c;
  }
  function yinCount(four){ var c=0; four.forEach(function(n){ if(NUM[n]&&NUM[n].yin.charAt(0)==='阴') c++; }); return c; }

  var HOUR_RANGE={子:'23:00–01:00',丑:'01:00–03:00',寅:'03:00–05:00',卯:'05:00–07:00',辰:'07:00–09:00',巳:'09:00–11:00',午:'11:00–13:00',未:'13:00–15:00',申:'15:00–17:00',酉:'17:00–19:00',戌:'19:00–21:00',亥:'21:00–23:00'};
  function numLeadHTML(c){
    var l=c.life, hn=NUM[c.hourNum].name+'时', hr=HOUR_RANGE[NUM[c.hourNum].name]||'', he=NUM[c.hourNum].elem;
    var sub='主性格 '+l.root+(l.firstDigits?' · 天赋 '+l.firstDigits.join('·'):'');
    return '<section class="paper book-lead" aria-label="数字直断"><div class="book-lead-head"><span class="book-lead-tag">直断</span><span class="book-lead-view">'+sub+'</span></div><p class="book-lead-text"><span class="lead-line">'+esc(LIFE[l.root].gist)+'</span></p><p class="book-lead-hour"><span class="book-lead-hour-k">生时</span>'+hn+'（'+hr+'）· 时数 '+c.hourNum+'（'+he+'）—— 时数看子女、晚辈和晚年的落点。</p></section>';
  }

  function heroHTML(c){
    var l=c.life, f=c.rawFour, tag=[];
    if(l.master.length) tag.push('<span class="mini-tag gold">卓越数 '+l.master.join('／')+'</span>');
    tag.push('<span class="mini-tag">四数 '+f.join('·')+'</span>');
    var h=[];
    h.push('<section class="paper chart-hero detail-chart-hero num-chart-hero">');
    h.push('  <div class="chart-id">');
    h.push('    <div class="eyebrow small">数字占断 · 总览</div>');
    h.push('    <h1 class="chart-name">'+c.y+'年'+c.m+'月'+c.d+'日 <span class="sex-badge">数字盘</span></h1>');
    h.push('    <div class="chart-meta"><span class="meta-strong">公历 '+c.y+'-'+pad2(c.m)+'-'+pad2(c.d)+' '+pad2(c.hh)+':'+pad2(c.mi)+'</span><span>农历 '+esc(c.lunarText)+'</span></div>');
    h.push('    <div class="chart-tags">'+tag.join('')+'</div>');
    h.push('  </div>');
    h.push('  <div class="chart-dm"><span class="dm-label">主性格</span><span class="dm-char dm-num">'+l.root+'</span><span class="dm-sub">'+((l.firstDigits&&('天赋 '+l.firstDigits.join('·')))||'数字命盘')+'</span></div>');
    h.push('  <div class="chart-actions"><a class="btn btn-primary" href="index.html">回八字 →</a><button type="button" class="btn btn-outline" onclick="document.getElementById(\'numInput\').scrollIntoView({behavior:\'smooth\'});">改生日</button><button type="button" class="btn btn-outline" onclick="window.print()">打印数字页</button></div>');
    h.push('</section>');
    return h.join('');
  }

  function fillResult(c){
    var l=c.life, cards=[];
    function card(k,v,sub,cls){ return '<div class="num-result-card'+(cls?' '+cls:'')+'"><span>'+k+'</span><b>'+v+'</b>'+(sub?'<em>'+sub+'</em>':'')+'</div>'; }
    cards.push(card('主性格',l.root,'','primary'));
    if(l.firstDigits) cards.push(card('天赋数',l.firstDigits.join('·'),''));
    cards.push(card('内心码',l.dayRoot,''));
    cards.push(card('外心码',l.monthRoot,''));
    cards.push(card('四数',c.rawFour.join('·'),c.dayNum>12?('农历日 '+c.dayNum+' → 取尾 '+c.dayEff):'年 · 月 · 日 · 时'));
    var checks=['西式算法 '+l.westRoot,'九宫法 '+l.top];
    if(l.master.length) checks.push('卓越数 '+l.master.join(' / '));
    var hn=NUM[c.hourNum].name+'时', hr=HOUR_RANGE[NUM[c.hourNum].name]||'', he=NUM[c.hourNum].elem;
    var h='<div class="num-result-grid">'+cards.join('')+'</div>';
    h+='<div class="num-check-line">'+checks.join('<i>·</i>')+'</div>';
    h+='<div class="num-time-line"><span class="nts-k">生时</span><b>'+hn+'</b><span>时数 '+c.hourNum+'（'+he+'）</span><span>'+hr+'</span><span class="nts-note">时数在四数最后一位，看子女，也看晚景。</span></div>';
    var rb=$('resultBody'); if(rb) rb.innerHTML=h;
  }

  function fillSelf(c){
    var l=c.life; var yc=yinCount(c.four), cnt=countsOf(c.four);
    var items=[];
    items.push(fact('主性格', LIFE[l.root].gist));
    items.push(fact('长处', LIFE[l.root].pos));
    items.push(fact('短处', LIFE[l.root].neg));
    if(l.firstDigits) items.push(fact('天赋', l.firstDigits.map(function(d){return d+' '+(LIFE[d]?LIFE[d].pos:'');}).join('；')));
    items.push(fact('内心码 '+l.dayRoot, INNER[l.dayRoot]||''));
    items.push(fact('外心码 '+l.monthRoot, LIFE[l.monthRoot].gist));
    var yintxt=yc===4?'四数全阴：偏静、慢热、想得多，心事不爱全说。':yc===0?'四数全阳：直、快、主动；容易急，先说后想。':'阴阳都有：能收能放。';
    items.push(fact('阴阳', yintxt));
    var arr=Object.keys(cnt).map(function(e){return e+' '+cnt[e];}).join('、');
    var dom=''; Object.keys(cnt).forEach(function(e){ if(cnt[e]>=2) dom+=(dom?'；':'')+e+'多'+ELEMWORD[e]; });
    items.push(fact('五行性子', arr+(dom?'；'+dom:'')+'。'));
    items.push(fact('做事方式', (yc>=3?'先想后做；不爱出风头。':'先做再说；不怕摊开讲。')+(l.root===1||l.root===8?'要强，爱自己拿主意。':'')+(l.root===3||l.root===5?'脑子快，嘴也快。':'')));
    var st=document.querySelectorAll('.sec-head');
    $('selfBody').innerHTML=verdict((yc===4?'偏静、慢热、心里主意多。':yc===0?'直、快、主动，先做再想。':'能收能放。')+'主性格 '+l.root+'。')+factList(items);
  }

  function fillFamily(c){
    var ps=pairStuff(c.four), p0=ps[0], yc=yinCount(c.four);
    var items=[];
    items.push(fact('父母与早年', p0.text));
    items.push(fact('父亲', '年数 '+c.yearNum+'（'+NUM[c.yearNum].elem+'）：'+ELEMWORD[NUM[c.yearNum].elem]+'。'));
    items.push(fact('母亲', '月数 '+c.monthNum+'（'+NUM[c.monthNum].elem+'）：'+ELEMWORD[NUM[c.monthNum].elem]+'。'));
    var up=relDir(c.monthNum,c.yearNum);
    if(up==='生') items.push(fact('父母助力', '月生年：上辈是你的助力，有事可找长辈。'));
    else if(up==='克') items.push(fact('父母助力', '月克年：上辈管得紧，路要自己熬。'));
    else items.push(fact('父母助力', '月年同气：亲缘近，像一家人，帮忙和管束一起来。'));
    if(yc>=3) items.push(fact('家庭气氛', '阴多：家里话少，事容易藏在心里。'));
    else if(yc===0) items.push(fact('家庭气氛', '阳多：家里说话直、办事快，火气也来得快。'));
    items.push(fact('成长轨迹', ps.map(function(p){ return STAGE_NAMES[p.i]+'：'+STAGE_SHORT[p.k][p.i]; }).join('；')+'。'));
    $('familyBody').innerHTML=verdict(p0.i===0?(yc>=3?'早年偏静，家里话少；有人扶，也管得细。':'早年有人扶，也有规矩。'):'')+factList(items);
  }

  function fillWork(c){
    var n=c.four, ps=pairStuff(n), counts=countsOf(n), items=[];
    var wq=uniq(n.filter(function(x){return x===1||x===2||x===12;}));
    var wq2=uniq(n.filter(function(x){return x===6||x===7||x===8;}));
    if(wq.length) items.push(fact('学业', '有学业星：聪明、记性好，适合读书、考证、走专业路线。'));
    else if(wq2.length) items.push(fact('学业', '有后天文曲水：脑子活、学得进，适合靠一门专业吃饭。'));
    else items.push(fact('学业', '学业星不显：靠动手、实务和作品更出彩。'));
    var up=relDir(n[1],n[0]);
    if(up==='生') items.push(fact('贵人与升迁', '月生年：上辈、长辈是你的贵人，升迁有人带。'));
    else if(up==='克') items.push(fact('贵人与升迁', '月克年：上辈压力大，升迁要熬；把本事练硬。'));
    else items.push(fact('贵人与升迁', '月年同气：长辈和你是同路人，有关系也要自己争。'));
    var dn=relDir(n[2],n[3]);
    if(dn==='生') items.push(fact('下辈缘', '日生时：你愿意帮下辈，晚年有回报。'));
    else if(dn==='克') items.push(fact('下辈缘', '日克时：你对下辈要求严，容易管得紧。'));
    else items.push(fact('下辈缘', '日时同气：下辈像你，脾气也像。'));
    var outer=[n[0],n[3]], inner=[n[1],n[2]], shengIn=false, keOut=false;
    outer.forEach(function(o){ inner.forEach(function(ii){ if(SHENG[elem(o)]===elem(ii)) shengIn=true; }); });
    inner.forEach(function(ii){ outer.forEach(function(o){ if(KE[elem(ii)]===elem(o)) keOut=true; }); });
    if(shengIn&&keOut) items.push(fact('财运', '外生内 + 内克外：有人送机会，也能凭本事挣；两边都占，钱路活。'));
    else if(shengIn) items.push(fact('财运', '外生内：有贵人送财，靠平台和长辈给机会。'));
    else if(keOut) items.push(fact('财运', '内克外：靠手艺和本事挣外财。'));
    else items.push(fact('财运', '靠稳工资、正业收入；不适合押投机。'));
    var tops=[]; Object.keys(counts).forEach(function(e){ if(counts[e]>=2) tops.push(e); });
    if(!tops.length) tops=[Object.keys(counts).sort(function(a,b){return counts[b]-counts[a];})[0]];
    var inds=[]; tops.forEach(function(e){ if(D.elements[e]) D.elements[e].industry.split('、').forEach(function(x){ if(inds.indexOf(x)<0) inds.push(x); }); });
    items.push(fact('行业偏向', tops.join('、')+'：'+(inds.slice(0,6).join('、')||'靠一门实打实的本事')+'。'));
    var kc=ps.filter(function(p){return p.kind==='克';}).length, sc=ps.filter(function(p){return p.kind==='生';}).length;
    if(kc>=2) items.push(fact('合作与口舌', '有两组以上相克：合作容易顶，先把账和分工讲清；少口舌。'));
    else if(sc>=2) items.push(fact('合作与口舌', '相生组多：合伙容易找到帮手，别把帮忙当应该。'));
    else items.push(fact('合作与口舌', '相生相克各半：先看人品，再谈合作。'));
    $('workBody').innerHTML=verdict('靠一门本事吃饭；钱路见对外的关系。')+factList(items);
  }

  function fillMarriage(c){
    var ps=pairStuff(c.four), p1=ps[1], yc=yinCount(c.four), n=c.four, items=[];
    var p1base=p1.text;
    var kindtxt=p1.kind==='生'?'能互相成全':p1.kind==='克'?'容易为钱、家事拉扯':p1.kind==='冲'?'聚少离多或硬碰硬':'同频，也都要强';
    items.push(fact('婚恋走势', kindtxt+'。'+(p1.kind==='克'?'先定规矩，再讲情分。':p1.kind==='生'?'别把帮忙当应该。':'')));
    items.push(fact('配偶倾向', '日数 '+c.dayEff+'（'+NUM[c.dayEff].elem+'）：'+DAYDESC[c.dayEff]+'。'));
    var ytxt='';
    if(yc===4) ytxt='四数全阴：慢热、被动，想得多；宜找阳数多、能主动的人。';
    else if(yc===0) ytxt='四数全阳：直、快、主动；宜找阴数多、能接住你脾气的人。';
    else if(yc>=3) ytxt='阴多阳少：偏静、想得多；对方要多给一点确定感。';
    else ytxt='阳多阴少：主动、敢说；别把“我是为你好”挂在嘴上。';
    items.push(fact('阴阳配', ytxt));
    if(p1.chong) items.push(fact('六冲', '月—日 六冲：意见容易对撞、聚少离多；少硬碰，多商量。'));
    if(p1.kind==='克') items.push(fact('相处关键', '这一组相克：钱和家容易顶在一起；先谈权责，再谈感情。'));
    items.push(fact('适婚倾向', yc>=3?'适合成熟、稳定、能拿主意的人；别被一时热闹带走。':'适合直来直去、能一起做事的人；拖久了反而冷。'));
    $('marriageBody').innerHTML=verdict(kindtxt+'；'+(yc>=3?'慢热':'主动')+'。')+factList(items);
  }

  function fillChildren(c){
    var n=c.four, h=n[3], de=n[2], eh=elem(h), ed=elem(de), items=[];
    var rel;
    if(KE[eh]===ed) rel='时克日：孩子难管，容易顶嘴；少压，多讲理。';
    else if(KE[ed]===eh) rel='日克时：孩子怕你、听你的；别管太严。';
    else if(SHENG[eh]===ed) rel='时生日：孩子孝顺，愿意帮你。';
    else if(SHENG[ed]===eh) rel='日生时：你疼孩子，孩子有出息。';
    else if(h===de) rel='日时同数：孩子像你，脾气一个样。';
    else rel='日时同气：孩子跟你合得来。';
    items.push(fact('子女缘', rel));
    items.push(fact('子女性情', '时数 '+h+'（'+NUM[h].elem+'）：'+DAYDESC[h]+'。'));
    var t=D.elements[eh]?D.elements[eh].tcm:'';
    items.push(fact('子女身体', '时支'+NUM[h].name+'属'+eh+'：'+(t||'—')+'要留意。'));
    if(Math.abs(h-de)===6) items.push(fact('子女缘注意', '日—时 六冲：孩子容易往外走、离你远；长大了放手。'));
    $('childrenBody').innerHTML=verdict(rel)+factList(items);
  }

  function fillHealth(c){
    var n=c.four, cnt=countsOf(n), ps=pairStuff(n), items=[];
    var sorted=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a];});
    var tops=sorted.filter(function(e){return cnt[e]>=2;}), low=Object.keys(cnt).filter(function(e){return cnt[e]===0;});
    if(!tops.length) tops=[sorted[0]];
    var topTxt=tops.map(function(e){return e+' '+cnt[e]+'（'+(D.elements[e]?D.elements[e].tcm.split('、').slice(0,3).join('、'):'—')+'）';}).join('；');
    items.push(fact('偏旺', topTxt+'。'));
    if(low.length) items.push(fact('偏弱/缺', low.join('、')+'：'+low.map(function(e){return D.elements[e]?D.elements[e].tcm.split('、').slice(0,2).join('、'):e;}).join('；')+'要留意。'));
    var ke=ps.filter(function(p){return p.kind==='克';});
    if(ke.length){ var kd=ke.map(function(p){return STAGE_NAMES[p.i]+' '+elem(p.a)+'克'+elem(p.b);}).join('；'); var kt=uniq(ke.map(function(p){return elem(p.b);})).join('、'); items.push(fact('相克处', kd+'。受克的是 '+kt+'，这一块最容易累。')); }
    if(n.indexOf(3)>=0||n.indexOf(8)>=0||n.indexOf(11)>=0) items.push(fact('外伤留意', '四数见 3／8／11：按书属手术/外伤标志；运动、开车、动刀时多留神。'));
    if(cnt['火']>=2) items.push(fact('情绪', '火多：急、容易上火；睡眠和血压要留意。'));
    if(cnt['水']>=2) items.push(fact('情绪', '水多：想得多、易累；腰肾、睡眠要留意。'));
    if(cnt['木']>=2) items.push(fact('情绪', '木多：心软、思虑多；肝、眼、筋、神经要留意。'));
    if(cnt['土']>=2) items.push(fact('情绪', '土多：能扛，也爱闷；脾胃、消化要留意。'));
    if(cnt['金']>=2) items.push(fact('情绪', '金多：说话直、要强；肺、鼻、皮肤要留意。'));
    $('healthBody').innerHTML=verdict('偏旺 '+(tops.join('、')||'—')+(low.length?'；偏弱 '+low.join('、'):'')+'。')+factList(items);
  }

  function fillNeighbor(c){
    var ps=pairStuff(c.four), items=[];
    var sc=ps.filter(function(p){return p.kind==='生';}).length, kc=ps.filter(function(p){return p.kind==='克';}).length;
    items.push(fact('人缘', sc>=2?'相生组多：有人帮，也容易遇到贵人。':kc>=2?'相克组多：相处多磨合，别把话说死。':'有生有克：看人，也看你怎么相处。'));
    ps.forEach(function(p){ items.push(fact(STAGE_NAMES[p.i]+'四邻', p.text)); });
    $('neighborBody').innerHTML=verdict(sc>=2?'身边能借到力。':kc>=2?'人缘要经营，别硬碰。':'有帮有磨，正常。')+factList(items);
  }

  function starOf(a,b){ if(!a||!b) return null; var k=[a,b].sort(function(x,y){return x-y;}).join('-'); var s=STAR_PAIRS[k]; return s?{name:s,desc:STAR_DESC[s],lv:(s==='生气'||s==='延年'||s==='天医'?'吉':s==='伏位'?'平':'凶')}:null; }
  function renderHouse(){
    var out=$('houseOut'); if(!out) return;
    var d=+$('doorPos').value, m=+$('mainPos').value, s=+$('stovePos').value, corner=$('missCorner').value;
    if(!d&&!m&&!s&&!corner){ out.innerHTML='<p class="num-hint">选门向和主位后，给出八星结果。</p>'; return; }
    var items=[];
    if(d&&m){ var x=starOf(d,m); if(x) items.push(fact('门主', x.name+'（'+x.lv+'）——'+x.desc)); }
    if(s&&m){ var y=starOf(s,m); if(y) items.push(fact('主灶', y.name+'（'+y.lv+'）——'+y.desc)); }
    if(s&&d){ var z=starOf(s,d); if(z) items.push(fact('门灶', z.name+'（'+z.lv+'）——'+z.desc)); }
    if(corner) items.push(fact('缺角', '缺'+corner+'位：'+MISS_CORNER[corner]+'多留意。'));
    out.innerHTML=factList(items)||'<p class="num-hint">门向和主位都选上，才有门主结果。</p>';
  }

  function fillColor(c){
    var cnt=countsOf(c.four), items=[];
    var sorted=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a];});
    var tops=topsOf(cnt), lows=Object.keys(cnt).filter(function(e){return cnt[e]===0;}); if(!lows.length) lows=[sorted[sorted.length-1]];
    var top=tops[0], low=lows[0];
    function info(e){ return (D.elements[e]?D.elements[e].dir+' · '+D.elements[e].colorName:'')||''; }
    items.push(fact('偏旺（少用）', tops.join('、')+'：'+tops.map(function(e){return info(e);}).join('；')+'。'));
    items.push(fact('偏弱（可借）', lows.join('、')+'：'+lows.map(function(e){return info(e);}).join('；')+'。'));
    var inds=[]; lows.forEach(function(e){ if(D.elements[e]) D.elements[e].industry.split('、').slice(0,2).forEach(function(x){if(inds.indexOf(x)<0)inds.push(x);}); });
    if(inds.length) items.push(fact('可借行业', inds.slice(0,6).join('、')+'。'));
    var ch=[]; c.four.forEach(function(n){ if(n>=1&&n<=12){ var q=n>6?n-6:n+6; if(ch.indexOf(q)<0) ch.push(q); } });
    if(ch.length) items.push(fact('冲位（少去）', ch.map(function(q){return NUM[q].dir+'（'+NUM[q].animal+'）';}).join('、')+'。'));
    items.push(fact('做法', '多往 '+D.elements[low].dir+' 走，多穿 '+D.elements[low].colorName+'；少用 '+D.elements[top].dir+' 和 '+D.elements[top].colorName+'。'));
    $('colorBody').innerHTML=verdict('多借 '+lows.join('、')+'，少用 '+tops.join('、')+'。')+factList(items);
  }
  function topsOf(cnt){ var t=Object.keys(cnt).filter(function(e){return cnt[e]>=2;}); if(!t.length){ var s=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a];}); t=[s[0]]; } return t; }

  function clearBodies(){
    ['resultBody','selfBody','familyBody','workBody','marriageBody','childrenBody','healthBody','neighborBody','dayunBody','annualBody','actionBody','numQuick'].forEach(function(id){ var e=$(id); if(e) e.innerHTML=''; });
  }

  function render(){
    var c=resolveBirth();
    if(c.error){ $('numHero').innerHTML=''; $('numLead').innerHTML=''; clearBodies(); var rbe=$('resultBody'); if(rbe) rbe.innerHTML='<p class="num-err">'+esc(c.error)+'</p>'; return; }
    $('numHero').innerHTML=heroHTML(c);
    $('numLead').innerHTML=numLeadHTML(c);
    fillResult(c); fillSelf(c); fillFamily(c); fillWork(c); fillMarriage(c); fillChildren(c); fillHealth(c); fillNeighbor(c);
    if(window.NumerologyV20&&window.NumerologyV20.render) window.NumerologyV20.render(c);
  }

  function syncMode(){
    var lunar=readMode()==='lunar';
    $('leapWrap').hidden=!lunar;
    $('lifeDateLabel').textContent=lunar?'农历生日（按农历年月日选）':'公历生日';
    $('calHint').textContent=lunar?'现在按农历读：日期按农历年月日解释，先换成阳历。有闰月请勾选。':'填公历生日与出生时间；只记得农历时切到「农历」，本页会先换成阳历。';
  }

  function inheritLastInput(){
    var note=$('autoNote'); if(!note) return false;
    var input=null;
    try{ input=JSON.parse(localStorage.getItem('xuanji.last.v1')||'null'); }catch(e){}
    if(!input||!input.mode){ note.textContent='还没有八字排盘记录；下面先按 1996-05-16 14:30 这个例子来。'; note.hidden=false; return false; }
    if(input.mode==='pillars'){ note.textContent='你上次用的是「四柱直排」，没有完整公历生日；下面请手填生日和时间。'; note.hidden=false; return false; }
    var sol=null, lunarBit='';
    try{
      if(input.mode==='solar'&&input.solar){ sol=input.solar; }
      else if(input.mode==='lunar'&&input.lunar){ var l=input.lunar; var lu=Lunar.fromYmdHms(l.y,(l.leap?-l.m:l.m),l.d,l.h,l.min,0); var so=lu.getSolar(); sol={y:so.getYear(),m:so.getMonth(),d:so.getDay(),h:l.h,min:l.min}; lunarBit='农历 '+l.y+'年'+(l.leap?'闰':'')+l.m+'月'+l.d+'日 → '; }
    }catch(e){}
    if(!sol){ note.textContent='没能读取上次八字盘的日期；请在下面手填。'; note.hidden=false; return false; }
    $('lifeDate').value=sol.y+'-'+pad2(sol.m)+'-'+pad2(sol.d);
    $('lifeTime').value=pad2(sol.h||0)+':'+pad2(sol.min||0);
    var radios=document.querySelectorAll('input[name="calMode"]'); for(var i=0;i<radios.length;i++) radios[i].checked=(radios[i].value==='solar');
    syncMode();
    note.textContent='已从你刚排的八字盘带入：'+lunarBit+'阳历 '+sol.y+'-'+pad2(sol.m)+'-'+pad2(sol.d)+' '+pad2(sol.h||0)+':'+pad2(sol.min||0)+'。下面直接算，无需重填。';
    note.hidden=false;
    render();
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
    syncMode(); setupNav();
    $('lifeForm').addEventListener('submit',function(e){ e.preventDefault(); render(); });
    var radios=document.querySelectorAll('input[name="calMode"]'); for(var i=0;i<radios.length;i++){ radios[i].addEventListener('change',function(){ syncMode(); render(); }); }
    $('lifeLeap').addEventListener('change',render);
    if(!inheritLastInput()) render();
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
