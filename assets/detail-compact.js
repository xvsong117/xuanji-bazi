(function(global){
  'use strict';
  var C=global.BaziCore, D=global.BAZI_DATA, BD=global.BaziDetail, H=BD._helpers;
  var esc=H.esc, fmtPct=H.fmtPct, roleOf=H.roleOf, flowRel=H.flowRel, gzOfYear=H.gzOfYear;
  var ELEMS=['木','火','土','金','水'];
  var GOD_ORDER=['比肩','劫财','食神','伤官','正财','偏财','正官','七杀','正印','偏印'];
  var PEACH={申:'酉',子:'酉',辰:'酉',寅:'卯',午:'卯',戌:'卯',巳:'午',酉:'午',丑:'午',亥:'子',卯:'子',未:'子'};
  var GAN_HE={甲:'己',己:'甲',乙:'庚',庚:'乙',丙:'辛',辛:'丙',丁:'壬',壬:'丁',戊:'癸',癸:'戊'};
  var CN_NO=['一','二','三','四','五','六','七','八','九','十','十一','十二'];
  var ROLE_PLAIN={比劫:'同辈',食伤:'才华',财:'钱',官杀:'压力',印:'学习/靠山'};
  var SHORT_GOOD={
    '比肩':['有主见','能自己扛','讲义气','肯下苦功','不服输'],
    '劫财':['敢冲','够朋友','行动快','遇事能顶','心热'],
    '食神':['有才艺','心态宽','有口福','做事有耐性','靠作品说话'],
    '伤官':['脑子快','口才好','有创意','敢说真话','学得快'],
    '正财':['务实','会算账','能存钱','顾家','做事有交代'],
    '偏财':['人缘好','会抓机会','脑子活','大方','善谈'],
    '正官':['守规矩','有责任','重名声','有领导缘','做事有条理'],
    '七杀':['有魄力','抗压强','敢打硬仗','执行快','有威严'],
    '正印':['好学','记性好','心善','有贵人','重名声'],
    '偏印':['悟性高','直觉准','能钻冷门','想得深','会独处']
  };
  var SHORT_BAD={
    '比肩':['太倔','好胜','听不进劝','不肯示弱','爱比较'],
    '劫财':['冲动','花钱松','义气误事','爱争','不服管'],
    '食神':['贪舒服','慢吞吞','爱拖延','只挑喜欢的','不想担责'],
    '伤官':['傲气','嘴太快','不服管','爱顶撞','情绪外露'],
    '正财':['计较小钱','怕变动','太求稳','缺冒险','为钱累'],
    '偏财':['花钱快','贪快','容易分心','爱投机','人情账多'],
    '正官':['太在意评价','怕犯错','压力大','容易拧巴','不敢破局'],
    '七杀':['脾气急','防备心重','树敌','硬撑','容易上火'],
    '正印':['想多做少','依赖靠山','耳根软','慢热','顾虑多'],
    '偏印':['多疑','想太多','孤','钻牛角尖','不爱解释']
  };
  var PARENT_GOOD={
    father:['能扛事','讲信用','顾家','能吃苦','关键时护家'],
    mother:['心细','护孩子','能忍','会过日子','心软']
  };
  var PARENT_BAD={
    father:['脾气硬','好面子','话太直','报喜不报忧','省过头'],
    mother:['操心多','想太多','管太细','舍不得自己','生气不说']
  };
  var ELEMWORD={木:'心软念旧',火:'热心爽快',土:'实在能扛',金:'讲原则',水:'脑子活'};
  var YEAR_TAG={'比肩':'同路年','劫财':'分账年','食神':'作品年','伤官':'锋芒年','正财':'进账年','偏财':'机会年','正官':'名分年','七杀':'硬仗年','正印':'证书年','偏印':'钻研年'};

  function factList(items){ return '<ul class="plain-list detail-facts">'+items.join('')+'</ul>'; }
  function fact(label,val){ return '<li><b>'+label+'：</b>'+val+'</li>'; }
  function h3(t){ return '<h3>'+t+'</h3>'; }
  function h4(t){ return '<h4>'+t+'</h4>'; }
  function ulShort(arr){ return '<ul class="plain-list detail-facts"><li>'+arr.join('</li><li>')+'</li></ul>'; }
  function uniq(a){ var out=[],s={}; a.forEach(function(x){ if(x&&!s[x]){s[x]=1;out.push(x);} }); return out; }
  function sum(a){ return a.reduce(function(x,y){return x+y;},0); }
  function starElem(c,star){
    for(var i=0;i<c.P.length;i++){
      if(c.P[i].ganGod===star) return C.STEM_EL[c.P[i].gan];
      for(var j=0;j<c.P[i].hidden.length;j++){ if(c.P[i].hidden[j].god===star) return C.STEM_EL[c.P[i].hidden[j].gan]; }
    }
    return '';
  }
  function roleElem(c,role){
    var i=ELEMS.indexOf(c.de);
    if(role==='财') return ELEMS[(i+2)%5]; if(role==='印') return ELEMS[(i+4)%5]; if(role==='官杀') return ELEMS[(i+3)%5]; if(role==='食伤') return ELEMS[(i+1)%5]; return c.de;
  }
  function yearMeta(c,y){
    var gz=gzOfYear(y), gan=gz.charAt(0), zhi=gz.charAt(1);
    var rel=[]; ['年','月','日','时'].forEach(function(lab,i){ var rr=flowRel(zhi,c.P[i].zhi); if(rr) rel.push(lab+rr); });
    return {y:y,gz:gz,gan:gan,zhi:zhi,god:C.tenGod(c.dg,gan),zhiGod:C.tenGod(c.dg,C.HIDDEN[zhi][0]),level:C.luckLevel(gan,zhi,c.fav),rel:rel};
  }
  function yearsWhere(c,pred,from,to,max){ var out=[]; for(var y=from;y<=to;y++){ var m=yearMeta(c,y); if(pred(m)){ out.push(m.y+' '+m.gz); if(out.length>=max) break; } } return out; }
  function listym(x,empty){ return x.length?x.join('、'):(empty||'这二十年没有特别集中的年份。'); }
  function dsOf(c){ return c.chart.yun.dayuns||[]; }

  function buildBasics(c){
    var P=c.P, E=c.E, pct=c.pct, top=c.topGods, prof=c.prof;
    var roots=(E.roots||[]).join('、')||'无根';
    var type='正格';
    if(!E.hasRoots&&(E.samePct||0)<20) type='从格（待复核）';
    else if((E.samePct||0)>=88) type='从强／专旺格（待复核）';
    var hua=(P[1].gan&&GAN_HE[c.dg]===P[1].gan);
    var fromTxt=type==='正格'?('从格：不成立——日主有根（'+roots+'），不能从。'):(type+'。');
    var huaTxt=hua?'化气格：日干与月干相合，有化气之象，需细看。':'化气格：不成立——日干'+c.dg+'与月干'+(P[1].gan||'—')+'不合。';
    var wai='外格：不另取。';
    var favRoles=c.fav.map(function(e){return e+'（'+ROLE_PLAIN[roleOf(e,c.de)]+'）';}).join('、');
    var unfRoles=c.unfav.map(function(e){return e+'（'+ROLE_PLAIN[roleOf(e,c.de)]+'）';}).join('、');
    var favPct=sum(c.fav.map(function(e){return pct[e]||0;}));
    var level=favPct>=45?'上等':favPct>=25?'中上':'中平';
    var sortedStr=c.sorted.map(function(e){return e+' '+fmtPct(pct[e]);}).join(' · ');
    var hasFire=P.some(function(p){return C.STEM_EL[p.gan]==='火';})||P.some(function(p){return p.hidden.some(function(h){return C.STEM_EL[h.gan]==='火';});});
    var gods=top.map(function(g){return g+'×'+(c.godCounts[g]||0);}).join('、');
    var rels=(c.chart.relations||[]).map(function(r){return r.label;}).join('；')||'没有明显的刑冲合害';
    var items=[];
    items.push(fact('原局格局定性', type+' · '+c.pattern.name+'。'+fromTxt+huaTxt+wai));
    items.push(fact('用神与忌神', '帮你：'+favRoles+'。拖你：'+unfRoles+'。首取 '+c.fav[0]+'。'));
    items.push(fact('五行旺衰与流通', sortedStr+'。'+c.topEl+'最旺，'+c.lowEl+'最弱。最旺占 '+fmtPct(pct[c.topEl])+'，最弱只有 '+fmtPct(pct[c.lowEl])+'；喜用合计 '+fmtPct(favPct)+'。'));
    items.push(fact('日主强弱与根气', c.dg+c.de+'，生'+P[1].zhi+'月，'+(E.trend==='strong'?'身旺':E.trend==='weak'?'身弱':'中和')+'；根在 '+roots+'；同类 '+fmtPct(E.samePct)+'。'+(E.hasRoots?'有根，底气足。':'根浅，先借力。')));
    items.push(fact('命局清浊与层次', level+'（'+fmtPct(favPct)+'）。清在方向清楚：用 '+c.fav.join('、')+'；浊在 '+(c.unfav.join('、')||'忌神')+' 太重，容易用错力。'));
    items.push(fact('调候用神是否得力', '按节气：'+D.climate[P[1].zhi]+' 原局火 '+fmtPct(pct['火'])+'、水 '+fmtPct(pct['水'])+'。'+(hasFire?'有火，'+(pct['火']<15?'但火力偏轻，需行运补。':'有力度。'):'火不见，调候不够，只能靠运。')));
    items.push(fact('十神组合的吉凶倾向', '最重：'+gods+'。'+(top[0]?'主调 '+D.tenGods[top[0]].trait+'。':'')+(top[1]?'其次 '+D.tenGods[top[1]].short+'。':'')));
    items.push(fact('刑冲合害对格局的影响', rels+'。冲=动，合=牵绊，害=内耗，刑=较劲；'+(rels==='没有明显的刑冲合害'?'格局较静。':'这些关系会把吉凶放大。')));
    return {id:'basics',title:'底子',verdict:'先看清底子，再看人、看运。',html:factList(items)};
  }

  function buildCharacter(c){
    var good=[],bad=[],seen={};
    function add(arr,x){ if(x&&!seen[x]){seen[x]=1;arr.push(x);} }
    c.topGods.forEach(function(g){ (SHORT_GOOD[g]||[]).slice(0,3).forEach(function(x){add(good,x);}); (SHORT_BAD[g]||[]).slice(0,3).forEach(function(x){add(bad,x);}); });
    (c.prof.short||'').split('、').forEach(function(x){add(good,x);});
    (c.prof.shadow||'').split('、').forEach(function(x){add(bad,x);});
    for(var i=0;i<GOD_ORDER.length&&good.length<15;i++){ var g=GOD_ORDER[i]; (SHORT_GOOD[g]||[]).forEach(function(x){if(good.length<15)add(good,x);}); }
    for(var j=0;j<GOD_ORDER.length&&bad.length<15;j++){ var g2=GOD_ORDER[j]; (SHORT_BAD[g2]||[]).forEach(function(x){if(bad.length<15)add(bad,x);}); }
    var b=[]; var tg=c.topGods.join(',');
    if(/比肩|劫财/.test(tg)) b.push('遇事先自己扛，不爱求人');
    if(/食神|伤官/.test(tg)) b.push('有想法就直说，不爱绕弯');
    if(/正印|偏印/.test(tg)) b.push('先想后做，容易想多');
    if(/正财|偏财/.test(tg)) b.push('先看现实、先算账');
    if(/正官|七杀/.test(tg)) b.push('先看规矩、先担责任');
    var domains=[]; c.topGods.forEach(function(g){ D.tenGods[g].domain.split('、').forEach(function(x){ if(domains.indexOf(x)<0) domains.push(x); }); });
    var boxes=[];
    boxes.push(fact('性格核心特质', c.prof.short+'；阴影：'+c.prof.shadow+'。'));
    boxes.push(fact('行为模式', b.length?b.join('；')+'。':'按自己的节奏来，不爱被人催。'));
    boxes.push(fact('天赋领域与擅长方向', (domains.slice(0,8).join('、')||'靠一门拿得出手的本事')+'。'));
    var h=factList(boxes);
    h+=h4('优点 · '+good.length+' 条')+'<ol class="detail-ol detail-traits detail-good">'+good.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ol>';
    h+=h4('缺点 · '+bad.length+' 条')+'<ol class="detail-ol detail-traits detail-bad">'+bad.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ol>';
    return {id:'character',title:'性子',verdict:'优点 '+good.length+' 条，缺点 '+bad.length+' 条。',html:h};
  }

  function buildHome(c){
    var fa=starElem(c,'偏财')||starElem(c,'正财')||roleElem(c,'财'), mo=starElem(c,'正印')||starElem(c,'偏印')||roleElem(c,'印');
    var fg=c.P[0].ganGod, mg=c.P[1].ganGod;
    var h='';
    h+=factList([
      fact('父亲性格', ELEMWORD[fa]+'；年柱透 '+fg+'（'+D.tenGods[fg].short+'）。'),
      fact('母亲性格', ELEMWORD[mo]+'；月柱透 '+mg+'（'+D.tenGods[mg].short+'）。')
    ]);
    h+=h4('父亲 · 优点 5 条')+'<ol class="detail-ol detail-traits"><li>'+PARENT_GOOD.father.join('</li><li>')+'</li></ol>';
    h+=h4('父亲 · 缺点 5 条')+'<ol class="detail-ol detail-traits"><li>'+PARENT_BAD.father.join('</li><li>')+'</li></ol>';
    h+=h4('母亲 · 优点 5 条')+'<ol class="detail-ol detail-traits"><li>'+PARENT_GOOD.mother.join('</li><li>')+'</li></ol>';
    h+=h4('母亲 · 缺点 5 条')+'<ol class="detail-ol detail-traits"><li>'+PARENT_BAD.mother.join('</li><li>')+'</li></ol>';
    var ds=dsOf(c), early=ds[0];
    var etext='年柱 '+c.P[0].gz+'、月柱 '+c.P[1].gz+'。'+(early?('少年 '+early.startAge+'–'+early.endAge+'岁 '+early.ganzhi+'：'+early.level+'。'):'')+'家里有规矩，也给你留了自己的主意。';
    var rels=(c.chart.relations||[]).filter(function(r){return r.i===2||r.j===2;});
    var hasHai=rels.some(function(r){return r.type==='害';});
    h+=factList([
      fact('早年家庭环境与成长轨迹', etext),
      fact('六亲关系亲疏与助力程度', '亲缘不淡；助力：'+(c.fav.indexOf(roleElem(c,'印'))>=0?'长辈、老师、资源能帮上。':'长辈能帮的有限，主要靠自己。')),
      fact('家庭矛盾焦点与调和方向', '焦点：父母插手、钱怎么花、孩子怎么带。做法：夫妻先定口径，再跟两边父母说；钱和住处早讲清。'+(hasHai?'月日相害，越亲越容易较真。':''))
    ]);
    return {id:'home',title:'家里与早年',verdict:'父母是来处，边界是自己定的。',html:h};
  }

  var BDX={buildBasics:buildBasics,buildCharacter:buildCharacter,buildHome:buildHome};
  for(var k in BDX) BD['_compact_'+k]=BDX[k];


  function buildCourse(c){
    var ds=dsOf(c), nowY=new Date().getFullYear();
    var youth=ds[1], mids=ds.filter(function(d){return d.startAge>=34&&d.startAge<54;}), late=null;
    ds.forEach(function(d){ if(d.startAge>=54&&!late) late=d; });
    var favPct=sum(c.fav.map(function(e){return c.pct[e]||0;}));
    var caiE=roleElem(c,'财'), guanE=roleElem(c,'官杀'), yinE=roleElem(c,'印');
    var items=[];
    if(youth) items.push(fact('青年阶段学业与起步机遇', youth.startAge+'–'+youth.endAge+'岁 '+youth.ganzhi+'，'+youth.level+'。'+(youth.level==='吉'?'起步顺；学一门能换钱的硬本事，别急着证明自己。':'多用几年试错；先拿一个能拿得出手的资格。')));
    items.push(fact('中年事业高度与成就上限', (mids.length?mids.map(function(d){return d.startAge+'–'+d.endAge+'岁 '+d.ganzhi+' '+d.level;}).join('；')+'。':'—')+'上限看行运把 '+c.fav.join('、')+' 扶起来；忌硬碰硬。'));
    if(late) items.push(fact('晚年生活状态与归宿', late.startAge+'岁后 '+late.ganzhi+'，'+late.level+'。时柱 '+c.P[3].gz+'：'+(late.level==='吉'?'晚景有靠。':late.level==='慎'?'钱和住处早安排。':'晚景平淡，规律过日子最稳。')));
    items.push(fact('一生财富总体量级与来源', (favPct>=45?'上等':favPct>=25?'中上':'中平偏稳')+'。'+(c.fav.indexOf(caiE)>=0?'财星为用：能担财，来源是'+D.elements[caiE].industry.split('、').slice(0,3).join('、')+'。':'财星不是第一用神：靠专业、平台、稳工资，不押横财。')));
    items.push(fact('财富层次与偏向', (favPct>=45?'上等':favPct>=25?'中上':'中平')+'；偏向'+(c.fav.indexOf(caiE)>=0?'正业＋专业积累':'稳工资、平台和长期积累')+'。不靠横财。'));
    items.push(fact('社会地位与影响力范围', (guanE&&c.fav.indexOf(guanE)>=0?'适合有规矩的平台、管理岗、体制内；能被看见。':'靠专业和口碑，在行业、圈子里有影响。')+'影响先从'+D.elements[c.fav[0]].dir+'这一路开始。'));
    var turn=[]; ds.forEach(function(d){ if(d.startYear) turn.push(d.startYear+' '+d.ganzhi); });
    var swing=yearsWhere(c,function(m){return m.rel.indexOf('日冲')>=0||m.rel.indexOf('日合')>=0;},nowY+1,nowY+18,4);
    items.push(fact('人生重大转折年份区间', '换运：'+(turn.slice(0,6).join('、')||'—')+'；日支被冲、合的年份：'+listym(swing,'按大运看')+'。'));
    items.push(fact('整体运势起伏周期规律', ds.map(function(d){return d.startAge+'–'+d.endAge+' '+d.level;}).join('；')+'。吉年敢走，平年守住，慎年先别折腾。'));
    return {id:'course',title:'一生大势',verdict:'先看每一步的势，再看每一年的事。',html:factList(items)};
  }

  function buildWork(c){
    var nowY=new Date().getFullYear(), y0=nowY+1, y1=y0+19;
    var fav=c.fav;
    var inds=[]; fav.forEach(function(e){ D.elements[e].industry.split('、').forEach(function(x){ if(inds.indexOf(x)<0) inds.push(x); }); });
    var zheng=c.godCounts['正财']||0, pian=c.godCounts['偏财']||0;
    var biPct=c.pct[c.de]||0;
    var prom=yearsWhere(c,function(m){return m.level!=='慎'&&(m.god==='正官'||m.god==='七杀');},y0,y1,4);
    var move=yearsWhere(c,function(m){return m.level!=='慎'&&(m.god==='食神'||m.god==='伤官'||m.rel.indexOf('日冲')>=0||m.rel.indexOf('月冲')>=0);},y0,y1,4);
    var exam=yearsWhere(c,function(m){return m.level!=='慎'&&(m.god==='正印'||m.god==='偏印'||m.god==='食神'||m.god==='伤官');},y0,y1,4);
    var help=yearsWhere(c,function(m){return m.level==='吉'&&(m.god==='正印'||m.god==='偏印');},y0,y1,4);
    var risk=yearsWhere(c,function(m){return m.level==='慎'||((m.god==='七杀'||m.god==='劫财')&&m.rel.indexOf('日冲')>=0);},y0,y1,4);
    var badlaw=yearsWhere(c,function(m){return m.level==='慎'&&(m.god==='伤官'||m.god==='七杀');},y0,y1,3);
    var items=[];
    items.push(fact('适合的职业方向与行业属性', '喜用 '+fav.join('、')+'；行业：'+(inds.slice(0,8).join('、')||'靠平台的专业工作')+'。'));
    items.push(fact('学历与学习能力倾向', ((c.topGods.indexOf('正印')>=0||c.topGods.indexOf('偏印')>=0)?'适合读书、考证；靠资格和老师带。':'不爱死记硬背；靠兴趣、动手和作品。')+(c.topGods.indexOf('食神')>=0||c.topGods.indexOf('伤官')>=0?'脑子快、表达强，偏科也能靠一门本事出头。':'')));
    items.push(fact('正财稳定性与偏财投机性', '正财 '+zheng+' 处、偏财 '+pian+' 处。'+(zheng>0?'正业和工资是你的底。':'稳定工资不一定是最强路。')+(pian>0?'偏财见：外快、项目会来，见好就收。':'偏财不显：别把投机当主业。')));
    items.push(fact('创业成功率与合伙吉凶', (c.fav.indexOf(roleElem(c,'财'))>=0&&(c.topGods.indexOf('食神')>=0||c.topGods.indexOf('伤官')>=0)?'成功率中等偏上：有财路，靠作品和团队。':biPct>=30?'成功率中等：有冲劲，成败在合伙和现金流。':'成功率中等偏下：先跟平台学门道，别自己硬扛。')+(biPct>=30?'合伙可以，账先写死。':'先别重仓合伙。')));
    items.push(fact('职场晋升关键年份', listym(prom,'未来二十年没有特别突出的年份；升迁看平台。')+'。'));
    items.push(fact('跳槽或转行最佳时机', listym(move,'先忍一忍，等食伤、冲动年再动。')+'。别裸辞。'));
    items.push(fact('投资盈亏概率与风险期', (fav.indexOf(roleElem(c,'财'))>=0?'盈亏参半：偏财年有赚的机会，只做看得懂的。':'偏保守：别碰不懂的。')+'风险年：'+listym(risk,'没有集中爆雷年。')+'。'));
    items.push(fact('贵人出现领域与年份', listym(help,'贵人不在流年，在平台和长辈。')+'。多找'+(c.fav.indexOf(roleElem(c,'印'))>=0?'长辈、老师、平台、资质':'同行、作品、老师')+'。'));
    items.push(fact('小人干扰类型与防范期', listym(risk,'平常低调，少惹是非。')+'。防'+((c.topGods.indexOf('劫财')>=0||c.topGods.indexOf('比肩')>=0)?'同辈、合伙人、熟人借钱借名':'职场里话多的人')+'；留合同、留记录。'));
    items.push(fact('考试升学运势与关键节点', listym(exam,'按部就班，别临时抱佛脚。')+'。'));
    items.push(fact('官非诉讼概率与化解方向', (c.topGods.indexOf('伤官')>=0||c.topGods.indexOf('七杀')>=0?'中低：合同、口舌要留证据。':'低：别替人担保。')+'防：'+listym(badlaw,'没有集中年份。')+'。守法、留痕、别签空白。'));
    return {id:'work',title:'学业·事业·财富',verdict:'学一门硬本事，赚一份干净钱。',html:factList(items)};
  }

  function buildMarriage(c){
    var nowY=new Date().getFullYear(), y0=nowY+1, y1=y0+19;
    var peach=PEACH[c.dz], spouseGods=c.chart.isMale?['正财','偏财']:['正官','七杀'];
    var sc=0; spouseGods.forEach(function(g){ sc+=c.godCounts[g]||0; });
    var dre=(c.chart.relations||[]).filter(function(r){return r.i===2||r.j===2;});
    var hasChong=dre.some(function(r){return r.type==='冲';}), hasHai=dre.some(function(r){return r.type==='害';}), hasXing=dre.some(function(r){return r.type==='刑'||r.type==='自刑';}), hasHe=dre.some(function(r){return r.type==='六合'||r.type==='半合'||r.type==='三合';});
    var ranking=[];
    for(var y=y0;y<=y1;y++){
      var m=yearMeta(c,y), s=0;
      if(spouseGods.indexOf(m.god)>=0) s+=3;
      if(flowRel(m.zhi,c.dz)==='合') s+=3;
      if(m.zhi===peach) s+=2;
      if(m.level==='吉') s+=1; if(m.level==='慎') s-=1;
      if(flowRel(m.zhi,c.dz)==='冲') s-=2; if(flowRel(m.zhi,c.dz)==='重') s-=1;
      if(s>=3) ranking.push({m:m,s:s});
    }
    ranking.sort(function(a,b){return b.s-a.s;});
    var top=ranking.slice(0,5);
    var items=[];
    items.push(fact('婚姻稳定程度与婚灾概率', (hasChong?'早婚不稳，变化大。':hasHai||hasXing?'小事磨人，容易积怨。':hasHe?'感情黏，牵挂多。':'稳定度中上。')+'婚灾概率：'+(hasChong?'中高':'中低')+'，不等于必离。'));
    var dayMain=c.P[2].mainGod, dHs=c.P[2].hidden.map(function(x){return x.god;});
    items.push(fact('配偶性格特征与相处模式', '配偶：'+D.tenGods[dayMain].trait+'。'+(sc>0?'务实、会算账、有主见。':'缘分来得慢。')+'相处忌：'+((hasHai||hasXing)?'小事较真、翻旧账。':'话不说清、各自猜。')));
    var peachYears=[]; for(var y2=y0;y2<=y1;y2++){ if(yearMeta(c,y2).zhi===peach) peachYears.push(y2); }
    var topYears=top.map(function(x){return x.m.y;});
    var loveLow=yearsWhere(c,function(m){return m.level==='慎'||m.god==='劫财'||m.god==='伤官';},y0,y1,4);
    items.push(fact('恋爱桃花旺衰年份', '旺：'+(topYears.join('、')||'近二十年信号不强')+'；标准桃花年：'+(peachYears.join('、')||'近二十年无')+'；收着看：'+listym(loveLow,'—')+'。'));
    var yearLines=[];
    var show=uniq(topYears.concat(peachYears)).sort(function(a,b){return a-b;}).slice(0,6);
    show.forEach(function(y3){
      var fm=C.getFlowMonths(y3,c.dg), mm=[], m2=[];
      fm.forEach(function(x){ if(x.zhi===peach) mm.push(x); });
      fm.forEach(function(x){ if(flowRel(x.zhi,c.dz)==='合') m2.push(x); });
      var mmTxt=mm.length?mm.map(function(x){return x.name+' '+x.gz+'（'+x.startYmd.slice(5)+'–'+x.nextYmd.slice(5)+'）';}).join('、'):'无';
      yearLines.push(y3+' '+gzOfYear(y3)+'：旺月 '+mmTxt+(m2.length?'；合婚姻宫月 '+m2.slice(0,2).map(function(x){return x.name+' '+x.gz;}).join('、'):'')+'。');
    });
    items.push(fact('桃花旺月（按候选年）', yearLines.join(' ')||'—'));
    var yrTxt=top.map(function(x){return x.m.y+' '+x.m.gz;}).join('、')||'近二十年没有强烈信号';
    items.push(fact('结婚最佳时机与障碍', '应期年份：'+yrTxt+'。最集中：'+(top.length?top[0].m.y+' '+top[0].m.gz:'—')+'。障碍：'+(hasHai||hasXing?'家里或小事上的隔阂':'现实条件、异地或工作节奏')+'。'));
    var rotten=[]; for(var y5=y0;y5<=y1;y5++){ var mm5=yearMeta(c,y5); if((mm5.god==='劫财'||mm5.god==='伤官'||mm5.god==='七杀'||mm5.god==='偏印')&&(mm5.level==='慎'||mm5.rel.indexOf('日冲')>=0)) rotten.push(mm5.y+' '+mm5.gz); }
    items.push(fact('有没有烂桃花', rotten.length?('有。防 '+rotten.slice(0,4).join('、')+'：这些年份容易遇到拉扯、暧昧、旧情回头。'):('以正缘型为主；'+(peachYears.length?'标准桃花年：'+peachYears.join('、'):'近二十年桃花不旺。'))));
    items.push(fact('离婚复婚可能性与条件', '离婚可能性：'+(hasChong?'中等偏高':'中低')+'；复婚可能性：'+(hasHe?'中等——有合，能谈。':'偏低——先看双方肯不肯改。')+'真到分手，先谈钱、住处、孩子。'));
    return {id:'marriage',title:'婚姻',verdict:'看夫妻宫，看桃花年，先定边界再谈深情。',html:factList(items)};
  }

  function buildChildren(c){
    var nowY=new Date().getFullYear(), y0=nowY+1, y1=y0+19;
    var childGods=c.chart.isMale?['正官','七杀']:['食神','伤官'];
    var cn=0; childGods.forEach(function(g){ cn+=c.godCounts[g]||0; });
    var hour=c.P[3], hs=hour.hidden.map(function(x){return x.god;});
    var items=[];
    items.push(fact('子女缘分深浅与数量倾向', '命中'+childGods.join('、')+'共 '+cn+' 处。'+(cn===0?'缘分晚些，看缘分；':cn<=1?'缘分不重，1个左右或晚得；':cn<=3?'缘分不薄，1–2个；':'子女星多，缘分厚，也操心多；')+'只作倾向，不是现实数量。'));
    items.push(fact('子女性格与成就预期', '时柱'+hour.gz+'：透 '+D.tenGods[hour.ganGod].short+'，藏 '+hs.join('、')+'。'+(hs.indexOf('偏印')>=0?'孩子像你，有主见、爱琢磨，也有点孤。':'孩子多半直爽、有主见。')+(c.fav.indexOf(C.BRANCH_EL[hour.zhi])>=0?'时支为喜用，孩子更容易争气。':'时支不是第一用神，走稳路，别逼太紧。')));
    items.push(fact('子女身体', '时支'+hour.zhi+'属'+C.BRANCH_EL[hour.zhi]+'：'+(C.BRANCH_EL[hour.zhi]?D.elements[C.BRANCH_EL[hour.zhi]].tcm.split('、').slice(0,2).join('、'):'—')+'要多留意；换季、作息乱时先看小信号。'));
    items.push(fact('生育健康风险与最佳年份', '按盘看风险中低；产检别省，别熬夜。参考年：'+listym(yearsWhere(c,function(m){return m.level==='吉'&&childGods.indexOf(m.god)>=0;},y0,y1,4),'顺其自然，先调身体')+'。'));
    return {id:'children',title:'子女',verdict:'子女是缘分，不是任务。',html:factList(items)};
  }

  function buildHealth(c){
    var nowY=new Date().getFullYear(), from=nowY+1, yEnd=nowY+10;
    var low=c.lowEl, top=c.topEl, lowT=D.elements[low].tcm.split('、').slice(0,2).join('、'), topT=D.elements[top].tcm.split('、').slice(0,2).join('、');
    var fEl=starElem(c,'偏财')||starElem(c,'正财')||roleElem(c,'财'), mEl=starElem(c,'正印')||starElem(c,'偏印')||roleElem(c,'印');
    var fT=D.elements[fEl]?D.elements[fEl].tcm.split('、').slice(0,2).join('、'):'—', mT=D.elements[mEl]?D.elements[mEl].tcm.split('、').slice(0,2).join('、'):'—';
    var rels=(c.chart.relations||[]).map(function(r){return r.type;});
    var hai=rels.indexOf('害')>=0;
    var h=[];
    h.push('<h4>自己与父母的身体 · 好与坏（10条）</h4>');
    h.push('<ul class="plain-list detail-facts">');
    h.push('<li><b>自己 · 好：</b>'+(c.E.hasRoots?'有根，底子不薄；恢复快。':'底子偏薄，胜在懂得借力。')+'</li>');
    h.push('<li><b>自己 · 坏：</b>'+low+'最弱（'+fmtPct(c.pct[low])+'）：'+lowT+'最先受累。</li>');
    h.push('<li><b>自己 · 坏：</b>'+top+'最旺（'+fmtPct(c.pct[top])+'）：'+topT+'容易绷得太紧。</li>');
    h.push('<li><b>自己 · 注意：</b>'+(hai?'原局带害：旧毛病容易在压力大时反复。':'原局无大冲，规律作息即可。')+'</li>');
    h.push('<li><b>自己 · 精神：</b>'+(c.topGods.indexOf('偏印')>=0||c.topGods.indexOf('正印')>=0?'想得多、睡得浅；夜里别做决定。':'压力上来先动一动，别闷着。')+'</li>');
    h.push('<li><b>父亲 · 好：</b>父星'+fEl+'：底子看'+fT+'，平时扛得住。</li>');
    h.push('<li><b>父亲 · 坏：</b>'+fEl+'受克泄时，'+fT+'先不舒服；别拖。</li>');
    h.push('<li><b>母亲 · 好：</b>母星'+mEl+'：底子看'+mT+'，心细会调养。</li>');
    h.push('<li><b>母亲 · 坏：</b>'+mEl+'弱时，'+mT+'易反复；操心多、睡不好就更累。</li>');
    h.push('<li><b>全家 · 提醒：</b>这是倾向，不是诊断；不舒服先就医，父母体检别省。</li>');
    h.push('</ul>');
    var items=[];
    items.push(fact('五行失衡对应的健康隐患', top+'旺、'+low+'弱：防 '+lowT+'，也别让 '+topT+' 一直绷着。'));
    items.push(fact('重大疾病预警部位与年份', '重点看 '+lowT+'。体检年：'+listym(yearsWhere(c,function(m){return m.level==='慎'||C.BRANCH_EL[m.zhi]===low;},from,yEnd,4),'规律年度体检')+'。只作重点筛查提示。'));
    items.push(fact('慢性病发作周期规律', '每逢 '+low+' 受克、'+top+' 过旺的年份，旧毛病容易反复；重点看 '+listym(yearsWhere(c,function(m){return C.BRANCH_EL[m.zhi]===low||C.BRANCH_EL[m.zhi]===top;},from,yEnd,4),'规律年度体检')+'。'));
    items.push(fact('意外伤害风险类型与防范期', (c.topGods.indexOf('七杀')>=0?'防冲撞、磕碰：'+listym(yearsWhere(c,function(m){return m.god==='七杀'||m.rel.indexOf('日冲')>=0;},from,yEnd,4),'平常年份也守规矩')+'。':'没有特别重的意外象；守规矩即可。')+'开车、运动别逞强。'));
    items.push(fact('精神压力与情绪波动周期', (c.topGods.indexOf('偏印')>=0||c.topGods.indexOf('正印')>=0?'想得多、睡得浅；夜里想到的事第二天再定。':'压力大时容易急、容易上火；运动比硬扛管用。')+'压力峰值：'+listym(yearsWhere(c,function(m){return m.level==='慎'||m.god==='偏印'||m.god==='七杀';},from,yEnd,4),'睡不好、工作挤的时段')+'。'));
    var range=(c.E.trend==='strong'?'约 75–90 岁':c.E.trend==='weak'?'约 70–85 岁':'约 75–88 岁');
    items.push(fact('寿命大致范围与关键节点', '按传统寿元取象：'+range+'；关键节点 '+listym(yearsWhere(c,function(m){return m.level==='慎';},from,yEnd,4),'长期')+'。不是医学判断，也不是保证。'));
    items.push(fact('风水环境与健康关联建议', '先把采光、通风、睡眠、运动做好；多去'+D.elements[c.fav[0]].dir+'，少堆杂物。风水是生活习惯。'));
    h+=factList(items);
    return {id:'health',title:'身体',verdict:'先看底子，再看哪年要查。',html:h};
  }

  function buildAction(c){
    var nowY=new Date().getFullYear(), from=nowY+1, to=nowY+3, yEnd=nowY+10;
    var months=[];
    for(var y=from;y<=to;y++){ C.getFlowMonths(y,c.dg).forEach(function(m){ months.push({y:y,name:m.name,gz:m.gz,start:m.startYmd,next:m.nextYmd,lv:C.luckLevel(m.gan,m.zhi,c.fav)}); }); }
    var good=months.filter(function(x){return x.lv==='吉';}).slice(0,4), bad=months.filter(function(x){return x.lv==='慎';}).slice(0,4);
    function md(x){ return x.y+' '+x.name+' '+x.gz+'（'+x.start.slice(5)+'–'+x.next.slice(5)+'）'; }
    var moveYears=yearsWhere(c,function(m){return m.rel.indexOf('日冲')>=0||m.rel.indexOf('月冲')>=0;},from,yEnd,5);
    var marryYears=yearsWhere(c,function(m){var sp=c.chart.isMale?['正财','偏财']:['正官','七杀'];return sp.indexOf(m.god)>=0&&(m.rel.indexOf('日合')>=0||m.zhi===PEACH[c.dz]);},from,yEnd,4);
    var childYears=yearsWhere(c,function(m){var cg=c.chart.isMale?['正官','七杀']:['食神','伤官'];return m.level==='吉'&&cg.indexOf(m.god)>=0;},from,yEnd,4);
    var items=[];
    items.push(fact('未来三年关键吉凶月份', '吉月：'+(good.length?good.map(md).join('、'):'不集中。')+'；凶月：'+(bad.length?bad.map(md).join('、'):'没有特别集中的冲月。')));
    items.push(fact('重大事件（婚／产／迁／变）的应期', '婚恋：'+(marryYears.join('、')||'看桃花年')+'；添丁：'+(childYears.join('、')||'先调身体')+'；迁动／换岗：'+(moveYears.join('、')||'按换运看')+'。'));
    items.push(fact('应期化解凶运的具体方法建议', '冲年主动动（搬家、换岗、出差）；忌神年不扩张，不担保，合同留痕；用神年敢出手。颜色／方位／行业：'+c.fav.map(function(e){return e+'（'+D.elements[e].dir+'，'+D.elements[e].colorName+'）';}).join('、')+'。'));
    items.push(fact('趋吉避凶的方位与行业选择', '优先 '+c.fav.map(function(e){return D.elements[e].dir;}).join('／')+'；行业选 '+c.fav.map(function(e){return D.elements[e].industry.split('、').slice(0,2).join('、');}).join('；')+'。'));
    items.push(fact('心态调整与行为改进方向', '最大毛病是“'+c.prof.shadow+'”。做法：'+(c.E.trend==='strong'?'先听完，再决定要不要反驳。':c.E.trend==='weak'?'先做一件小事，别等状态完美。':'先定期限，到点就交卷。')+'把“'+c.fav.join('、')+'”活成习惯。'));
    return {id:'action',title:'未来三年与做法',verdict:'看清月份，留好退路，改掉一个毛病。',html:factList(items)};
  }

  function cleanDetails(html){
    var i=html.indexOf('<details');
    return i>=0?html.slice(i):html;
  }
  var originalBuildDetail=BD.buildDetail;
  function buildDetail(chart){
    var long=originalBuildDetail(chart), by={};
    long.sections.forEach(function(s){ by[s.id]=s; });
    var c=BD._ctx(chart);
    var dy=by.dayun?cleanDetails(by.dayun.html):'', an=by.annual?cleanDetails(by.annual.html):'';
    dy=dy.replace(/<span class="dr-god">[^<]*<\/span>/g,'').replace(/<p><b>这一步：<\/b>[\s\S]*?<\/p>/g,'');
    an=an.replace(/<span class="dy-god">[^<]*<\/span>/g,'').replace(/<span class="dr-god">[^<]*<\/span>/g,'');
    var dayunSec={id:'dayun',title:'大运',verdict:'每步十年：性格、身体、行动、宜忌。',html:'<p>每步十年：看性格变化、身体、行动和思维、宜忌。当前步已展开。</p>'+dy};
    var annualSec={id:'annual',title:'流年',verdict:'一年一断：顺年借势，平年求稳，慎年先守。',html:'<p>按十步大运分组，100年逐年：性格3条、身体1–2条、行动和思维4条、宜忌4条。当前年已展开。</p>'+an};
    var sections=[buildBasics(c),buildCharacter(c),buildHome(c),buildCourse(c),buildWork(c),buildMarriage(c),buildChildren(c),buildHealth(c),dayunSec,annualSec,buildAction(c)];
    sections.forEach(function(s,i){ s.no=CN_NO[i]||String(i+1); });
    return {chart:chart,sections:sections};
  }
  BD.buildDetail=buildDetail;
})(typeof window!=='undefined'?window:globalThis);
