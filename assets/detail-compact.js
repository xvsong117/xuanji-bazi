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

  var HOUR_RANGE={子:'23:00–01:00',丑:'01:00–03:00',寅:'03:00–05:00',卯:'05:00–07:00',辰:'07:00–09:00',巳:'09:00–11:00',午:'11:00–13:00',未:'13:00–15:00',申:'15:00–17:00',酉:'17:00–19:00',戌:'19:00–21:00',亥:'21:00–23:00'};
  function hourProfile(c){
    var hp=(c.P&&c.P[3])||{}, hg=hp.ganGod||'', hz=hp.zhi||'', tg=D.tenGods[hg]||{};
    var hEl=C.BRANCH_EL[hz]||'', gEl=C.STEM_EL[hp.gan]||'';
    var hidden=uniq((hp.hidden||[]).map(function(x){return x.god;}));
    var rels=(c.chart.relations||[]).filter(function(r){return r.i===3||r.j===3;});
    return {hp:hp,hg:hg,hz:hz,hname:hz+'时',range:HOUR_RANGE[hz]||'',tg:tg,hEl:hEl,gEl:gEl,hidden:hidden,mainGod:hp.mainGod||'',rels:rels,isFav:c.fav.indexOf(hEl)>=0,isUnfav:c.unfav.indexOf(hEl)>=0};
  }
  var HOUR_JOB={比肩:'团队项目、同辈合作、需要主见的岗位',劫财:'销售、合伙、投资、朋友介绍的项目',食神:'手艺、餐饮、设计、内容',伤官:'技术、创意、传播、教学、自由职业',正财:'工资、财务、实业、理财',偏财:'销售、生意、副业、投资',正官:'公职、管理、体制、合规',七杀:'管理、项目负责、执法、创业',正印:'教育、研究、文书、考证',偏印:'研究、技术、冷门专业、策划'};
  var REL_ACT={
    '父母':{冲:'会和父母顶撞、分开住；多半会因婚事、钱或住处起争执',刑:'会和父母为钱、婚事、带孩子较劲',害:'和父母容易暗中消耗；他们插手你的婚事、钱，你会憋着不说',合:'父母牵得紧，大事小事都想过问',伏吟:'父母那边的旧事、老毛病会反复',天干相冲:'和父母说话容易顶'},
    '同辈和工作':{冲:'工作环境、同事关系容易动；会换岗或换团队',刑:'和同事、同行容易较劲；分工和合同要写细',害:'同事、同辈容易暗中消耗你',合:'同辈、搭档牵得紧；有人帮，也容易被拉去帮忙',伏吟:'旧同事、旧项目容易回头',天干相冲:'和同辈、同事说话容易顶'},
    '伴侣':{冲:'两口子容易聚少离多；会为买房、孩子上学、双方父母的钱争执',刑:'会为钱、家务、双方父母的事翻旧账',害:'会和对方家人、亲戚暗中较劲；有话当天说开',合:'感情黏、牵挂多；也容易互相管，留点空间',伏吟:'旧事或老问题容易重来',天干相冲:'两个人说话容易顶；先听完再答'},
    '晚辈':{冲:'子女、晚辈容易往外走，或跟你对着干',刑:'子女、晚辈容易跟你较劲',害:'为子女、晚辈的事暗中操心',合:'子女、晚辈黏你，牵得紧',伏吟:'子女、晚辈的旧事会重来',天干相冲:'和晚辈说话容易顶'}
  };
  function relCat(t){ if(t==='冲') return '冲'; if(t==='刑'||t==='自刑') return '刑'; if(t==='害') return '害'; if(t==='伏吟') return '伏吟'; if(t==='天干相冲') return '天干相冲'; if(t&&t.indexOf('合')>=0) return '合'; return ''; }
  function hourRelParts(h){
    var role={0:'父母',1:'同辈和工作',2:'伴侣',3:'晚辈'};
    var arr=[];
    h.rels.forEach(function(r){
      var o=r.i===3?r.j:r.i, cat=relCat(r.type);
      var txt=((REL_ACT[role[o]]||{})[cat])||'有些牵动';
      var ex=null;
      for(var k=0;k<arr.length;k++) if(arr[k].o===o) ex=arr[k];
      if(!ex){ ex={o:o,list:[]}; arr.push(ex); }
      if(ex.list.indexOf(txt)<0) ex.list.push(txt);
    });
    return arr.map(function(x){return {role:role[x.o],text:x.list.join('；')};});
  }
  function hourPartnerText(h){ var p=hourRelParts(h).filter(function(x){return x.role==='伴侣';})[0]; return p?p.text:''; }
  function hourSummary(c){
    var h=hourProfile(c), tg=h.tg||{}, p=hourPartnerText(h), tcm=D.elements[h.hEl]?D.elements[h.hEl].tcm.split('、').slice(0,2).join('、'):'';
    var bits=[];
    if(tg.trait) bits.push(tg.trait);
    if(HOUR_JOB[h.hg]) bits.push('适合'+HOUR_JOB[h.hg].split('、').slice(0,3).join('、'));
    if(p) bits.push('和伴侣：'+p.split('；')[0]);
    if(tcm) bits.push(tcm+'要留意');
    return h.hname+' · '+h.hp.gz+'：'+bits.join('；')+'。';
  }
  function hourBlockHTML(c){
    var h=hourProfile(c), tg=h.tg||{};
    var items=[];
    items.push(fact('出生时辰', h.hname+'（'+h.range+'）· '+h.hp.gz+'。'));
    items.push(fact('这个时辰的性子', (tg.trait||'')+'。'));
    var hd=[]; h.hidden.forEach(function(g){ (SHORT_GOOD[g]||[]).slice(0,2).forEach(function(x){ if(hd.indexOf(x)<0) hd.push(x); }); });
    if(hd.length) items.push(fact('内里的底色', hd.join('、')+'。'));
    var parts=hourRelParts(h);
    if(parts.length) parts.forEach(function(p){ items.push(fact('和'+p.role+'的关系', p.text+'。')); });
    else items.push(fact('和身边人的关系', '没有明显的拉扯，落点比较安静。'));
    if(HOUR_JOB[h.hg]) items.push(fact('这个时辰的事业方向', HOUR_JOB[h.hg]+'。'));
    var eTxt=h.hz+'属'+h.hEl+'。'+(h.isFav?h.hEl+'是你的助力，晚年更有底气。':h.isUnfav?h.hEl+'是你的短处，晚年的事早做安排。':'不偏有利，也不偏不利。');
    items.push(fact('这个时辰属什么', eTxt));
    items.push(fact('看子女与晚年', '子女、晚辈和晚年的收尾，先看这个时辰。'));
    return h4('出生时辰 · '+h.hname+' · '+h.hp.gz)+factList(items);
  }
  function buildBasics(c){
    var P=c.P, E=c.E, pct=c.pct, top=c.topGods;
    var roots=(E.roots||[]).join('、')||'无根'; var rootNames=roots.replace(/支/g,'');
    var type='正格';
    if(!E.hasRoots&&(E.samePct||0)<20) type='从格（待复核）';
    else if((E.samePct||0)>=88) type='从强／专旺格（待复核）';
    var hua=(P[1].gan&&GAN_HE[c.dg]===P[1].gan);
    var fromTxt=type==='正格'?('从格不成立：日主在 '+rootNames+' 都有根，不能从。'):(type+'。');
    var huaTxt=hua?'化气格：日干与月干相合，有化气之象，需细看。':'化气格不成立：日干'+c.dg+'与月干'+(P[1].gan||'—')+'不合。';
    var wai='外格不另取。';
    var favRoles=c.fav.map(function(e){return e+'（'+ROLE_PLAIN[roleOf(e,c.de)]+'）';}).join('、');
    var unfRoles=c.unfav.map(function(e){return e+'（'+ROLE_PLAIN[roleOf(e,c.de)]+'）';}).join('、');
    var favPct=sum(c.fav.map(function(e){return pct[e]||0;}));
    var level=favPct>=45?'上等':favPct>=25?'中上':'中平';
    var sortedStr=c.sorted.map(function(e){return e+' '+fmtPct(pct[e]);}).join(' · ');
    var hasFire=P.some(function(p){return C.STEM_EL[p.gan]==='火';})||P.some(function(p){return p.hidden.some(function(h){return C.STEM_EL[h.gan]==='火';});});
    var gods=top.map(function(g){return g+'×'+(c.godCounts[g]||0);}).join('、');
    var gmap={比肩:'同辈',劫财:'同辈',食神:'才华',伤官:'表达',正财:'稳工资',偏财:'外快',正官:'规矩',七杀:'压力',正印:'学习',偏印:'学习'};
    var gcnt={}; top.forEach(function(g){ var k=gmap[g]; gcnt[k]=(gcnt[k]||0)+(c.godCounts[g]||0); }); var godsPlain=Object.keys(gcnt).map(function(k){return k+' '+gcnt[k]+' 处';}).join('、');
    var rels=(c.chart.relations||[]).map(function(r){return r.label;}).join('；')||'没有明显的刑冲合害';
    var items=[];
    items.push(fact('命格', (type==='正格'?'正格 · '+c.pattern.name:type)+'。'+fromTxt+huaTxt+wai));
    items.push(fact('有利 / 不利', c.fav.length?('有利：'+favRoles+'。不利：'+unfRoles+'。优先补 '+c.fav[0]+'。'):'原局喜忌不分明，看大运、流年变化来找平衡。'));
    items.push(fact('五行强弱', sortedStr+'。'+c.topEl+'最旺，'+c.lowEl+'最弱'+(c.fav.length?('；有利五行合计 '+fmtPct(favPct)+'。'):'；没有明显喜忌，按运来调。')));
    items.push(fact('自身强弱', c.dg+c.de+'，生在'+P[1].zhi+'月，'+(E.trend==='strong'?'身旺':E.trend==='weak'?'身弱':'中和')+'；根在 '+rootNames+'；同类 '+fmtPct(E.samePct)+'。'+(E.hasRoots?'有根，底气足。':'根浅，先借力。')));
    items.push(fact('格局层次', (c.fav.length?level+'（'+fmtPct(favPct)+'）':'中平')+'。'+(c.fav.length?('思路清楚：用 '+c.fav.join('、')+'；弱在 '+c.unfav.join('、')+' 太重，容易用错力。'):'原局喜忌不分明，走运看平衡；稳扎稳打比押一边强。')));
    items.push(fact('寒暖', D.climate[P[1].zhi]+' 原局火 '+fmtPct(pct['火'])+'、水 '+fmtPct(pct['水'])+'。'+(hasFire?'有火，'+(pct['火']<15?'但火力偏轻，要等运来补。':'有力度。'):'不见火，寒暖不够，只能靠运补。')));
    items.push(fact('性格主调', '最重：'+godsPlain+'。'+(top[0]?'主调 '+D.tenGods[top[0]].trait+'。':'')+(top[1]?'其次 '+D.tenGods[top[1]].short+'。':'')));
    items.push(fact('冲合刑害', rels+'。冲=动，合=牵绊，害=内耗，刑=较劲；'+(rels==='没有明显的刑冲合害'?'格局较静。':'这些关系会把吉凶放大。')));
    var v=c.pattern.name+(E.trend==='strong'?'，身旺':'，'+(E.trend==='weak'?'身弱':'中和'))+'；'+(c.fav.length?('有利 '+c.fav.join('、')+'，不利 '+c.unfav.join('、')+'。'):'原局喜忌不分明，走运看平衡。');
    return {id:'basics',title:'底子',verdict:v,html:factList(items)+hourBlockHTML(c)};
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
    boxes.push(fact('性格核心', c.prof.short+'；阴影：'+c.prof.shadow+'。'));
    boxes.push(fact('行为模式', b.length?b.join('；')+'。':'按自己的节奏来，不爱被人催。'));
    boxes.push(fact('擅长方向', (domains.slice(0,8).join('、')||'靠一门拿得出手的本事')+'。'));
    var hh=hourProfile(c);
    var hsg=(SHORT_GOOD[hh.hg]||[]).slice(0,3), hsb=(SHORT_BAD[hh.hg]||[]).slice(0,3);
    boxes.push(fact('生时的性子', '你在'+hh.hname+'出生：'+(hh.tg.trait||'')+'。'+(hsg.length?'亮点：'+hsg.join('、')+'。':'')+(hsb.length?'要防：'+hsb.join('、')+'。':'')));
    var h=factList(boxes);
    h+='<div class="trait-pair"><div class="trait-col"><h4>优点 · '+good.length+' 条</h4><ol class="detail-ol detail-traits detail-good">'+good.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ol></div>';
    h+='<div class="trait-col"><h4>缺点 · '+bad.length+' 条</h4><ol class="detail-ol detail-traits detail-bad">'+bad.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ol></div></div>';
    var v=(c.prof.short||'')+'；短板：'+(c.prof.shadow||'')+'。'+hh.hname+'：'+(hh.tg.trait||'')+'。';
    return {id:'character',title:'性子',verdict:v,html:h};
  }
  function buildHome(c){
    var fa=starElem(c,'偏财')||starElem(c,'正财')||roleElem(c,'财'), mo=starElem(c,'正印')||starElem(c,'偏印')||roleElem(c,'印');
    var fg=c.P[0].ganGod, mg=c.P[1].ganGod;
    var fgood=(SHORT_GOOD[fg]||[]).slice(0,2).join('、'), fbad=(SHORT_BAD[fg]||[]).slice(0,2).join('、');
    var mgood=(SHORT_GOOD[mg]||[]).slice(0,2).join('、'), mbad=(SHORT_BAD[mg]||[]).slice(0,2).join('、');
    var h='';
    h+=factList([
      fact('父亲', ELEMWORD[fa]+'；'+(fgood?fgood:'有担当')+(fbad?'；也'+fbad:'')+'。'),
      fact('母亲', ELEMWORD[mo]+'；'+(mgood?mgood:'心细')+(mbad?'；也'+mbad:'')+'。')
    ]);
    h+='<div class="trait-pair parent-trait-pair">';
    h+='<div class="trait-col"><h4>父亲 · 优点 5 条</h4><ol class="detail-ol detail-traits"><li>'+PARENT_GOOD.father.join('</li><li>')+'</li></ol><h4>父亲 · 缺点 5 条</h4><ol class="detail-ol detail-traits"><li>'+PARENT_BAD.father.join('</li><li>')+'</li></ol></div>';
    h+='<div class="trait-col"><h4>母亲 · 优点 5 条</h4><ol class="detail-ol detail-traits"><li>'+PARENT_GOOD.mother.join('</li><li>')+'</li></ol><h4>母亲 · 缺点 5 条</h4><ol class="detail-ol detail-traits"><li>'+PARENT_BAD.mother.join('</li><li>')+'</li></ol></div>';
    h+='</div>';
    var ds=dsOf(c), early=ds[0];
    var etext='年柱 '+c.P[0].gz+'、月柱 '+c.P[1].gz+'。'+(early?('少年 '+early.startAge+'–'+early.endAge+'岁 '+early.ganzhi+'（'+early.startYear+'–'+early.endYear+'）：'+early.level+'。'):'')+'家里有规矩，也给你留了自己的主意。';
    var rels=(c.chart.relations||[]).filter(function(r){return r.i===2||r.j===2;});
    var hasHai=rels.some(function(r){return r.type==='害';});
    var hh=hourProfile(c), hp=(hourRelParts(hh).filter(function(x){return x.role==='父母';})[0]||{}).text||'';
    h+=factList([
      fact('早年与成长', etext),
      fact('六亲助力', '亲缘不淡；'+(c.fav.indexOf(roleElem(c,'印'))>=0?'长辈、老师、资源能帮上，但主要还靠自己。':'长辈能帮的有限，主要靠自己。')),
      fact('家庭矛盾', '焦点：父母插手、钱怎么花、孩子怎么带。做法：夫妻先定口径，再跟两边父母说；钱和住处早讲清。'+(hasHai?'月日相害，越亲越容易较真。':'')),
      fact('生时对父母', hp?hp+'。':'生时和父母这头没有明显拉扯。')
    ]);
    var v='父母能帮，但帮不到底；越亲，越要把钱和边界讲清楚。'+(hp?' '+hp+'。':'');
    return {id:'home',title:'家里与早年',verdict:v,html:h};
  }

  var BDX={buildBasics:buildBasics,buildCharacter:buildCharacter,buildHome:buildHome};
  for(var k in BDX) BD['_compact_'+k]=BDX[k];


  function buildCourse(c){
    var ds=dsOf(c), nowY=new Date().getFullYear();
    var youth=ds[1], mids=ds.filter(function(d){return d.startAge>=34&&d.startAge<54;}), late=null;
    ds.forEach(function(d){ if(d.startAge>=54&&!late) late=d; });
    var favPct=sum(c.fav.map(function(e){return c.pct[e]||0;}));
    var caiE=roleElem(c,'财'), guanE=roleElem(c,'官杀'), yinE=roleElem(c,'印');
    var hh=hourProfile(c);
    function dline(d){ return d.startAge+'–'+d.endAge+'岁 '+d.ganzhi+'（'+d.startYear+'–'+d.endYear+'） '+d.level; }
    var items=[];
    if(youth) items.push(fact('起步与学业', youth.startAge+'–'+youth.endAge+'岁 '+youth.ganzhi+'（'+youth.startYear+'–'+youth.endYear+'），'+youth.level+'。'+(youth.level==='吉'?'起步顺；学一门能换钱的硬本事，别急着证明自己。':'多用几年试错；先拿一个能拿得出手的资格。')));
    items.push(fact('中年事业上限', (mids.length?mids.map(dline).join('；')+'。':'—')+'上限看行运能不能把 '+(c.fav.length?c.fav.join('、')+' 扶起来':'长板拉长、短板补齐')+'；忌硬碰硬。'));
    if(late) items.push(fact('晚年归宿', late.startAge+'岁后 '+late.ganzhi+'（'+late.startYear+'–'+late.endYear+'），'+late.level+'。这个时辰是'+hh.hname+'：'+(hh.tg.trait||'')+'。'+(late.level==='吉'?'晚景有靠。':late.level==='慎'?'钱和住处早安排。':'晚景平淡，规律过日子最稳。')));
    items.push(fact('财富量级与来源', (favPct>=45?'上等':favPct>=25?'中上':'中平偏稳')+'。'+(c.fav.indexOf(caiE)>=0?'财星为用：能担财，来源是'+D.elements[caiE].industry.split('、').slice(0,3).join('、')+'。':'财星不排第一：靠专业、平台、稳工资，不押横财。')));
    items.push(fact('财富偏向', (favPct>=45?'上等':favPct>=25?'中上':'中平')+'；偏向'+(c.fav.indexOf(caiE)>=0?'正业＋专业积累':'稳工资、平台和长期积累')+'。不靠横财。'));
    items.push(fact('社会地位', (guanE&&c.fav.indexOf(guanE)>=0?'适合有规矩的平台、管理岗、体制内；能被看见。':'靠专业和口碑，在行业、圈子里有影响。')+(c.fav.length?'影响先从'+D.elements[c.fav[0]].dir+'这一路开始。':'')));
    var turn=[]; ds.forEach(function(d){ if(d.startYear) turn.push(d.startYear+' '+d.ganzhi); });
    var swing=yearsWhere(c,function(m){return m.rel.indexOf('日冲')>=0||m.rel.indexOf('日合')>=0;},nowY+1,nowY+18,4);
    items.push(fact('重大转折年', '换运：'+(turn.slice(0,6).join('、')||'—')+'；日支被冲、合的年份：'+listym(swing,'按大运看')+'。'));
    var hourMoves=yearsWhere(c,function(m){return m.rel.some(function(x){return x.indexOf('时')===0;});},nowY+1,nowY+18,4);
    items.push(fact('与生时有关的年', '这些年份容易牵动子女、晚辈或收尾的事：'+listym(hourMoves,'近十八年没有明显的牵动')+'。'));
    items.push(fact('运势周期', ds.map(function(d){return d.startAge+'–'+d.endAge+' '+d.level;}).join('；')+'。吉年敢走，平年守住，慎年先别折腾。'));
    var ji=ds.filter(function(d){return d.level==='吉';}).map(function(d){return d.startAge+'–'+d.endAge+'岁';});
    var shen=ds.filter(function(d){return d.level==='慎';}).map(function(d){return d.startAge+'–'+d.endAge+'岁';});
    var ctail=ji.length?'顺着走，别错过。':(shen.length?'慎运要收，平运里找机会。':'十步大运全是平运，没有大起大落；看准年份再动。');
    var v=(ji.length?'吉运 '+ji.join('、')+'。':'')+(shen.length?'慎运 '+shen.join('、')+'。':'')+ctail;
    return {id:'course',title:'一生大势',verdict:v,html:factList(items)};
  }
  function buildWork(c){
    var nowY=new Date().getFullYear(), y0=nowY+1, y1=y0+19;
    var fav=c.fav;
    var inds=[]; fav.forEach(function(e){ D.elements[e].industry.split('、').forEach(function(x){ if(inds.indexOf(x)<0) inds.push(x); }); });
    var zheng=c.godCounts['正财']||0, pian=c.godCounts['偏财']||0;
    var biPct=c.pct[c.de]||0;
    var hh=hourProfile(c);
    var prom=yearsWhere(c,function(m){return m.level!=='慎'&&(m.god==='正官'||m.god==='七杀');},y0,y1,4);
    var move=yearsWhere(c,function(m){return m.level!=='慎'&&(m.god==='食神'||m.god==='伤官'||m.rel.indexOf('日冲')>=0||m.rel.indexOf('月冲')>=0);},y0,y1,4);
    var exam=yearsWhere(c,function(m){return m.level!=='慎'&&(m.god==='正印'||m.god==='偏印'||m.god==='食神'||m.god==='伤官');},y0,y1,4);
    var help=yearsWhere(c,function(m){return m.level==='吉'&&(m.god==='正印'||m.god==='偏印');},y0,y1,4);
    var risk=yearsWhere(c,function(m){return m.level==='慎'||((m.god==='七杀'||m.god==='劫财')&&m.rel.indexOf('日冲')>=0);},y0,y1,4);
    var badlaw=yearsWhere(c,function(m){return m.level==='慎'&&(m.god==='伤官'||m.god==='七杀');},y0,y1,3);
    var items=[];
    items.push(fact('适合的行业', fav.length?('有利 '+fav.join('、')+'；行业：'+(inds.slice(0,8).join('、')||'靠平台的专业工作')+'。'):'原局喜忌不分明，行业不设限；选你已经做过、能稳定积累的方向。'));
    items.push(fact('这个时辰的事业方向', (hh.tg.trait||'')+'。适合 '+(HOUR_JOB[hh.hg]||hh.tg.domain||'和主行业一致')+'。'));
    items.push(fact('读书与学历', ((c.topGods.indexOf('正印')>=0||c.topGods.indexOf('偏印')>=0)?'适合读书、考证；靠资格和老师带。':'不爱死记硬背；靠兴趣、动手和作品。')+(c.topGods.indexOf('食神')>=0||c.topGods.indexOf('伤官')>=0?'脑子快、表达强，偏科也能靠一门本事出头。':'')));
    items.push(fact('工资 / 外快', '稳工资 '+zheng+' 处、外快机会 '+pian+' 处。'+(zheng>0?'正业和工资是你的底。':'稳定工资不一定是最强路。')+(pian>0?'外快、项目会来，见好就收。':'外快不显：别把投机当主业。')));
    items.push(fact('创业与合伙', (c.fav.indexOf(roleElem(c,'财'))>=0&&(c.topGods.indexOf('食神')>=0||c.topGods.indexOf('伤官')>=0)?'成功率中等偏上：有财路，靠作品和团队。':biPct>=30?'成功率中等：有冲劲，成败在合伙和现金流。':'成功率中等偏下：先跟平台学门道，别自己硬扛。')+(biPct>=30?'合伙可以，账先写死。':'先别重仓合伙。')));
    items.push(fact('升职年', listym(prom,'未来二十年没有特别突出的年份；升迁看平台。')+'。'));
    items.push(fact('转行年', listym(move,'先忍一忍，等食伤、冲动年再动。')+'。别裸辞。'));
    items.push(fact('投资 / 风险年', (fav.indexOf(roleElem(c,'财'))>=0?'盈亏参半：外快年有赚的机会，只做看得懂的。':'偏保守：别碰不懂的。')+'风险年：'+listym(risk,'没有集中爆雷年。')+'。'));
    items.push(fact('贵人', (help.length?listym(help)+'。':'不在流年，在平台和长辈。')+'多找'+(c.fav.indexOf(roleElem(c,'印'))>=0?'长辈、老师、平台、资质':'同行、作品、老师')+'。'));
    items.push(fact('防小人', listym(risk,'平常低调，少惹是非。')+'。防'+((c.topGods.indexOf('劫财')>=0||c.topGods.indexOf('比肩')>=0)?'同辈、合伙人、熟人借钱借名':'职场里话多的人')+'；留合同、留记录。'));
    items.push(fact('考试年', listym(exam,'按部就班，别临时抱佛脚。')+'。'));
    items.push(fact('官非 / 合同', (c.topGods.indexOf('伤官')>=0||c.topGods.indexOf('七杀')>=0?'中低：合同、口舌要留证据。':'低：别替人担保。')+'防：'+(badlaw.length?listym(badlaw):'没有集中年份')+'。守法、留痕、别签空白。'));
    var wv='靠硬本事吃饭；'+(HOUR_JOB[hh.hg]?('适合'+HOUR_JOB[hh.hg].split('、').slice(0,3).join('、')+'。'):'')+'要合伙，账先写死。';
    return {id:'work',title:'学业·事业·财富',verdict:wv,html:factList(items)};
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
    items.push(fact('稳不稳', (hasChong?'早婚不稳，变化大。':hasHai||hasXing?'小事磨人，容易积怨。':hasHe?'感情黏，牵挂多。':'稳定度中上。')+'婚灾概率：'+(hasChong?'中高':'中低')+'，不等于必离。'));
    var hh=hourProfile(c), hrel=hh.rels.filter(function(r){return r.i===2||r.j===2;});
    if(hrel.length){
      var hch=hrel.some(function(r){return r.type==='冲';}), hxh=hrel.some(function(r){return r.type==='刑'||r.type==='自刑';}), hhh=hrel.some(function(r){return r.type==='害';}), hhe=hrel.some(function(r){return r.type.indexOf('合')>=0;}), hgt=hrel.some(function(r){return r.type==='天干相冲';}), hfv=hrel.some(function(r){return r.type==='伏吟';});
      var hb=[];
      if(hch) hb.push('住处、钱、孩子的事容易拉扯，先定边界。');
      if(hxh) hb.push('小事容易较劲，别翻旧账。');
      if(hhh) hb.push('越亲越容易内耗，有话当天说开。');
      if(hhe) hb.push('感情黏、牵挂多；太近也要留点空间。');
      if(hgt) hb.push('说话容易顶，先听完再答。');
      if(hfv) hb.push('旧事容易重来，别走老路。');
      if(!hb.length) hb.push('生时和伴侣这头有些牵动；事情会放大，但不一定坏。');
      items.push(fact('生时对婚姻的影响', hb.join('')));
    } else {
      items.push(fact('生时对婚姻的影响', '生时和伴侣这头没有明显牵连：婚姻变动主要看大运流年，不在这一个时辰。'));
    }
    var dayMain=c.P[2].mainGod, dHs=c.P[2].hidden.map(function(x){return x.god;});
    items.push(fact('配偶什么样', '配偶：'+D.tenGods[dayMain].trait+'。'+(sc>0?'务实、会算账、有主见。':'缘分来得慢。')+'相处忌：'+((hasHai||hasXing)?'小事较真、翻旧账。':'话不说清、各自猜。')));
    var peachYears=[]; for(var y2=y0;y2<=y1;y2++){ if(yearMeta(c,y2).zhi===peach) peachYears.push(y2); }
    var topYears=top.map(function(x){return x.m.y;}); var hotYears=top.slice(0,2).map(function(x){return x.m.y;});
    var loveLow=yearsWhere(c,function(m){return m.level==='慎'||m.god==='劫财'||m.god==='伤官';},y0,y1,4);
    var topTxt=topYears.join('、')||'近二十年信号不强';
    var peachTxt=peachYears.join('、')||'近二十年无';
    items.push('<li class="fact-dateblock"><b>桃花年：</b><div class="date-list">'+
      '<div class="date-line"><span class="date-tag">旺</span><span class="date-when">'+topTxt+'</span></div>'+
      '<div class="date-line"><span class="date-tag">标准</span><span class="date-when">'+peachTxt+'</span></div>'+
      '<div class="date-line"><span class="date-tag">收着看</span><span class="date-when">'+listym(loveLow,'—')+'</span></div>'+
      '</div></li>');
    var yearLines=[];
    var show=uniq(topYears.concat(peachYears)).sort(function(a,b){return a-b;}).slice(0,6);
    show.forEach(function(y3){
      var fm=C.getFlowMonths(y3,c.dg), mm=[], m2=[];
      fm.forEach(function(x){ if(x.zhi===peach) mm.push(x); });
      fm.forEach(function(x){ if(flowRel(x.zhi,c.dz)==='合') m2.push(x); });
      var same=mm.length>0&&m2.length>0&&mm.map(function(x){return x.gz;}).join('|')===m2.slice(0,2).map(function(x){return x.gz;}).join('|');
      var parts=[];
      if(same){
        parts.push('<span class="date-tag">旺月 · 合婚</span>');
        mm.forEach(function(x){ parts.push('<span class="date-when">'+x.name+' '+x.gz+'</span><span class="date-range">'+x.startYmd.slice(5)+'–'+x.nextYmd.slice(5)+'</span>'); });
      } else {
        if(mm.length){ parts.push('<span class="date-tag">旺月</span>'); mm.forEach(function(x){ parts.push('<span class="date-when">'+x.name+' '+x.gz+'</span><span class="date-range">'+x.startYmd.slice(5)+'–'+x.nextYmd.slice(5)+'</span>'); }); }
        if(m2.length){ parts.push('<span class="date-tag">合婚月</span>'); m2.slice(0,2).forEach(function(x){ parts.push('<span class="date-when">'+x.name+' '+x.gz+'</span>'); }); }
        if(!mm.length&&!m2.length) parts.push('<span class="date-when">这年没有合月</span>');
      }
      var key=hotYears.indexOf(y3)>=0;
      yearLines.push('<div class="date-line'+(key?' is-key':'')+'"><span class="date-year">'+y3+' '+gzOfYear(y3)+'</span>'+(key?'<span class="date-mark">重点</span>':'')+parts.join('')+'</div>');
    });
    if(yearLines.length) items.push('<li class="fact-dateblock"><b>桃花月：</b><div class="date-list">'+yearLines.join('')+'</div></li>');
    else items.push(fact('桃花月','近二十年没有特别集中的桃花月。'));
    var yrTxt=top.map(function(x){return x.m.y+' '+x.m.gz;}).join('、')||'近二十年没有强烈信号';
    items.push(fact('结婚时机', '应期年份：'+yrTxt+'。最集中：'+(top.length?top[0].m.y+' '+top[0].m.gz:'—')+'。障碍：'+(hasHai||hasXing?'家里或小事上的隔阂':'现实条件、异地或工作节奏')+'。'));
    var rotten=[]; for(var y5=y0;y5<=y1;y5++){ var mm5=yearMeta(c,y5); if((mm5.god==='劫财'||mm5.god==='伤官'||mm5.god==='七杀'||mm5.god==='偏印')&&(mm5.level==='慎'||mm5.rel.indexOf('日冲')>=0)) rotten.push(mm5.y+' '+mm5.gz); }
    items.push(fact('烂桃花', rotten.length?('有。防 '+rotten.slice(0,4).join('、')+'：这些年份容易遇到拉扯、暧昧、旧情回头。'):('以正缘型为主；'+(peachYears.length?'标准桃花年：'+peachYears.join('、'):'近二十年桃花不旺。'))));
    items.push(fact('分手 / 复合', '离婚可能性：'+(hasChong?'中等偏高':'中低')+'；复婚可能性：'+(hasHe?'中等——有合，能谈。':'偏低——先看双方肯不肯改。')+'真到分手，先谈钱、住处、孩子。'));
    var ptxt=hourPartnerText(hh), phead=ptxt?ptxt.split('；')[0]:'';
    var mv=(topYears.length?('慢热，先定边界；重点看 '+topYears.slice(0,2).join('、')+' 年。'):'慢热，先定边界；近二十年桃花信号不强。')+(phead?' '+hh.hname+'：'+phead+'。':'');
    return {id:'marriage',title:'婚姻',verdict:mv,html:factList(items)};
  }

  function buildChildren(c){
    var nowY=new Date().getFullYear(), y0=nowY+1, y1=y0+19;
    var childGods=c.chart.isMale?['正官','七杀']:['食神','伤官'];
    var cn=0; childGods.forEach(function(g){ cn+=c.godCounts[g]||0; });
    var hour=c.P[3], hs=hour.hidden.map(function(x){return x.god;});
    var items=[];
    var hh=hourProfile(c);
    items.push(fact('子女缘', '看子女的星共 '+cn+' 处。'+(cn===0?'缘分晚些，看缘分；':cn<=1?'缘分不重，1个左右或晚得；':cn<=3?'缘分不薄，1–2个；':'子女星多，缘分厚，也操心多；')+'只作倾向，不是现实数量。'));
    var csg=(SHORT_GOOD[hh.hg]||[]).slice(0,3), csb=(SHORT_BAD[hh.hg]||[]).slice(0,3);
    items.push(fact('这个时辰给孩子的劲', (hh.tg.trait||'')+'。'+(csg.length?'好处：'+csg.join('、')+'。':'')+(csb.length?'要防：'+csb.join('、')+'。':'')));
    items.push(fact('孩子性格', hh.hname+'出生：孩子像你，有主见、爱琢磨'+(hs.indexOf('偏印')>=0?'，也有点孤':'')+'。'+(c.fav.indexOf(C.BRANCH_EL[hour.zhi])>=0?'这个时辰落在你的有利处：孩子更容易争气。':'这个时辰不算最有利：走稳路，别逼太紧。')));
    items.push(fact('孩子身体', '这个时辰属'+C.BRANCH_EL[hour.zhi]+'：'+(C.BRANCH_EL[hour.zhi]?D.elements[C.BRANCH_EL[hour.zhi]].tcm.split('、').slice(0,2).join('、'):'—')+'要多留意；换季、作息乱时先看小信号。'));
    items.push(fact('生育时机', '按盘看风险中低；产检别省，别熬夜。参考年：'+listym(yearsWhere(c,function(m){return m.level==='吉'&&childGods.indexOf(m.god)>=0;},y0,y1,4),'顺其自然，先调身体')+'。'));
    var cjob=(HOUR_JOB[hh.hg]||'').split('、').slice(0,2).join('、');
    var cv=(cn===0?'子女缘偏晚':cn<=1?'子女缘不重，约 1 个或晚得':cn<=3?'子女缘不薄，1–2 个':'子女星多，缘分厚，也操心多')+'；孩子'+(hs.indexOf('偏印')>=0?'像你，有主见、爱琢磨':'多半直爽、有主见')+'。'+(cjob?'孩子适合'+cjob+'。':'');
    return {id:'children',title:'子女',verdict:cv,html:factList(items)};
  }

  function buildHealth(c){
    var nowY=new Date().getFullYear(), from=nowY+1, yEnd=nowY+10;
    var low=c.lowEl, top=c.topEl, lowT=D.elements[low].tcm.split('、').slice(0,2).join('、'), topT=D.elements[top].tcm.split('、').slice(0,2).join('、');
    var fEl=starElem(c,'偏财')||starElem(c,'正财')||roleElem(c,'财'), mEl=starElem(c,'正印')||starElem(c,'偏印')||roleElem(c,'印');
    var fT=D.elements[fEl]?D.elements[fEl].tcm.split('、').slice(0,2).join('、'):'—', mT=D.elements[mEl]?D.elements[mEl].tcm.split('、').slice(0,2).join('、'):'—';
    var rels=(c.chart.relations||[]).map(function(r){return r.type;});
    var hai=rels.indexOf('害')>=0;
    var h=[];
    h.push('<h4>你和父母的身体 · 好与坏 10 条</h4>');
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
    h=h.join('');
    var items=[];
    items.push(fact('五行短板', top+'旺、'+low+'弱：防 '+lowT+'，也别让 '+topT+' 一直绷着。'));
    var hh=hourProfile(c);
    items.push(fact('这个时辰的身体', '这个时辰属'+hh.hEl+'：'+(D.elements[hh.hEl]?D.elements[hh.hEl].tcm.split('、').slice(0,2).join('、'):'—')+'要多照顾。'));
    items.push(fact('重点体检年', '重点看 '+lowT+'。体检年：'+listym(yearsWhere(c,function(m){return m.level==='慎'||C.BRANCH_EL[m.zhi]===low;},from,yEnd,4),'规律年度体检')+'。只作重点筛查提示。'));
    items.push(fact('容易反复的年', '每逢 '+low+' 受克、'+top+' 过旺的年份，旧毛病容易反复；重点看 '+listym(yearsWhere(c,function(m){return C.BRANCH_EL[m.zhi]===low||C.BRANCH_EL[m.zhi]===top;},from,yEnd,4),'规律年度体检')+'。'));
    items.push(fact('外伤 / 意外', (c.topGods.indexOf('七杀')>=0?'防冲撞、磕碰：'+listym(yearsWhere(c,function(m){return m.god==='七杀'||m.rel.indexOf('日冲')>=0;},from,yEnd,4),'平常年份也守规矩')+'。':'没有特别重的意外象；守规矩即可。')+'开车、运动别逞强。'));
    items.push(fact('压力峰值', (c.topGods.indexOf('偏印')>=0||c.topGods.indexOf('正印')>=0?'想得多、睡得浅；夜里想到的事第二天再定。':'压力大时容易急、容易上火；运动比硬扛管用。')+'压力峰值：'+listym(yearsWhere(c,function(m){return m.level==='慎'||m.god==='偏印'||m.god==='七杀';},from,yEnd,4),'睡不好、工作挤的时段')+'。'));
    var range=(c.E.trend==='strong'?'约 75–90 岁':c.E.trend==='weak'?'约 70–85 岁':'约 75–88 岁');
    items.push(fact('寿命取象', '按传统寿元取象：'+range+'；关键节点 '+listym(yearsWhere(c,function(m){return m.level==='慎';},from,yEnd,4),'长期')+'。不是医学判断，也不是保证。'));
    items.push(fact('居家调养', '先把采光、通风、睡眠、运动做好；'+(c.fav.length?'多去'+D.elements[c.fav[0]].dir+'，':'')+'少堆杂物。风水是生活习惯。'));
    h+=factList(items);
    var hv=low+'最弱（'+fmtPct(c.pct[low])+'）：'+lowT+'先受累；'+top+'最旺（'+fmtPct(c.pct[top])+'）：'+topT+'别一直绷着。';
    return {id:'health',title:'身体',verdict:hv,html:h};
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
    function drow(x){ return '<div class="date-line"><span class="date-year">'+x.y+' '+x.name+'</span><span class="date-when">'+x.gz+'</span><span class="date-range">'+x.start.slice(5)+'–'+x.next.slice(5)+'</span></div>'; }
    var goodHtml=good.length?good.map(drow).join(''):'<div class="date-empty">不集中。</div>';
    var badHtml=bad.length?bad.map(drow).join(''):'<div class="date-empty">没有特别集中。</div>';
    items.push('<li class="fact-dateblock"><b>未来三年好月 / 坏月：</b><div class="date-groups"><div class="date-group"><span class="date-group-head good">好月</span><div class="date-list">'+goodHtml+'</div></div><div class="date-group"><span class="date-group-head bad">坏月</span><div class="date-list">'+badHtml+'</div></div></div></li>');
    items.push(fact('婚 / 产 / 迁 / 变', '婚恋：'+(marryYears.join('、')||'看桃花年')+'；添丁：'+(childYears.join('、')||'先调身体')+'；迁动／换岗：'+(moveYears.join('、')||'按换运看')+'。'));
    var hh=hourProfile(c);
    var hourMoves=yearsWhere(c,function(m){return m.rel.some(function(x){return x.indexOf('时')===0;});},from,yEnd,5);
    items.push(fact('与生时有关的年', '这些年份容易牵动子女、晚辈或收尾的事：'+listym(hourMoves,'未来十年没有明显的牵动')+'。'));
    items.push(fact('怎么化解', '冲年主动动（搬家、换岗、出差）；不利年不扩张，不担保，合同留痕；有利年敢出手。'+(c.fav.length?('颜色／方位／行业：'+c.fav.map(function(e){return e+'（'+D.elements[e].dir+'，'+D.elements[e].colorName+'）';}).join('、')+'。'):'原局喜忌不分明：按当下需要补，不偏用一边。')));
    items.push(fact('方位与行业', c.fav.length?('优先 '+c.fav.map(function(e){return D.elements[e].dir;}).join('／')+'；行业选 '+c.fav.map(function(e){return D.elements[e].industry.split('、').slice(0,2).join('、');}).join('；')+'。'):'原局喜忌不分明：按当下需要选方向；行业选已有经验、能长期做的。'));
    items.push(fact('改哪里', '最大毛病是“'+c.prof.shadow+'”。做法：'+(c.E.trend==='strong'?'先听完，再决定要不要反驳。':c.E.trend==='weak'?'先做一件小事，别等状态完美。':'先定期限，到点就交卷。')+(c.fav.length?'把“'+c.fav.join('、')+'”活成习惯。':'把作息和节奏调稳，比押一边更重要。')));
    var av='';
    if(good.length) av+='好月先抓 '+good[0].y+' '+good[0].name;
    if(bad.length) av+=(av?'；':'')+'坏月避 '+bad[0].y+' '+bad[0].name;
    if(!av) av='未来三年没有特别集中好月或坏月，按部就班，稳字当头';
    av+='。';
    return {id:'action',title:'未来三年与做法',verdict:av,html:factList(items)};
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
    var hg=hourProfile(c);
    var dy=by.dayun?cleanDetails(by.dayun.html):'', an=by.annual?cleanDetails(by.annual.html):'';
    dy=dy.replace(/<span class="dr-god">[^<]*<\/span>/g,'').replace(/<p><b>这一步：<\/b>[\s\S]*?<\/p>/g,'');
    an=an.replace(/<span class="dy-god">[^<]*<\/span>/g,'').replace(/<span class="dr-god">[^<]*<\/span>/g,'');
    var ds=dsOf(c), nowY=new Date().getFullYear();
    ds.forEach(function(d){
      if(!d.startYear) return;
      var age='<span class="dr-age">'+d.startAge+'–'+d.endAge+'岁</span>';
      var rep='<span class="dr-age">'+d.startAge+'–'+d.endAge+'岁 <i class="dr-yrs">'+d.startYear+'–'+d.endYear+'</i></span>';
      dy=dy.replace(age,rep); an=an.replace(age,rep);
    });
    var cur=null; ds.forEach(function(d){ if(d.startYear<=nowY&&nowY<=d.endYear) cur=d; });
    var dv=cur?('当前 '+cur.startAge+'–'+cur.endAge+'岁 '+cur.ganzhi+'（'+cur.startYear+'–'+cur.endYear+'）：'+cur.level+'。'):'每步十年：性格、身体、行动、宜忌。';
    var ym=yearMeta(c,nowY);
    var av=nowY+' '+ym.gz+'：'+(ym.level==='吉'?'可进':ym.level==='慎'?'先守':'求稳')+'。';
    var dayunSec={id:'dayun',title:'大运',verdict:dv,html:dy};
    var annualSec={id:'annual',title:'流年',verdict:av,html:an};
    var sections=[buildBasics(c),buildCharacter(c),buildHome(c),buildMarriage(c),buildChildren(c),buildHealth(c),buildCourse(c),buildWork(c),dayunSec,annualSec,buildAction(c)];
    sections.forEach(function(s,i){
      s.no=CN_NO[i]||String(i+1);
      s.html=s.html.replace(/。。+/g,'。').replace(/；。/g,'。').replace(/，。/g,'。').replace(/：。/g,'：').replace(/原局/g,'命局');
    });
    var hourGlance=hourSummary(c);
    return {chart:chart,sections:sections,hourGlance:hourGlance};
  }
  BD.buildDetail=buildDetail;
})(typeof window!=='undefined'?window:globalThis);
