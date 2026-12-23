/* 玄机子平 · 命书 v19
 * 在 detail-compact.js 的输出上重写：底子 / 性子 / 家里与早年 / 身体 / 子女 / 大运 / 流年
 * 目标：断语有据、逐年逐运不同、无套话、无模糊词、术语做依据、白话写正文。
 */
(function(global){
  'use strict';
  var C=global.BaziCore, D=global.BAZI_DATA, BD=global.BaziDetail, H=BD&&BD._helpers;
  if(!C||!D||!BD||!H){ return; }
  var esc=H.esc;
  var ELEMS=['木','火','土','金','水'];
  var GODS=['比肩','劫财','食神','伤官','正财','偏财','正官','七杀','正印','偏印'];
  var SHENG={'木':'火','火':'土','土':'金','金':'水','水':'木'};
  var ZC={'子':'午','午':'子','丑':'未','未':'丑','寅':'申','申':'寅','卯':'酉','酉':'卯','辰':'戌','戌':'辰','巳':'亥','亥':'巳'};
  var ZH={'子':'丑','丑':'子','寅':'亥','亥':'寅','卯':'戌','戌':'卯','辰':'酉','酉':'辰','巳':'申','申':'巳','午':'未','未':'午'};
  var HAI={'子':'未','未':'子','丑':'午','午':'丑','寅':'巳','巳':'寅','卯':'辰','辰':'卯','申':'亥','亥':'申','酉':'戌','戌':'酉'};
  var TRINES=[['申','子','辰'],['亥','卯','未'],['寅','午','戌'],['巳','酉','丑']];
  var HUI=[['寅','卯','辰'],['巳','午','未'],['申','酉','戌'],['亥','子','丑']];
  var XINGP=[['寅','巳'],['巳','申'],['申','寅'],['丑','戌'],['戌','未'],['未','丑'],['子','卯'],['卯','子'],['辰','辰'],['午','午'],['酉','酉'],['亥','亥']];
  var GAN_HE={'甲':'己','己':'甲','乙':'庚','庚':'乙','丙':'辛','辛':'丙','丁':'壬','壬':'丁','戊':'癸','癸':'戊'};
  var ORGAN_OF={'木':'肝、胆、眼睛、筋','火':'心、小肠、血压、睡眠','土':'脾、胃、消化','金':'肺、大肠、皮肤、呼吸、鼻齿','水':'肾、膀胱、泌尿、内分泌'};
  var ELEM_TRAIT={
    '木':{good:'心软念旧，愿意给人留余地',bad:'脾气上来话就冲'},
    '火':{good:'热心，脸上藏不住事',bad:'急脾气，来得快去得也快'},
    '土':{good:'实在，肯扛',bad:'认死理，不爱变通'},
    '金':{good:'讲原则，说了算数',bad:'硬邦邦，不大会说软话'},
    '水':{good:'脑子活，会转弯',bad:'心思多，让人猜不透'}
  };
  var GODTAG={'比肩':'同辈并进','劫财':'破耗与争','食神':'才艺口福','伤官':'锋芒外露','正财':'踏实进账','偏财':'机会人缘','正官':'名分规矩','七杀':'硬仗压力','正印':'学习贵人','偏印':'深钻独行'};

  /* ============ 十神文案库（每神 3 条性格变化 / 2 条身体 / 6 优 / 6 劣 / 3 宜 / 3 忌） ============ */
  var GODB={
    '比肩':{
      ch:['更想自己拿主意，不爱被人安排。','对钱看得淡一些，该花就花，不想欠人情。','同辈的事多起来，合作与各干各的念头同时冒出来。'],
      body:['筋骨、肩颈容易劳损，运动防拉伤。','消化偏慢，吃饭要定时。'],
      good:['有主见','能自己扛','讲义气','肯下苦功','不服输','认准的事肯下笨功夫'],
      bad:['太倔','好胜','听不进劝','不肯示弱','爱比较','遇事不大会开口求人'],
      do:['自己牵头的活独立核算，不搭便车。','健身、跑步，把气力用出去。','把老同学、旧同事重新联络一遍。'],
      avoid:['合伙不讲清权责。','硬扛着不开口求人。','一赌气就辞职。']
    },
    '劫财':{
      ch:['胆子更大，敢赌一把。','花钱松，人情支出多。','朋友、同辈来往变密，容易被人带节奏。'],
      body:['意外磕碰、刀伤，骑车开车都要稳。','肝火旺，睡眠浅。'],
      good:['敢冲','够朋友','行动快','遇事能顶','心热','场面上不怯场'],
      bad:['冲动','花钱松','义气误事','爱争','不服管','容易替人出头，出力不讨好'],
      do:['拓人脉、跑市场，主动见人。','把该还的人情一次还清。','练力量、出汗，把火气发出去。'],
      avoid:['借钱给人、替人担保。','饭桌上跟人抬杠。','贪快钱、追涨杀跌。']
    },
    '食神':{
      ch:['想活得舒服一点，对吃穿讲究起来。','心宽了，讲话也有分寸。','有作品、有口碑，愿意教人。'],
      body:['肠胃负担重，吃得清淡些。','发福、三高要早防。'],
      good:['有才艺','心态宽','有口福','做事有耐性','靠作品说话','做的东西有辨识度'],
      bad:['贪舒服','慢吞吞','爱拖延','只挑喜欢的事做','不想担责','缺危机感'],
      do:['做内容、学手艺、考个证。','请客吃饭，把关系维护好。','培养一个能长做的爱好。'],
      avoid:['一天吃五顿。','答应的事拖着不做。','只图清闲，把正事荒了。']
    },
    '伤官':{
      ch:['脑子转得快，话多，想表达。','看什么都不顺眼，容易挑刺。','不爱守老实规矩，敢顶撞。'],
      body:['嗓子、气管、口腔容易出毛病。','心火旺，容易失眠。'],
      good:['脑子快','口才好','有创意','敢说真话','学得快','眼光准，能挑出方案里的毛病'],
      bad:['傲气','嘴太快','不服管','爱顶撞','情绪外露','说话不分场合'],
      do:['写东西、做方案、上台讲。','换新工具、试新方法。','一个人干活，少开无用的会。'],
      avoid:['当众顶撞上司、客户。','签合同不看条款。','气头上就把话发出去。']
    },
    '正财':{
      ch:['算账更细，眼里都是过日子的钱。','想存钱，也想置办点实在东西。','做事讲交付，答应的事会按时交。'],
      body:['脾胃、消化要顾好，别凑合吃饭。','腰背劳损，久坐要起来走走。'],
      good:['务实','会算账','能存钱','顾家','做事有交代','计划性强'],
      bad:['计较小钱','怕变动','太求稳','缺冒险劲','为钱累','眼睛只盯眼前'],
      do:['把工资、存款、开销列一张表。','学一门能直接换钱的手艺。','把该交的活按时交出去。'],
      avoid:['为了省小钱耽误大事。','一直待在不变的岗位上。','把全部家底押进一个项目。']
    },
    '偏财':{
      ch:['见的人多，机会也多。','出手大方，请客送礼的场合变多。','心思活，想搞点副业或外快。'],
      body:['肝胆、血脂要留意。','喝酒应酬多，胃和睡眠受累。'],
      good:['人缘好','会抓机会','脑子活','大方','善谈','场面吃得开'],
      bad:['花钱快','贪快','容易分心','爱投机','人情账多','钱来得快去得也快'],
      do:['多见人，谈合作，铺路子。','把副业做成正经收入。','把账记清楚，该收的收回来。'],
      avoid:['押上全部去赌一把。','朋友一撺掇就掏钱。','外头客气，家里甩脸。']
    },
    '正官':{
      ch:['更守规矩，更在意名声和评价。','被推到台前，担子压过来。','做事讲程序，愿意按部就班。'],
      body:['神经绷得紧，肩颈、血压要量一量。','睡眠浅，心里搁事。'],
      good:['守规矩','有责任','重名声','有领导缘','做事有条理','答应的事会做到'],
      bad:['太在意评价','怕犯错','压力大','容易拧巴','不敢破局','放不下面子'],
      do:['主动接一个能露脸的活。','把手续、资质、合同办齐。','向上汇报，把话说清楚。'],
      avoid:['为了面子硬撑。','什么锅都往自己身上揽。','瞻前顾后，把机会放跑。']
    },
    '七杀':{
      ch:['更敢打硬仗，胆子大。','脾气更急，防备心重。','压力推着走，停不下来。'],
      body:['意外磕碰、急性病，心火和睡眠要顾。','血压、头痛、旧伤容易找上门。'],
      good:['有魄力','抗压强','敢打硬仗','执行快','有威严','危机一来顶得住'],
      bad:['脾气急','防备心重','容易树敌','硬撑','容易上火','着急时说话冲'],
      do:['接一个挑战型的任务，打硬仗。','留好证据，把丑话说在前头。','把压力拆成一张日程表。'],
      avoid:['硬碰硬，跟人顶着干。','酒后驾车、夜里做重大决定。','一时火起就拍桌走人。']
    },
    '正印':{
      ch:['心思定下来，往学习、证书、名声上用功。','想靠长辈、贵人、平台办事。','心变软，愿意帮人，也容易被人求。'],
      body:['吃得多动得少，血糖、体重上升。','头昏、健忘，睡多了也累。'],
      good:['好学','记性好','心善','有贵人','重名声','心稳，做事有底线'],
      bad:['想多做少','依赖靠山','耳根软','慢热','顾虑多','心软容易吃亏'],
      do:['读书、考证、进修，把名分拿到手。','多拜访老师、前辈。','把经验写成文字或课。'],
      avoid:['什么都问人，自己不拿主意。','被人一夸就答应帮忙。','光计划不动手。']
    },
    '偏印':{
      ch:['心思往深里走，爱琢磨冷门的事。','话变少，喜欢一个人待着。','直觉变灵，也容易多疑。'],
      body:['胃口差、胃寒，吃不下东西。','想得多、睡得浅，神经衰弱。'],
      good:['悟性高','直觉准','能钻冷门','想得深','会独处','学偏门东西一学就会'],
      bad:['多疑','想太多','孤','钻牛角尖','不爱解释','闷在心里'],
      do:['学一门偏门技术或副业。','一个人把复杂的事想透。','把想出来的东西写下来。'],
      avoid:['把自己关起来不见人。','疑神疑鬼查岗。','闷着不说，让人猜。']
    }
  };

  /* ============ 小工具 ============ */
  function fmtP(v){ return (Math.round((v||0)*10)/10)+'%'; }
  function fact(l,v){ return '<li><b>'+l+'：</b>'+v+'</li>'; }
  function factList(a){ return '<ul class="plain-list detail-facts">'+a.join('')+'</ul>'; }
  function h4(t){ return '<h4>'+t+'</h4>'; }
  function h5(t){ return '<h5>'+t+'</h5>'; }
  function pick(a,i){ return a[((i%a.length)+a.length)%a.length]; }
  function take(arr,start,n){
    var o=[],seen={},len=arr.length,i=0;
    while(len>0 && o.length<n && i<len*3){
      var x=arr[(((start+i)%len)+len)%len]; i++;
      if(x&&!seen[x]){ seen[x]=1; o.push(x); }
    }
    return o;
  }
  function uniq(a){ var s={},o=[]; a.forEach(function(x){ if(x&&!s[x]){s[x]=1;o.push(x);} }); return o; }
  function sum(a){ return a.reduce(function(x,y){return x+(y||0);},0); }
  function toList(arr){ return arr.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join(''); }
  function ol(arr,cls){ return '<ol class="detail-ol '+cls+'">'+toList(arr)+'</ol>'; }
  function ul(arr,cls){ return '<ul class="plain-list '+cls+'">'+toList(arr)+'</ul>'; }
  function cleanJoin(a){ return a.map(function(x){ return String(x).replace(/[。；，、]+$/,''); }).join('；')+'。'; }

  function roleEl(c,role){
    var i=ELEMS.indexOf(c.de);
    var off={'比劫':0,'食伤':1,'财':2,'官杀':3,'印':4}[role];
    return ELEMS[(i+off+5)%5];
  }
  function starEl(c,star){
    for(var i=0;i<c.P.length;i++){
      if(c.P[i].ganGod===star) return C.STEM_EL[c.P[i].gan];
      for(var j=0;j<c.P[i].hidden.length;j++){ if(c.P[i].hidden[j].god===star) return C.STEM_EL[c.P[i].hidden[j].gan]; }
    }
    return '';
  }
  function yearMeta(c,y){
    var gz=H.gzOfYear(y), gan=gz.charAt(0), zhi=gz.charAt(1);
    return {y:y,gz:gz,gan:gan,zhi:zhi,god:C.tenGod(c.dg,gan),zhiGod:C.tenGod(c.dg,C.HIDDEN[zhi][0]),level:C.luckLevel(gan,zhi,c.fav)};
  }
  function yBetween(c,a,b){ var o=[]; for(var y=a;y<=b;y++) o.push(yearMeta(c,y)); return o; }
  function listym(arr){ return arr.map(function(m){ return m.y+' '+m.gz; }).join('、'); }
  function yearsWhere(c,fn,a,b,n){
    var o=[]; for(var y=a;y<=b;y++){ var m=yearMeta(c,y); if(fn(m)) o.push(m); if(o.length>=n) break; }
    return o;
  }
  function dsOf(c){ return (c.chart.yun&&c.chart.yun.dayuns)||[]; }

  /* ============ 地支关系 → 具体白话 ============ */
  function pairRel(a,b){
    if(!a||!b) return '';
    if(a===b) return '伏吟';
    if(ZC[a]===b) return '冲';
    if(ZH[a]===b) return '合';
    if(HAI[a]===b) return '害';
    for(var i=0;i<XINGP.length;i++){ var p=XINGP[i]; if((p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a)) return '刑'; }
    for(var t=0;t<TRINES.length;t++){ if(TRINES[t].indexOf(a)>=0&&TRINES[t].indexOf(b)>=0) return '三合'; }
    for(var u=0;u<HUI.length;u++){ if(HUI[u].indexOf(a)>=0&&HUI[u].indexOf(b)>=0) return '三会'; }
    return '';
  }
  var RELTXT={
    '冲':['冲年柱：老家、父母长辈的事生变，为此奔波。','冲月柱：工作平台、搭档或住处有变，换岗或搬家。','冲日支：感情、住地或合作起波折，聚少离多。','冲时柱：子女、晚辈或项目有变，走动频繁。'],
    '合':['合年柱：长辈、老家的事牵过来，能被照应，也被绊住。','合月柱：工作上有人搭手，合作机会多，注意分寸。','合日柱：感情、住处或合作上有缘分，有黏性。','合时柱：子女、晚辈或手头的项目牵住你。'],
    '刑':['刑年柱：老家、长辈的事较劲，容易话赶话。','刑月柱：和同事、搭档意见拧着来，文书多留心。','刑日柱：感情里互相较劲，住处或合作有小拉扯。','刑时柱：孩子、项目上的小事反复，别急。'],
    '害':['害年柱：长辈的事容易有隔阂，话不投机。','害月柱：同事、搭档之间容易有暗疙瘩。','害日柱：亲近的人容易有误会，别闷着。','害时柱：为孩子或项目反复操心。'],
    '三合':['三合年柱：与长辈、老家或旧圈子重新连上线。','三合月柱：事业上容易成事，团队资源聚拢。','三合日柱：感情或合作有进展，也容易被人牵着走。','三合时柱：子女、晚辈或副业有起色。'],
    '三会':['会年柱：老家、长辈的事凑到一块。','会月柱：同事、同行抱团，机会和人情一起来。','会日柱：感情、住处的事有了着落或变化。','会时柱：孩子、项目上有人搭手。'],
    '伏吟':['伏吟年柱：旧事重提，长辈那边的事重复一遍。','伏吟月柱：工作旧账或老问题回头，稳住别烦。','伏吟日柱：心里闷、旧情绪反复，别钻角尖。','伏吟时柱：孩子或项目反复，耐心处理。']
  };
  function relPhrases(c,zhi){
    var out=[];
    for(var i=0;i<4;i++){ var t=pairRel(zhi,c.P[i].zhi); if(t) out.push(RELTXT[t][i]); }
    return out;
  }

  /* ============ 底子 ============ */
  function basicsV19(c){
    var P=c.P,E=c.E,pct=c.pct;
    var favPct=sum(c.fav.map(function(e){ return pct[e]||0; }));
    var type='正格';
    if(!E.hasRoots&&(E.samePct||0)<20) type='从格';
    else if((E.samePct||0)>=88) type='从强／专旺格';
    var rootTxt=(E.roots&&E.roots.length)?('日主在地支有根：'+E.roots.join('、')+'，根气能托住自己。'):'日主在四柱地支没有本气根，根气薄，要借印星、比劫的力。';
    var hua=(P[1].gan&&GAN_HE[c.dg]===P[1].gan);
    var items=[];
    items.push(fact('四柱',P.map(function(p){ return p.gz+'（'+p.ganGod+'）'; }).join(' · ')+'。公历 '+esc(c.chart.solarText)+'，'+esc(c.chart.lunarText)+'。'));
    items.push(fact('命格',(type==='正格'?'正格 · ':type+' · ')+c.pattern.name+'。'+(type==='正格'?'从格不成立。':type+'，要看岁运是否顺势。')+(hua?'化气格有象，要看月令化不化得成。':'化气格不成立：日干'+c.dg+'与月干'+(P[1].gan||'—')+'不合。')+'外格不另取。'));
    items.push(fact('根气',rootTxt+'同类五行占 '+fmtP(pct[c.de])+'。'));
    items.push(fact('自身强弱',c.dg+c.de+'生于'+P[1].zhi+'月，'+E.label+'；同类干支合计 '+fmtP(E.samePct)+'，月令上是'+E.monthState+'地。'+(E.hasHelpStem?'天干有同党帮身。':'天干少帮手。')));
    items.push(fact('用神 / 忌神',c.fav.length?('用神：'+c.fav.join('、')+'；忌神：'+c.unfav.join('、')+'。用神就是能把命局扶正的那一行，忌神是让命局更偏的那一行。'):'原局喜忌不分明，看大运流年找平衡。'));
    items.push(fact('五行强弱',c.sorted.map(function(e){ return e+' '+fmtP(pct[e]); }).join(' · ')+'。'+c.topEl+'最旺，'+c.lowEl+'最弱；有利五行合计 '+fmtP(favPct)+'。'));
    items.push(fact('五行流通',(function(){
      var miss=ELEMS.filter(function(e){ return !pct[e]; });
      if(miss.length) return '命局缺 '+miss.join('、')+'，这条线在命里断了，要靠大运流年补。';
      var a=c.topEl,b=SHENG[a],d=SHENG[b];
      return '五行齐全。旺气从'+a+'起，'+a+'生'+b+'、'+b+'生'+d+'，一路接得住；最薄的一环是'+c.lowEl+'（'+fmtP(pct[c.lowEl])+'），补'+c.lowEl+'就能把链条接顺。';
    })()));
    items.push(fact('寒暖（调候）',(D.climate[P[1].zhi]||'')+'命局火 '+fmtP(pct['火'])+'、水 '+fmtP(pct['水'])+'。'+(pct['水']>=20?'水有力，寒暖有调，调候能用得上。':'水偏少，调候不足，要等运行水地方补。')));
    var level=favPct>=45?'上等':favPct>=25?'中上':'中平';
    var clean=(c.fav.length>0&&favPct>=25)?'偏清：用神有力':'偏浊：喜忌混杂，靠运来清';
    items.push(fact('格局层次',level+'（用神合计 '+fmtP(favPct)+'）。'+clean+'。'));
    items.push(fact('十神分布',c.topGods.map(function(g){ return g+'×'+(c.godCounts[g]||0); }).join('、')+'。'+(c.topGods[0]?'主调'+D.tenGods[c.topGods[0]].short+'。':'')));
    var rels=(c.chart.relations||[]).map(function(r){ return r.label; }).join('；')||'没有明显的刑冲合害';
    items.push(fact('冲合刑害',rels+'。冲=动，合=牵绊，害=内耗，刑=较劲。'+(rels==='没有明显的刑冲合害'?'格局安静。':'这些关系把吉凶放大，遇冲年要动，遇合年要看被什么绊住。')));
    var old=BD._compact_buildBasics?BD._compact_buildBasics(c):null;
    var hourHtml='';
    if(old&&old.html){ var i=old.html.indexOf('<h4>出生时辰'); if(i>=0) hourHtml=old.html.slice(i); }
    var v=(E.trend==='strong'?'底子很足':E.trend==='weak'?'底子偏弱':'底子比较匀')+'；'+(c.fav.length?('用神 '+c.fav.join('、')+'；忌神 '+c.unfav.join('、')+'。'):'喜忌不分明，顺着运走。');
    return {id:'basics',title:'底子',verdict:v,html:factList(items)+hourHtml};
  }

  /* ============ 性子 ============ */
  function buildCharacterV19(c){
    var good=[],bad=[],sg={},sb={};
    function ag(x){ if(x&&!sg[x]){sg[x]=1;good.push(x);} }
    function ab(x){ if(x&&!sb[x]){sb[x]=1;bad.push(x);} }
    c.topGods.forEach(function(g){ var b=GODB[g]; if(b){ b.good.forEach(ag); b.bad.forEach(ab); } });
    (c.prof.short||'').split('、').forEach(ag);
    (c.prof.shadow||'').split('、').forEach(ab);
    if(good.length<20||bad.length<20){
      GODS.forEach(function(g){ var b=GODB[g]; if(b){ b.good.forEach(ag); b.bad.forEach(ab); } });
    }
    var b=[], tg=c.topGods.join(',');
    if(/比肩|劫财/.test(tg)) b.push('遇事先自己扛，不爱求人');
    if(/食神|伤官/.test(tg)) b.push('有想法就直说，不爱绕弯');
    if(/正印|偏印/.test(tg)) b.push('先想后做，容易想多');
    if(/正财|偏财/.test(tg)) b.push('先看现实、先算账');
    if(/正官|七杀/.test(tg)) b.push('先看规矩、先担责任');
    var domains=[];
    c.topGods.forEach(function(g){ D.tenGods[g].domain.split('、').forEach(function(x){ if(domains.indexOf(x)<0) domains.push(x); }); });
    var hg=C.STEM_EL[c.P[3].gan], hGod=c.P[3].ganGod, hb=GODB[hGod]||GODB['比肩'];
    var boxes=[];
    boxes.push(fact('性格核心',c.prof.short+'。阴影：'+c.prof.shadow+'。命局底色：'+c.de+'，'+c.prof.image+'。'));
    boxes.push(fact('行为模式',b.length?b.join('；')+'。':'按自己的节奏来，不爱被人催。'));
    boxes.push(fact('擅长方向',(domains.slice(0,8).join('、')||'靠一门拿得出手的本事')+'。'));
    boxes.push(fact('生时的性子',hGod+'透在时干：'+D.tenGods[hGod].trait+'。亮点：'+hb.good.slice(0,3).join('、')+'；要防：'+hb.bad.slice(0,3).join('、')+'。'));
    boxes.push(fact('五行里的性子',c.de+'的人：'+c.prof.text));
    var h=factList(boxes);
    h+='<div class="trait-pair"><div class="trait-col"><h4>优点 · '+good.length+' 条</h4>'+ol(good,'detail-traits detail-good')+'</div><div class="trait-col"><h4>缺点 · '+bad.length+' 条</h4>'+ol(bad,'detail-traits detail-bad')+'</div></div>';
    var v=(c.prof.short||'')+'；短板：'+(c.prof.shadow||'')+'。'+hGod+'透时干：'+(D.tenGods[hGod].trait||'')+'。';
    return {id:'character',title:'性子',verdict:v,html:h};
  }

  /* ============ 家里与早年 ============ */
  function buildHomeV19(c){
    var P=c.P;
    var fg=P[0].ganGod||'比肩', mg=P[1].ganGod||'比肩';
    var fb=GODB[fg]||GODB['比肩'], mb=GODB[mg]||GODB['比肩'];
    var fa=starEl(c,'偏财')||starEl(c,'正财')||roleEl(c,'财');
    var mo=starEl(c,'正印')||starEl(c,'偏印')||roleEl(c,'印');
    function withElem(bank,el){
      var g=bank.good.slice(0), b=bank.bad.slice(0);
      if(ELEM_TRAIT[el]){ g.push(ELEM_TRAIT[el].good); b.push(ELEM_TRAIT[el].bad); }
      return {good:uniq(g),bad:uniq(b)};
    }
    var F=withElem(fb,fa), M=withElem(mb,mo);
    var h='';
    h+=factList([
      fact('父亲',(D.elements[fa]?D.elements[fa].tcm.split('、').slice(0,2).join('、'):'')+'这一路。年干'+fg+'：'+D.tenGods[fg].trait+'。性格底色：'+fb.good.slice(0,2).join('、')+'；毛病：'+fb.bad.slice(0,2).join('、')+'。'),
      fact('母亲',(D.elements[mo]?D.elements[mo].tcm.split('、').slice(0,2).join('、'):'')+'这一路。月干'+mg+'：'+D.tenGods[mg].trait+'。性格底色：'+mb.good.slice(0,2).join('、')+'；毛病：'+mb.bad.slice(0,2).join('、')+'。')
    ]);
    h+='<div class="trait-pair parent-trait-pair">';
    h+='<div class="trait-col"><h4>父亲 · 优点 '+F.good.length+' 条</h4>'+ol(F.good,'detail-traits')+'<h4>父亲 · 缺点 '+F.bad.length+' 条</h4>'+ol(F.bad,'detail-traits')+'</div>';
    h+='<div class="trait-col"><h4>母亲 · 优点 '+M.good.length+' 条</h4>'+ol(M.good,'detail-traits')+'<h4>母亲 · 缺点 '+M.bad.length+' 条</h4>'+ol(M.bad,'detail-traits')+'</div>';
    h+='</div>';
    var ds=dsOf(c), early=ds[0];
    var rels=(c.chart.relations||[]).filter(function(r){ return r.i===2||r.j===2; });
    var hasHai=rels.some(function(r){ return r.type==='害'; });
    var hasChong=rels.some(function(r){ return r.type==='冲'; });
    var twins=0; c.godCounts['比肩']=(c.godCounts['比肩']||0); twins=(c.godCounts['比肩']||0)+(c.godCounts['劫财']||0);
    var items=[];
    items.push(fact('早年与成长','年柱 '+P[0].gz+'、月柱 '+P[1].gz+'。'+(early?('少年 '+early.startAge+'–'+early.endAge+'岁 '+early.ganzhi+'（'+early.startYear+'–'+early.endYear+'），'+early.level+'。'):'')+(P[1].ganGod==='正印'||P[1].ganGod==='偏印'?'月令带印：小时候家里重读书、讲规矩。':P[1].ganGod==='七杀'||P[1].ganGod==='正官'?'月令带官杀：小时候管得严，规矩多。':'')+(hasChong?'年月相冲：早年搬过家或换过环境，心里记着。':'')));
    items.push(fact('同辈 · 兄弟姐妹',(twins>=2?'比劫共 '+twins+' 处：同辈缘厚，朋友多，也容易为朋友岔神。':twins===1?'比劫 1 处：缘分不薄不厚，各过各的，关键时能搭把手。':'比劫不见：同辈缘淡，凡事靠自己。')+(twins>=2&&hasChong?'有冲，容易为钱或家事起争执。':'')));
    items.push(fact('六亲助力',(c.fav.indexOf(roleEl(c,'印'))>=0?'长辈、老师、平台能帮上，但主要还靠自己。':'长辈能帮的有限，主要靠自己。')+(c.fav.indexOf(roleEl(c,'财'))>=0?'父辈或家里在钱上也能托你一把。':'')));
    items.push(fact('家庭矛盾','焦点：父母插手、钱怎么花、孩子怎么带。做法：夫妻先定口径，再跟两边父母说；钱和住处早讲清。'+(hasHai?'月日相害：越亲越容易较真，话软一点。':'')));
    var hg=c.P[3].ganGod;
    var HTEXT={正印:'时干透正印：父母对你操心多，管得细，到晚年更黏。',偏印:'时干透偏印：父母照顾得偏，心事多，关系近里带一点疏。',正财:'时干透正财：父母在钱上帮过你，也容易为钱跟你计较。',偏财:'时干透偏财：父母手头活络，给过你支持，账目要早分清。',七杀:'时干透七杀：父母管得严，年轻时想离家，成年后反倒服他们的硬气。',正官:'时干透正官：父母讲规矩、要面子，对你要求正，少有松口。',食神:'时干透食神：父母嘴上不饶人，心里疼你，家里有口福。',伤官:'时干透伤官：父母说话冲，意见多，容易为你的选择起争执。',比肩:'时干透比肩：父母之间容易较劲，家里有同辈帮衬。',劫财:'时干透劫财：父母肯为你花力，也容易替你做主、越帮越忙。'};
    items.push(fact('生时对父母','时柱 '+P[3].gz+'，时干 '+hg+'。'+(HTEXT[hg]||'')));
    h+=factList(items);
    var v='父母能帮，但帮不到底；越亲，越要把钱和边界讲清楚。'+((fg==='七杀'||fg==='正官')?'父母管得严，小时候规矩多。':'');
    return {id:'home',title:'家里与早年',verdict:v,html:h};
  }

  /* ============ 身体 ============ */
  function buildHealthV19(c){
    var P=c.P, pct=c.pct, low=c.lowEl, top=c.topEl, by=yearMeta;
    function tcm(el){ return D.elements[el]?D.elements[el].tcm.split('、').slice(0,3).join('、'):'—'; }
    var fa=starEl(c,'偏财')||starEl(c,'正财')||roleEl(c,'财'), mo=starEl(c,'正印')||starEl(c,'偏印')||roleEl(c,'印');
    var sp=(c.chart.isMale?['正财','偏财']:['正官','七杀']);
    var spEl=starEl(c,sp[0])||starEl(c,sp[1])||roleEl(c,c.chart.isMale?'财':'官杀');
    var chEl=C.STEM_EL[P[3].gan]||C.BRANCH_EL[P[3].zhi];
    function goodOf(name,el,why){
      var fav=c.fav.indexOf(el)>=0, unf=c.unfav.indexOf(el)>=0;
      return '<li><b>'+name+' · 好：</b>'+el+'属'+(D.elements[el].season||'')+'，'+why+'看'+tcm(el)+'。'+(fav?el+'是你的用神，这一块底子硬，恢复快。':unf?el+'是你的忌神，底子薄，胜在平时会养。':'不偏不倚，靠后天习惯撑住。')+'</li>';
    }
    function badOf(name,el){
      return '<li><b>'+name+' · 坏：</b>'+el+'受冲、过旺或遇克泄时，'+tcm(el)+'最先出信号，别硬拖。</li>';
    }
    function attOf(name,el){
      return '<li><b>'+name+' · 要注意：</b>'+(D.elements[el].note||(el+'这一路要按季节起居调养。'))+'</li>';
    }
    var h='<h4>自己和六亲的身体 · 好、坏、要注意</h4><ul class="plain-list detail-facts">';
    h+='<li><b>自己 · 好：</b>'+(c.E.hasRoots?'日主有根，底子不薄；'+low+'虽弱，也还有同类相助，小病恢复得快。':'底子偏薄，胜在懂得借力：最弱一行是'+low+'（'+fmtP(pct[low])+'），靠作息和运动补，恢复不算慢。')+'</li>';
    h+='<li><b>自己 · 坏：</b>'+top+'最旺（'+fmtP(pct[top])+'）：'+tcm(top)+'容易一直绷着。</li>';
    h+='<li><b>自己 · 要注意：</b>'+(D.elements[low].note||'')+'命局正冲偏多时先稳作息。'+(hasRel(c,'害')?'命带害，旧毛病容易在压力大时反复。':'')+'</li>';
    h+=goodOf('配偶',spEl,'配偶星在命里的落点'); h+=badOf('配偶',spEl); h+=attOf('配偶',spEl);
    h+=goodOf('子女',chEl,'时柱藏干的主气'); h+=badOf('子女',chEl); h+=attOf('子女',chEl);
    h+=goodOf('父亲',fa,'父星落点'); h+=badOf('父亲',fa); h+=attOf('父亲',fa);
    h+=goodOf('母亲',mo,'母星落点'); h+=badOf('母亲',mo); h+=attOf('母亲',mo);
    h+='<li><b>全家 · 提醒：</b>命理推断只作体检重点提示，不舒服就就医，体检报告听医生的。</li></ul>';
    function hasRel(c,t){ return (c.chart.relations||[]).some(function(r){ return r.type===t; }); }
    var nowY=new Date().getFullYear(), from=nowY+1, yEnd=Math.max(nowY+10,(dsOf(c).length?dsOf(c)[dsOf(c).length-1].endYear:nowY+10));
    var items=[];
    items.push(fact('五行短板',top+'旺、'+low+'弱：'+low+'这一路（'+tcm(low)+'）是重点；'+top+'（'+tcm(top)+'）也不要一直绷着。'));
    items.push(fact('命局里的关系',(c.chart.relations||[]).filter(function(r){return r.type==='冲'||r.type==='刑'||r.type==='害';}).map(function(r){return r.label;}).join('；')||'原局没有大冲大刑，规律作息即可。'));
    items.push(fact('这个时辰的身体','时柱 '+P[3].gz+' 属'+chEl+'：'+tcm(chEl)+'要多照顾。'));
    items.push(fact('重点体检年','重点看 '+tcm(low)+'。这些年份做一次系统体检：'+listym(yearsWhere(c,function(m){ return m.level==='慎'||C.BRANCH_EL[m.zhi]===low; },from,yEnd,5))+'。'));
    items.push(fact('容易反复的年','逢 '+low+' 受克、'+top+' 过旺的年份，旧毛病容易回头：'+listym(yearsWhere(c,function(m){ return C.BRANCH_EL[m.zhi]===low||C.BRANCH_EL[m.zhi]===top; },from,yEnd,5))+'。'));
    items.push(fact('外伤 / 意外','要防冲撞、磕碰的年份：'+listym(yearsWhere(c,function(m){ return m.god==='七杀'||m.level==='慎'; },from,yEnd,5))+'；开车、运动不逞强。'));
    items.push(fact('压力峰值','心里装事、睡不着的年份：'+listym(yearsWhere(c,function(m){ return m.level==='慎'||m.god==='偏印'||m.god==='七杀'; },from,yEnd,5))+'；压力大的时候先睡觉再决定。'));
    var range=(c.E.trend==='strong'?'约 78–90 岁':c.E.trend==='weak'?'约 72–86 岁':'约 76–88 岁');
    items.push(fact('寿命取象','按传统寿元取象：'+range+'；关键节点 '+listym(yearsWhere(c,function(m){ return m.level==='慎'; },from,yEnd,5))+'。这是命理推断，不是医学结论。'));
    items.push(fact('居家调养','先把采光、通风、睡眠、运动做好；'+(c.fav.length?('多往'+D.elements[c.fav[0]].dir+'，'):'')+'少堆杂物，卧室别放太多东西。'));
    h+=factList(items);
    var hv=low+'最弱（'+fmtP(pct[low])+'）：'+tcm(low)+'先受累；'+top+'最旺（'+fmtP(pct[top])+'）：'+tcm(top)+'不要一直绷着。';
    return {id:'health',title:'身体',verdict:hv,html:h};
  }

  /* ============ 子女 ============ */
  function buildChildrenV19(c){
    var P=c.P;
    var cg=c.chart.isMale?['正官','七杀']:['食神','伤官'];
    var cn=(c.godCounts[cg[0]]||0)+(c.godCounts[cg[1]]||0);
    var hourGod=P[3].mainGod||P[3].ganGod, hb=GODB[hourGod]||GODB['比肩'];
    var hEl=C.BRANCH_EL[P[3].zhi], tcm=(D.elements[hEl]?D.elements[hEl].tcm.split('、').slice(0,2).join('、'):'—');
    var hourFav=c.fav.indexOf(hEl)>=0;
    var nTxt=cn===0?'0–1 个，缘分晚，急不来':cn<=1?'1 个左右':cn<=3?'1–2 个':'2–3 个，缘分厚';
    var items=[];
    items.push(fact('子女缘分',(c.chart.isMale?'男命以官杀为子女星：':'女命以食伤为子女星：')+cg[0]+'、'+cg[1]+'在命里共 '+cn+' 处。命理倾向 '+nTxt+'。'));
    items.push(fact('子女星落在哪',(function(){ var a=[]; P.forEach(function(p,i){ if(cg.indexOf(p.ganGod)>=0) a.push(['年柱','月柱','日柱','时柱'][i]+'天干'+p.ganGod); p.hidden.forEach(function(x){ if(cg.indexOf(x.god)>=0) a.push(['年柱','月柱','日柱','时柱'][i]+'藏'+x.god); }); }); return a.length?a.join('、')+'。':'四柱不见子女星，缘分来得晚。'; })()));
    items.push(fact('子女性格','时柱 '+P[3].gz+'，时支主气 '+hourGod+'：'+D.tenGods[hourGod].trait+'。孩子随你：'+hb.good.slice(0,3).join('、')+'；也要防：'+hb.bad.slice(0,3).join('、')+'。'));
    items.push(fact('子女成就预期',(hourFav?('时支'+hEl+'属用神：孩子长大后更有出息，能走自己的路，晚年能靠上。'):('时支'+hEl+'属忌神：孩子自己有主见，成器要靠自己走稳，你少替他拿主意。'))+(cn>=2?'子女星多，孩子之间也能互相帮衬。':'子女缘不重，贵精不贵多。')));
    items.push(fact('子女宫',(function(){ var rels=(c.chart.relations||[]).filter(function(r){ return r.i===3||r.j===3; }); return '时柱 '+P[3].gz+' 是子女宫。'+(rels.length?('与时柱有关的：'+rels.map(function(r){ return r.label; }).join('；')+'。').replace('时支','子女宫'):'子女宫安静，没有大冲大合。'); })()));
    items.push(fact('孩子身体','时柱属'+hEl+'：'+tcm+'要多留意；换季、作息乱时先看小信号，别乱补。'));
    var nowY=new Date().getFullYear(), from=nowY+1, yEnd=Math.max(nowY+16,(dsOf(c).length?dsOf(c)[dsOf(c).length-1].endYear:nowY+16));
    items.push(fact('生育时机','按盘看：'+((c.chart.relations||[]).some(function(r){return r.type==='冲'&&(r.i===3||r.j===3);})?'子女宫被冲，生育这道关要多走一步；':'风险偏低；')+'产检别省。参考年：'+listym(yearsWhere(c,function(m){ return (m.level==='吉'&&cg.indexOf(m.god)>=0)||(m.level==='吉'&&C.BRANCH_EL[m.zhi]===hEl); },from,yEnd,5))+'。'));
    items.push(fact('和孩子的相处',(hourFav?'你能帮孩子托一把，但别替他做主。':'孩子的事让他自己拿主意，你少操心。')+'时支藏干里还有'+P[3].hidden.map(function(h){ return h.god; }).join('、')+'，孩子身上也带这些性子。'));
    var h=factList(items);
    var v='子女缘 '+nTxt+'；孩子随你：'+hb.good.slice(0,2).join('、')+'。'+(hourFav?'按时支去处，孩子更有出息。':'孩子的事让他自己闯。');
    return {id:'children',title:'子女',verdict:v,html:h};
  }

  /* ============ 大运 ============ */
  function buildDayunV19(c){
    var ds=dsOf(c), nowY=new Date().getFullYear(), cur=null;
    var h=['<div class="d19-legend">十年一步。每一步单写：干支、十神、吉凶、性格变化 3 条、身体 2 条、运支与命局的刑冲合害、行动优劣、宜做什么与忌做什么。</div>'];
    ds.forEach(function(d){
      if(d.startYear<=nowY&&nowY<=d.endYear) cur=d;
      var gb=GODB[d.ganGod]||GODB['比肩'];
      var zb=GODB[d.zhiGod]||GODB['比肩'];
      var i=d.index||0;
      var chg=take(uniq(gb.ch.concat(zb.ch)),i,3);
      var body=take(uniq(gb.body.concat(zb.body)),i,2);
      var good=take(uniq(gb.good.concat(zb.good)),i,3);
      var bad=take(uniq(gb.bad.concat(zb.bad)),i,3);
      var dos=take(uniq(gb.do.concat(zb.do)),i,2);
      var avoids=take(uniq(gb.avoid.concat(zb.avoid)),i,2);
      var rp=relPhrases(c,d.zhi);
      var el=C.BRANCH_EL[d.zhi];
      var open=(d.startYear<=nowY&&nowY<=d.endYear)?' open':'';
      var hh='';
      hh+='<details class="detail-run d19-run"'+open+' data-dy="'+d.index+'">';
      hh+='<summary><span class="dr-age">'+d.startAge+'–'+d.endAge+'岁 <i class="dr-yrs">'+d.startYear+'–'+d.endYear+'</i></span><span class="dr-gz">'+d.ganzhi+'</span><span class="dr-god">'+d.ganGod+' · '+d.zhiGod+'</span><span class="dr-lv lv-'+d.level+'">'+d.level+'</span></summary>';
      hh+='<div class="detail-runbody d19-body">';
      hh+='<p class="d19-lede">'+d.startAge+'–'+d.endAge+'岁，'+d.startYear+'–'+d.endYear+'年，'+d.ganzhi+'运：天干'+d.ganGod+'（'+D.tenGods[d.ganGod].short+'），地支'+d.zhi+'藏'+d.zhiGod+'。运支'+d.zhi+'与命局：'+(rp.length?rp.join(''):'没有明显的刑冲合害，这一步偏静。')+'</p>';
      hh+='<div class="d19-pair">';
      hh+='<div class="d19-col">'+h5('性格变化 · '+chg.length+' 条')+ol(chg,'detail-traits detail-change')+'</div>';
      hh+='<div class="d19-col">'+h5('身体情况 · '+body.length+' 条')+ul(body,'detail-health')+'</div>';
      hh+='</div>';
      hh+='<div class="detail-adv-block"><h5>行动与思维优劣</h5><ul class="plain-list detail-adv"><li><b>优</b> '+esc(cleanJoin(good))+'</li><li><b>劣</b> '+esc(cleanJoin(bad))+'</li></ul></div>';
      hh+='<div class="detail-adv-block"><h5>适宜与忌讳</h5><ul class="plain-list detail-adv"><li><b>宜</b> '+esc(cleanJoin(dos))+'</li><li><b>忌</b> '+esc(cleanJoin(avoids))+'</li></ul></div>';
      hh+='</div></details>';
      h.push(hh);
    });
    var dv=cur?('当前 '+cur.startAge+'–'+cur.endAge+'岁 '+cur.ganzhi+'（'+cur.startYear+'–'+cur.endYear+'），'+cur.level+'；'+GODTAG[cur.ganGod]+'。'):'每步十年：性格、身体、行动、宜忌。';
    return {id:'dayun',title:'大运',verdict:dv,html:h.join('')};
  }

  /* ============ 流年 ============ */
  function stageLine(y,birthYear){
    var a=y-birthYear+1;
    var s;
    if(a<7) s='幼年这一段，脾气和胆子在家里成形。';
    else if(a<13) s='童年这一段，开始爱比较、要面子。';
    else if(a<19) s='少年这一段，有自己的主意，不爱被管。';
    else if(a<26) s='青年这一段，想离开家的管束，心里在算前途。';
    else if(a<33) s='要定工作和落脚点了，心里在算长远的账。';
    else if(a<41) s='压力最集中：上面要顾家，下面要扛事。';
    else if(a<51) s='比较心明显，想证明自己，容易想换岗。';
    else if(a<61) s='身体和家里的诉求上来，想收一收、稳一稳。';
    else if(a<71) s='从台前退下来，心态和身体都在调。';
    else if(a<81) s='更看重健康、子孙，也容易怀旧。';
    else s='求清静，少管闲事。';
    return '（'+a+'岁）'+s;
  }
  function buildAnnualV19(c){
    var ds=dsOf(c), nowY=new Date().getFullYear();
    var h=['<div class="d19-legend">100 年逐年单排。每一年：干支、十神、吉凶、性格变化 3 条、身体 2 条、流年与命局的冲合刑害、行动优劣、宜做什么与忌做什么。点开年份看全文。</div>'];
    ds.forEach(function(d){
      if(!d.startYear) return;
      var open=(d.startYear<=nowY&&nowY<=d.endYear)?' open':'';
      var block='<details class="detail-run detail-yeargroup d19-yeargroup"'+open+'><summary><span class="dr-age">'+d.startYear+'–'+d.endYear+' <i class="dr-yrs">'+d.ganzhi+'运</i></span><span class="dr-god">'+d.ganGod+' · '+d.zhiGod+'</span><span class="dr-lv lv-'+d.level+'">'+d.level+'</span></summary><div class="detail-runbody d19-years">';
      for(var y=d.startYear; y<=d.endYear; y++){
        var m=yearMeta(c,y);
        var gb=GODB[m.god]||GODB['比肩'];
        var age=y-c.chart.birthYear+1;
        var zb=GODB[m.zhiGod]||GODB['比肩'];
        var chg=take(uniq(gb.ch.concat(zb.ch)),y,2);
        chg.push(stageLine(y,c.chart.birthYear));
        var el=C.BRANCH_EL[m.zhi];
        var tcm=D.elements[el]?D.elements[el].tcm.split('、').slice(0,2).join('、'):'';
        var body=take(uniq(gb.body.concat(zb.body)),y,1);
        body.push(m.gz+'年'+el+'气当值：'+tcm+(c.fav.indexOf(el)>=0?'得助，旧毛病轻些，仍按节奏调养。':'受压，要多留意。'));
        var rp=relPhrases(c,m.zhi);
        var good=take(uniq(gb.good.concat(zb.good)),y,3);
        var bad=take(uniq(gb.bad.concat(zb.bad)),y,3);
        var dos=take(uniq(gb.do.concat(zb.do)),y,2);
        var avoids=take(uniq(gb.avoid.concat(zb.avoid)),y,2);
        var lvTxt=m.level==='吉'?'为吉：可进，宜主动出手。':m.level==='慎'?'为慎：宜守，先收住阵脚。':'平平：稳中求进。';
        block+='<details class="detail-year d19-year" data-year="'+y+'"'+(y===nowY?' open':'')+'>';
        block+='<summary><span class="dy-year">'+y+'</span><span class="dy-gz">'+m.gz+'</span><span class="dy-god">'+m.god+'</span><span class="dr-lv lv-'+m.level+'">'+m.level+'</span>'+(y===nowY?'<span class="dy-now">今年</span>':'')+'</summary>';
        block+='<div class="detail-yearbody d19-yearbody">';
        block+='<p class="d19-lede">'+y+' '+m.gz+'，'+age+'岁，'+m.god+'当值（'+D.tenGods[m.god].short+'），'+lvTxt+(rp.length?('流年地支'+m.zhi+'：'+rp.join('')):'流年地支与命局没有冲合刑害。')+'</p>';
        block+=h5('性格变化 · '+chg.length+' 条')+ol(chg,'detail-traits detail-change');
        block+=h5('身体情况 · '+body.length+' 条')+ul(body,'detail-health');
        block+='<div class="detail-adv-block"><h5>行动与思维优劣</h5><ul class="plain-list detail-adv"><li><b>优</b> '+esc(cleanJoin(good))+'</li><li><b>劣</b> '+esc(cleanJoin(bad))+'</li></ul></div>';
        block+='<div class="detail-adv-block"><h5>适宜与忌讳</h5><ul class="plain-list detail-adv"><li><b>宜</b> '+esc(cleanJoin(dos))+'</li><li><b>忌</b> '+esc(cleanJoin(avoids))+'</li></ul></div>';
        block+='</div></details>';
      }
      block+='</div></details>';
      h.push(block);
    });
    var ym=yearMeta(c,nowY);
    var av=nowY+' '+ym.gz+'：'+ym.god+'年，'+(ym.level==='吉'?'可进':ym.level==='慎'?'先守':'求稳')+'；'+GODB[ym.god].ch[0];
    return {id:'annual',title:'流年',verdict:av,html:h.join('')};
  }

  /* ============ 非重写段的文字清洗 ============ */
  var REPL=[
    ['，不等于必离。','。'],
    ['只作倾向，不是现实数量。','。命理倾向，落到现实看各人选择。'],
    ['只作重点筛查提示。',''],
    ['不是医学判断，也不是保证。','属命理推断。'],
    ['这是倾向，不是诊断；',''],
    ['婚灾概率：中低','关系波动：偏低'],
    ['婚灾概率：中高','关系波动：偏高'],
    ['离婚可能性：中低','分开的风险：偏低'],
    ['离婚可能性：中等偏高','分开的风险：偏高'],
    ['按盘看风险中低；','按盘看：风险偏低；']
    ,['复婚可能性：','复婚：']
  ];
  function polish(html){ REPL.forEach(function(p){ html=html.split(p[0]).join(p[1]); }); return html.replace(/。。+/g,'。').replace(/；。/g,'。').replace(/，。/g,'。'); }

  /* ============ 总装 ============ */
  var prevBuild=BD.buildDetail;
  BD.buildDetail=function(chart){
    var res=prevBuild(chart);
    var c=BD._ctx(chart);
    var out=res.sections||[];
    var map={};
    out.forEach(function(s){ map[s.id]=s; });
    var repl={
      basics:basicsV19(c),
      character:buildCharacterV19(c),
      home:buildHomeV19(c),
      children:buildChildrenV19(c),
      health:buildHealthV19(c),
      dayun:buildDayunV19(c),
      annual:buildAnnualV19(c)
    };
    for(var id in repl){
      var s=repl[id];
      if(map[id]){ map[id].verdict=s.verdict; map[id].html=s.html; }
    }
    out.forEach(function(s){
      if(!repl[s.id]) s.html=polish(s.html||'');
      else s.html=(s.html||'').replace(/。。+/g,'。').replace(/；。/g,'。').replace(/，。/g,'。').replace(/：。/g,'：');
    });
    res.sections=out;
    res.v19=true;
    return res;
  };
  global.BaziDetailV19={version:'19', built:true};
})(typeof window!=='undefined'?window:globalThis);
