(function(global){
  'use strict';
  var C=global.BaziCore, D=global.BAZI_DATA;
  var ELEMS=['木','火','土','金','水'];
  var GOD_ORDER=['比肩','劫财','食神','伤官','正财','偏财','正官','七杀','正印','偏印'];
  var CN_NO=['一','二','三','四','五','六','七','八','九','十','十一','十二'];
  var HE={子:'丑',丑:'子',寅:'亥',卯:'戌',辰:'酉',巳:'申',午:'未',未:'午',申:'巳',酉:'辰',戌:'卯',亥:'寅'};
  var CH={子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'};
  var PEACH={申:'酉',子:'酉',辰:'酉',寅:'卯',午:'卯',戌:'卯',巳:'午',酉:'午',丑:'午',亥:'子',卯:'子',未:'子'};
  var GAN_HE={甲:'己',己:'甲',乙:'庚',庚:'乙',丙:'辛',辛:'丙',丁:'壬',壬:'丁',戊:'癸',癸:'戊'};
  var ROLE={比劫:'同辈、竞争',食伤:'才华、表达',财:'钱财、现实',官杀:'规矩、压力',印:'学习、靠山'};
  var REL_EFFECT={冲:'冲击、变动、换位',合:'牵绊、合作、被合住',半合:'半合，牵动一宫',三合:'合局，力量成形',害:'暗耗、心结、小人',刑:'较劲、摩擦、反复',自刑:'自己跟自己过不去',破:'小破损、计划走样'};
  var POS_SS=['天乙贵人','文昌','禄神','天德','月德','金舆','红鸾','天喜','将星','驿马','华盖','桃花'];
  var NEG_SS=['羊刃','劫煞','亡神','灾煞','孤辰','寡宿','魁罡'];

  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function para(s){ return '<p>'+s+'</p>'; }
  function list(arr,cls){ if(!arr||!arr.length) return ''; return '<ul class="plain-list'+(cls?' '+cls:'')+'">'+arr.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>'; }
  function ol(arr,cls){ if(!arr||!arr.length) return ''; return '<ol class="detail-ol'+(cls?' '+cls:'')+'">'+arr.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ol>'; }
  function uniq(a){ var o=[],seen={}; a.forEach(function(x){ if(!seen[x]){seen[x]=1;o.push(x);} }); return o; }
  function sum(arr){ return arr.reduce(function(a,b){return a+b;},0); }
  function fmtPct(n){ return (Math.round(n*10)/10)+'%'; }
  function roleOf(elem,de){
    var i=ELEMS.indexOf(de), j=ELEMS.indexOf(elem); if(j<0) return '';
    if(j===i) return '比劫'; if(j===(i+4)%5) return '印'; if(j===(i+1)%5) return '食伤'; if(j===(i+2)%5) return '财'; return '官杀';
  }
  function makeCtx(chart){
    var P=chart.pillars, A=chart.analysis, E=A.energy, pct=E.pct;
    var sorted=ELEMS.slice().sort(function(a,b){return pct[b]-pct[a];});
    var godCounts={}; GOD_ORDER.forEach(function(g){godCounts[g]=0;});
    P.forEach(function(p){ if(p.ganGod&&p.ganGod!=='日主') godCounts[p.ganGod]=(godCounts[p.ganGod]||0)+1; p.hidden.forEach(function(h){ godCounts[h.god]=(godCounts[h.god]||0)+1; }); });
    return {chart:chart,P:P,A:A,E:E,pct:pct,fav:A.fav.fav||[],unfav:A.fav.unfav||[],dg:chart.dayGan,de:chart.dayElement,dz:chart.dayZhi,
      topGods:A.topGods||[],pattern:A.pattern,topEl:sorted[0],lowEl:sorted[sorted.length-1],sorted:sorted,godCounts:godCounts,
      prof:D.dayProfiles[chart.dayGan]};
  }
  function featureNames(c){
    var rels=[]; (c.chart.relations||[]).forEach(function(r){
      rels.push(r.label+(REL_EFFECT[r.type]?'（'+REL_EFFECT[r.type]+'）':''));
    });
    return rels;
  }
  function dayunYear(chart,y){ var ds=chart.yun.dayuns||[], out=null; ds.forEach(function(d){ if(d.startYear<=y&&y<=d.endYear) out=d; }); return out; }
  function gzOfYear(y){ return C.JIAZI[((y-4)%60+60)%60]; }
  function flowRel(z1,z2){ if(z2===undefined||z2===null) return ''; if(CH[z1]===z2) return '冲'; if(HE[z1]===z2) return '合'; if(z1===z2) return '重'; return ''; }
  function shenshaList(c){ var out=[],seen={}; c.P.forEach(function(p){ (p.shenSha||[]).forEach(function(s){ if(!seen[s]){seen[s]=1;out.push(s);} }); }); return out; }
  function countByGod(c){ var arr=[]; GOD_ORDER.forEach(function(g){ if(c.godCounts[g]) arr.push(g+'×'+c.godCounts[g]); }); return arr.join('、'); }
  function decadeLevelLine(d){ return d.ganzhi+'（'+d.startAge+'–'+d.endAge+'岁，'+d.startYear+'–'+d.endYear+'）· '+d.ganGod+'／'+d.zhiGod+' · '+d.level; }

  function buildOrigin(c){
    var P=c.P, A=c.A, E=c.E, pct=c.pct, pn=c.pattern.name, prof=c.prof;
    var h='';
    var roots=(E.roots||[]).join('、')||'无明显根';
    var type='正格';
    var fromTxt='';
    if(!E.hasRoots && (E.samePct||0)<20) { type='从格（待复核）'; fromTxt='日主无根、同党力量很弱，按从弱看；但必须再核对月令和干支，不能见弱就从。'; }
    else if((E.samePct||0)>=88) { type='专旺／从强格（待复核）'; fromTxt='同党占 '+fmtPct(E.samePct)+'，日主极旺、根重；是否成专旺，要看有无官杀破格。'; }
    else { fromTxt='日主有根（'+roots+'）、同党 '+fmtPct(E.samePct)+'，按正格论，不按从格。'; }
    var outerNote=(type==='正格'?'外格：未见专旺、从化等特殊成格条件，不另取外格。':'');
    var hua = (P[1].gan && GAN_HE[c.dg]===P[1].gan) ? ('日干'+c.dg+'与月干'+P[1].gan+'相合，有化气之象，但化气还要看月令、化神与全局配合，不轻断。') : ('日干'+c.dg+'与月干'+(P[1].gan||'—')+'不合，未见化气条件，不按化气格论。');
    h+=para('<b>格局定性：</b>'+type+' · '+pn+'。'+fromTxt+hua+' '+outerNote+' '+esc(c.pattern.profile&&c.pattern.profile.text||''));
    h+=para('<b>成格提示：</b>好的一面是'+(c.pattern.profile&&c.pattern.profile.good?esc(c.pattern.profile.good):'格局有可取处')+'；要防的是'+(c.pattern.profile&&c.pattern.profile.bad?esc(c.pattern.profile.bad):'用神被破')+'。');
    h+='<h3>日主强弱与根气</h3>';
    h+=para(c.dg+c.de+'日主生在'+P[1].zhi+'月，月令'+ (c.prof? '得令':'待查') +'。根在 '+roots+'；同党力量 '+fmtPct(E.samePct)+'，'+(E.trend==='strong'?'身旺':E.trend==='weak'?'身弱':'中和')+'，月令状态“'+(E.monthState||'—')+'”。'+(E.hasHelpStem?'天干有比劫、印星帮身，不是孤木。':'天干帮身不多，靠自己硬撑。'));
    h+=para('根深不深，决定你扛不扛得起财官。'+(E.hasRoots?'这盘有根：有底气，但根重也怕过刚。':'这盘根浅：先借平台、借贵人，再谈扩张。'));
    h+='<h3>五行旺衰与流通</h3>';
    var elems=c.sorted.map(function(e){ return e+' '+fmtPct(pct[e]); }).join(' · ');
    h+=para('<b>五行比重：</b>'+elems+'。'+c.topEl+'最旺，'+c.lowEl+'最弱。');
    var chain=c.sorted.map(function(e){return e;}).join(' → ');
    h+=para('<b>流通看法：</b>最旺的是'+c.topEl+'，最弱的是'+c.lowEl+'。'+(pct[c.lowEl]<10?'弱项只有 '+fmtPct(pct[c.lowEl])+'，遇冲遇克先出问题。':'五行相对有气。')+(c.fav.length?('喜用落在 '+c.fav.join('、')+'，方向要先扶起来。'):''));
    h+='<h3>用神与忌神</h3>';
    var favStr=c.fav.map(function(e){return e+'（'+ROLE[roleOf(e,c.de)]+'）';}).join('、');
    var unfStr=c.unfav.map(function(e){return e+'（'+ROLE[roleOf(e,c.de)]+'）';}).join('、');
    h+=para('<b>用神：</b>'+ (favStr||'未定')+'。<b>忌神：</b>'+(unfStr||'未定')+'。首选用神取 '+((c.fav[0])||'—')+'：'+ (c.fav[0]?('它既是'+ROLE[roleOf(c.fav[0],c.de)]+'，也是这盘的解药；先让它透出来、落地。'):'') );
    h+=para('用神不是“缺什么补什么”，是“这盘最需要什么”。忌神也不是坏东西，是“不能再多”的那一边。');
    h+='<h3>调候与寒暖</h3>';
    h+=para('<b>《穷通宝鉴》口径：</b>'+esc(D.climate[P[1].zhi]||'—'));
    var hasFire=P.some(function(p){return C.STEM_EL[p.gan]==='火';})||P.some(function(p){return p.hidden.some(function(h){return C.STEM_EL[h.gan]==='火';});});
    var hasWater=P.some(function(p){return C.STEM_EL[p.gan]==='水';})||P.some(function(p){return p.hidden.some(function(h){return C.STEM_EL[h.gan]==='水';});});
    h+=para('<b>调候是否得力：</b>原局'+c.topEl+'占 '+fmtPct(pct[c.topEl])+'，火 '+fmtPct(pct['火'])+'、水 '+fmtPct(pct['水'])+'。'+(hasFire?'有火透藏，调候有手段；':'火不明显，寒暖调节要多靠行运；')+(hasWater?'有水润泽，不至于干枯。':'水也弱，燥气要留个心。'));
    h+='<h3>十神组合的吉凶倾向</h3>';
    var tg=c.topGods.map(function(g){return g+'（'+D.tenGods[g].short+'）';}).join('、');
    h+=para('<b>最靠前的十神：</b>'+ (tg||'—')+'。<b>全盘计数：</b>'+ (countByGod(c)||'—')+'。');
    var gtxt=[];
    c.topGods.slice(0,4).forEach(function(g){ var t=D.tenGods[g]; if(t) gtxt.push('<b>'+g+'：</b>'+esc(t.trait)+'。'); });
    h+=para(gtxt.join(' '));
    h+='<h3>刑冲合害对格局的影响</h3>';
    var rels=featureNames(c);
    h+=para((rels.length?('原局见：'+esc(rels.join('；'))+'。'):'原局不见明显的冲、合、刑、害（按本引擎口径）。')+'冲则动、合则绊、害则暗耗、刑则内耗。冲合不是绝对吉凶，要看动的是不是用神、绊的是不是财官。');
    h+=para('这盘冲合的关键，落在日支（'+c.dz+'）和月支（'+P[1].zhi+'）上：月日一牵动，婚姻、住处、工作、长辈都会跟着动。');
    h+='<h3>命局清浊与层次</h3>';
    var favPct=sum(c.fav.map(function(e){return pct[e]||0;}));
    var level=favPct>=45?'上等清局：用神有力量，能成事':favPct>=25?'中上之局：有气象，需行运托举':'中平之局：用神偏轻，先求稳、再求进';
    h+=para('<b>层次：</b>'+level+'（喜用五行合计 '+fmtPct(favPct)+'）。清在'+(c.topGods.length?'十神主线清楚、':'')+'日主有根；浊在'+(c.unfav.length?('忌神 '+c.unfav.join('、')+' 占 '+fmtPct(100-favPct)+'，容易把力气用反。'):'用神力量偏轻。'));
    h+=para('命局定底子，行运定高低。原局不是判死刑，运来了能把用神扶起来；运不对，再好的局也会被拖。');
    return {id:'origin',title:'原局定盘',verdict:pn+' · '+(E.trend==='strong'?'身旺':E.trend==='weak'?'身弱':'中和')+' · 喜用 '+c.fav.join(''),html:h};
  }

  var GENERIC_POS=['遇事愿意自己扛，答应的事会尽量做到。','对亲近的人护短，不容易真正记恨。','心里有主见，不容易被人牵着走。','肯学新东西，上手快，愿意亲自试。','讲面子，也在意别人怎么看自己。','情绪来得快，恢复也快，不擅长记仇。','能吃苦，忍得住一时的不顺。','对认定的事有股持续投入的劲。'];
  var GENERIC_NEG=['别人劝得越多，越容易逆着来。','嘴硬，明明在意也说不在意。','容易把压力往自己身上揽。','不擅长示弱，累到不行才开口。','有时候想得比做得多；认死理时转不过弯。','对熟人太直接，话出口才知伤人。','不肯求助，路会越走越窄。','胜负心重，容易把自己逼急。'];
  function buildNature(c){
    var prof=c.prof, h='';
    h+=para('你是'+c.dg+c.de+'日主，像'+esc(prof.image||'—')+'。'+esc(prof.text||''));
    h+=para('好的一面是“'+esc(prof.short||'')+'”，阴影是“'+esc(prof.shadow||'')+'”。下面把好话和丑话分开说，好的别全信，坏的别不当回事。');
    var good=[],bad=[],seen={};
    function push(arr,s){ if(s && !seen[s]){seen[s]=1;arr.push(s);} }
    push(good,'【底色】'+prof.short+'——这是你给人的第一印象，也是你最不费力的部分。');
    push(bad,'【阴影】'+prof.shadow+'——你越不防它，它越容易在熟人面前冒出来。');
    c.topGods.forEach(function(g){ var t=D.tenGods[g]; if(t){ push(good,'【'+g+' · 长】'+t.good+'。'); push(bad,'【'+g+' · 短】'+t.shadow+'。'); } });
    GOD_ORDER.forEach(function(g){ if(c.godCounts[g]>0 && c.topGods.indexOf(g)<0){ var t=D.tenGods[g]; push(good,'【'+g+' · 潜】'+t.good+'。'); push(bad,'【'+g+' · 潜】'+t.shadow+'。'); } });
    if(c.pattern.profile&&c.pattern.profile.good) push(good,'【格局】'+c.pattern.profile.good+'。');
    if(c.pattern.profile&&c.pattern.profile.bad) push(bad,'【格局】'+c.pattern.profile.bad+'。');
    shenshaList(c).forEach(function(s){
      var d=D.shensha[s]||'';
      if(POS_SS.indexOf(s)>=0) push(good,'【'+s+'】'+d+'。');
      else if(NEG_SS.indexOf(s)>=0) push(bad,'【'+s+'】'+d+'。');
      else push(good,'【'+s+'】'+d+'。');
    });
    if(c.E.trend==='strong'){ push(good,'【身旺】有根有气，扛得住事，不轻易服输。'); push(bad,'【过刚】气足容易硬碰硬，先学收劲。'); }
    else if(c.E.trend==='weak'){ push(good,'【身弱】懂得借力，不逞能。'); push(bad,'【底气】底气偏弱，容易还没开始就先怕。'); }
    else { push(good,'【中和】不偏不倚，适应力好。'); push(bad,'【易犹豫】选择太多时，反而容易拖。'); }
    var g=0,n=0;
    while(good.length<15 && g<GENERIC_POS.length){ push(good,GENERIC_POS[g++]); }
    while(bad.length<15 && n<GENERIC_NEG.length){ push(bad,GENERIC_NEG[n++]); }
    h+='<h3>优点 · '+good.length+' 条</h3>' + ol(good,'detail-traits detail-good');
    h+='<h3>缺点 · '+bad.length+' 条</h3>' + ol(bad,'detail-traits detail-bad');
    h+=para('性格不看绝对值。用对了是本事，用过头就是毛病；能改的改，改不了的学会绕开。');
    return {id:'nature',title:'性情详批',verdict:'优点 '+good.length+' 条，缺点 '+bad.length+' 条：先认下，再改。',html:h};
  }

  global.BaziDetail={_ctx:makeCtx,_helpers:{esc:esc,para:para,list:list,ol:ol,uniq:uniq,sum:sum,fmtPct:fmtPct,roleOf:roleOf,flowRel:flowRel,gzOfYear:gzOfYear,dayunYear:dayunYear,shenshaList:shenshaList,countByGod:countByGod,decadeLevelLine:decadeLevelLine,featureNames:featureNames}};

  function _mergeDetail(obj,more){ for(var k in more) obj[k]=more[k]; return obj; }

  function starElem(c,star){
    for(var i=0;i<c.P.length;i++){
      if(c.P[i].ganGod===star) return C.STEM_EL[c.P[i].gan];
      for(var j=0;j<c.P[i].hidden.length;j++){ if(c.P[i].hidden[j].god===star) return C.STEM_EL[c.P[i].hidden[j].gan]; }
    }
    return '';
  }
  function roleElem(c,role){
    var i=ELEMS.indexOf(c.de); if(role==='财') return ELEMS[(i+2)%5]; if(role==='印') return ELEMS[(i+4)%5]; if(role==='官杀') return ELEMS[(i+3)%5]; if(role==='食伤') return ELEMS[(i+1)%5]; return c.de;
  }
  var PARENT_GOOD=['遇事有主见，扛得住家里的硬事，是能拿主意的人。','在外面讲信用、重交情，答应的事往往会想办法做到。','对家庭有责任感，钱和力气都愿意往家里使。','吃得起苦，年轻时的难处也能自己咽下去。','大事上不含糊，真到关键处能护住自家人。'];
  var PARENT_BAD=['脾气偏硬，不太会听劝，认定的事十头牛拉不回。','好面子，难受、缺钱、身体不舒服都容易瞒着不说。','说话直，不会转弯，有时一句好心话听着像训人。','习惯报喜不报忧，累了也硬撑，把压力留给自己。','对旧事或钱偏执着，容易翻旧账，或者省过了头。'];
  var PARENT_ELEM_WORD={木:'心软念旧，重亲情',火:'热心爽快，会张罗',土:'实在能扛，重承诺',金:'讲原则，做事利落',水:'心思活，会变通'};
  function parentBlock(c,isFather){
    var star=isFather?'偏财':'正印', back=isFather?'正财':'偏印';
    var n=c.godCounts[star]||0, n2=c.godCounts[back]||0;
    var e=isFather?(starElem(c,star)||starElem(c,back)||roleElem(c,'财')):(starElem(c,star)||starElem(c,back)||roleElem(c,'印'));
    var pg=c.P[isFather?0:1].ganGod, pga=c.P[isFather?0:1].gan;
    var pt=D.tenGods[pg]||{};
    var name=isFather?'父亲':'母亲';
    var elemWord=PARENT_ELEM_WORD[e]||'';
    var h='<h3>'+name+'</h3>';
    h+=para('看'+name+'，先看'+(isFather?'偏财（父星）与年柱':'正印（母星）与月柱')+'：'+(e||'—')+'气 '+fmtPct(c.pct[e]||0)+(n?'，命里'+star+'见 '+n+' 处':'，命里'+star+'不显')+(n2?'、'+back+'见 '+n2+' 处':'')+'。'+name+'的底色偏“'+elemWord+'”；宫位透 '+pga+'（'+pg+'），'+(pt.trait?esc(pt.trait):'')+'。');
    var good=PARENT_GOOD.slice(0), bad=PARENT_BAD.slice(0);
    if(pt.good) good[2]=pt.good+'。';
    if(pt.shadow) bad[2]=pt.shadow+'。';
    h+='<h4>'+name+' · 优点 5 条</h4>'+ol(good,'detail-traits');
    h+='<h4>'+name+' · 缺点 5 条</h4>'+ol(bad,'detail-traits');
    return {html:h,e:e,n:n};
  }
  function buildKin(c){
    var h='';
    h+=para('六亲这一块，命书只能看亲缘的厚薄和相处模式，不能替你给父母判性格。下面按父星偏财、母星正印和年、月两宫来读。');
    var f=parentBlock(c,true), m=parentBlock(c,false);
    h+=f.html+m.html;
    var fatherElem=f.e, motherElem=m.e;
    var low=c.lowEl, top=c.topEl;
    var lowT=D.elements[low].tcm.split('、').slice(0,2).join('、');
    var topT=D.elements[top].tcm.split('、').slice(0,2).join('、');
    var feT=D.elements[fatherElem]?D.elements[fatherElem].tcm.split('、').slice(0,2).join('、'):'—';
    var meT=D.elements[motherElem]?D.elements[motherElem].tcm.split('、').slice(0,2).join('、'):'—';
    var rel=featureNames(c).join('；')||'无';
    var health=[];
    health.push('<b>自己 · 好</b>：'+(c.E.hasRoots?'有根有气，底子不算薄，'+(c.E.trend==='strong'?'精力起得快，恢复也快。':'懂得省力，不硬撑。'):'底子偏薄，胜在知道借力。'));
    health.push('<b>自己 · 坏</b>：'+low+'最弱（'+fmtPct(c.pct[low])+'），'+lowT+'最先受累；'+low+'弱的人，换季、熬夜、久坐时先出小信号。');
    health.push('<b>自己 · 坏</b>：'+top+'最旺（'+fmtPct(c.pct[top])+'），'+topT+'容易绷得太紧；情绪、睡眠和火气要留个心。');
    health.push('<b>自己 · 注意</b>：原局刑冲合害为“'+rel+'”；有冲有害的年份，容易旧毛病复发，先防不要硬扛。');
    health.push('<b>自己 · 精神</b>：'+(c.topGods.indexOf('偏印')>=0||c.topGods.indexOf('正印')>=0?'想得多、睡得浅；夜里想到的事，第二天再决定。':'压力上来时先动一动，别在房里闷着。'));
    health.push('<b>父亲 · 好</b>：父星落'+fatherElem+'，'+(fatherElem?'底子在'+feT.split('、')[0]+'，平时扛得住；':'底子一般；')+'注意保养就稳。');
    health.push('<b>父亲 · 坏</b>：'+fatherElem+'受克泄时，'+feT+'易先不舒服；'+ (c.godCounts['偏财']>3?'父星过旺，外表强撑，内里更累。':'父星不重，别把小毛病拖成老毛病。'));
    health.push('<b>母亲 · 好</b>：母星落'+motherElem+'，'+(motherElem?'底子在'+meT.split('、')[0]+'，心细会照顾人，也懂自我调整。':'底子一般；')+'');
    health.push('<b>母亲 · 坏</b>：'+motherElem+'弱时，'+meT+'易复发；操心多、睡不好时，比同龄人更容易累。');
    health.push('<b>全家 · 提醒</b>：这是命理倾向，不是诊断；出现不舒服，先去医院。父母体检别省，尤其'+lowT+'。');
    h+='<h3>自己与父母的身体：好与坏（10条）</h3>'+list(health,'detail-health');
    h+=para('六亲关系要“亲而有界”：能帮的领情，帮不了的不背。月日相害、年月相冲的时候，家里最容易因为钱、房子、带娃、亲戚面子起磨擦；把丑话说在前面，比事后翻旧账强。');
    return {id:'kin',title:'六亲与身体',verdict:'父母各有来处，身体各有弱点：孝顺不是把自己搭进去。',html:h};
  }

  global.BaziDetail=_mergeDetail(global.BaziDetail,{buildKin:buildKin});


  function yearMeta(c,y){
    var gz=gzOfYear(y), gan=gz.charAt(0), zhi=gz.charAt(1);
    var rel=[]; ['年','月','日','时'].forEach(function(lab,i){ var rr=flowRel(zhi,c.P[i].zhi); if(rr) rel.push(lab+rr); });
    return {y:y,gz:gz,gan:gan,zhi:zhi,god:C.tenGod(c.dg,gan),zhiGod:C.tenGod(c.dg,C.HIDDEN[zhi][0]),level:C.luckLevel(gan,zhi,c.fav),rel:rel};
  }
  function ys(m){ return m.y+' '+m.gz; }
  function yearsWhere(c,pred,from,to,max){
    var out=[]; for(var y=from;y<=to;y++){ var m=yearMeta(c,y); if(pred(m)){ out.push(ys(m)); if(out.length>=max) break; } } return out;
  }
  function listym(arr,empty){ return arr.length?arr.join('、'):(empty||'这二十年没有特别集中的单一年份，跟着大运走。'); }

  function buildTrend(c){
    var ds=c.chart.yun.dayuns||[], h='', first=ds[0], last=ds[ds.length-1];
    var early=ds[0], youth=ds[1], late=null; ds.forEach(function(d){ if(d.startAge>=54&&!late) late=d; });
    var yg=c.P[0].ganGod, mg=c.P[1].ganGod;
    h+=para('<b>早年家庭环境（0–'+((early&&early.endAge)||18)+'岁）：</b>年柱'+c.P[0].gz+'透'+yg+'（'+D.tenGods[yg].short+'），月柱'+c.P[1].gz+'透'+mg+'。家里的气氛，一半看年上，一半看月上：'+D.tenGods[yg].trait+'；'+D.tenGods[mg].trait+'。你从小先学会的是看大人的脸色，再学会自己拿主意。');
    h+=para('<b>成长轨迹：</b>'+(early?early.ganzhi+'大运（'+early.startAge+'–'+early.endAge+'岁，'+early.startYear+'–'+early.endYear+'）· '+early.level:'')+'。'+(early&&early.level==='吉'?'少年这一段底子顺，读书、长身体都有人搭把手。':early&&early.level==='慎'?'少年这一段管得紧、压力偏早；先别急着证明自己。':'少年这一段平稳，按部就班。')+'年支与日支的刑冲合害，是家里最容易反复的地方；月日一害，成年后还会带进亲密关系。');
    if(youth) h+=para('<b>青年阶段学业与起步机遇（'+youth.startAge+'–'+youth.endAge+'岁）：</b>'+youth.ganzhi+' 大运，'+youth.ganGod+'／'+youth.zhiGod+'，'+youth.level+'。'+(youth.level==='吉'?'这十年顺，学业、证书、第一份平台都有机会；但要防顺过头，心浮。':'这十年以试错为主，别怕换路；先拿到一个能拿得出手的资格。')+'学习看印星、官杀和食伤：'+(c.topGods.indexOf('偏印')>=0||c.topGods.indexOf('正印')>=0?'印星在盘，适合靠学历、证书、老师带；':'印星不靠前，靠兴趣和动手更出成绩；')+(c.topGods.indexOf('食神')>=0||c.topGods.indexOf('伤官')>=0?'食伤也强，脑子活、嘴快；偏科不怕，先有一门拿得出手。':'') );
    var mids=ds.filter(function(d){return d.startAge>=34&&d.startAge<54;});
    h+=para('<b>中年事业高度与成就上限（34–53岁）：</b>'+ (mids.length?mids.map(function(d){return d.ganzhi+'（'+d.startAge+'–'+d.endAge+'岁）'+d.ganGod+'／'+d.zhiGod+'·'+d.level;}).join('；')+'. ':'') + '这盘的用神是 '+c.fav.join('、')+'；中年最怕的不是没机会，是拿忌神 '+c.unfav.join('、')+' 的脾气硬闯。上限看行运能不能把用神扶起来。');
    if(late) h+=para('<b>晚年生活状态与归宿（'+late.startAge+'岁后）：</b>起始 '+late.ganzhi+' 大运，'+late.ganGod+'／'+late.zhiGod+'，'+late.level+'。时柱'+c.P[3].gz+'主晚景，透'+c.P[3].ganGod+'，藏'+c.P[3].hidden.map(function(x){return x.god;}).join('、')+'。'+(late.level==='吉'?'晚景有人靠、有闲心；':late.level==='慎'?'晚景要早安排，钱和住处先落定；':'晚景平淡，规律过日子最稳；')+'这一柱带 '+((c.P[3].shenSha||[]).join('、')||'无奇神煞')+'。');
    var favPct=sum(c.fav.map(function(e){return c.pct[e]||0;}));
    var caiE=roleElem(c,'财'), guanE=roleElem(c,'官杀'), yinE=roleElem(c,'印');
    h+=para('<b>一生财富总体量级与来源：</b>'+(c.fav.indexOf(caiE)>=0?'财星为用，能担财；主要来源是'+D.elements[caiE].industry.split('、').slice(0,3).join('、')+'。钱是赚得到的，但要靠行运和守规矩。':'财星不在喜用里，钱要靠专业、平台和稳工资，不要押横财。')+'用神合计 '+fmtPct(favPct)+'，原局不算富厚，属于'+(favPct>=45?'能给到上等':favPct>=25?'中上、靠运托举':'中平偏稳、先求安全')+'的盘。');
    h+=para('<b>财富层次与偏向：</b>层次按喜用看为'+(favPct>=45?'上等':favPct>=25?'中上':'中平')+'；偏向'+(c.fav.indexOf(caiE)>=0?'正财＋专业积累，靠本事慢慢变厚':'稳工资、平台和长期积累')+'，不靠横财。');
    h+=para('<b>社会地位与影响力范围：</b>'+(guanE&&c.fav.indexOf(guanE)>=0?'官杀为用，适合在有规矩的平台、管理岗、体制内或强组织里被看见；':'官杀不靠前，名气更多来自专业和口碑，不来自头衔。')+'影响范围先从'+(c.fav.length?D.elements[c.fav[0]].dir:'身边')+'这一路开始，做的是“让人信得过”的活。');
    var domains=[]; c.topGods.forEach(function(g){ var d=D.tenGods[g].domain; if(d) d.split('、').forEach(function(x){ if(domains.indexOf(x)<0) domains.push(x); }); });
    h+=para('<b>天赋领域与擅长方向：</b>'+(domains.slice(0,9).join('、')||'靠一门实打实的本事')+'。天赋不是“什么都不用学”，是同样花一小时，你比别人学得快的那一段。');
    h+=para('<b>性格核心特质与行为模式：</b>'+esc(c.prof.text)+' 遇事先看'+c.topGods[0]+'的反应：'+D.tenGods[c.topGods[0]].trait+'。');
    var tp=[]; ds.forEach(function(d){ if(d.startYear) tp.push(d.startYear+' '+d.ganzhi); });
    h+=para('<b>重大转折年份区间：</b>大运换挡：'+(tp.slice(0,6).join('、')||'—')+'；日支被冲或合的流年：'+listym(yearsWhere(c,function(m){return m.rel.indexOf('日冲')>=0||m.rel.indexOf('日合')>=0;},new Date().getFullYear()+1,new Date().getFullYear()+18,5))+'。换挡年份不是灾，是换舞台；身体、合同和住处先准备好。');
    h+=para('<b>整体运势起伏周期规律：</b>'+ds.map(function(d){return d.startAge+'–'+d.endAge+' '+d.level;}).join('；')+'。运势像楼梯：'+ (ds.some(function(d){return d.level==='吉';})?'有上有平，吉年要敢走，平年要守住，慎年先别折腾。':'以平缓为主，少赌。'));
    return {id:'trend',title:'人生大势',verdict:'早年看出处，中年看用神，晚年看时柱：一步一步来。',html:h};
  }

  function buildCareer(c){
    var h='', y0=new Date().getFullYear()+1, y1=y0+19;
    var fav=c.fav, unf=c.unfav;
    var inds=[]; fav.forEach(function(e){ D.elements[e].industry.split('、').forEach(function(x){ if(inds.indexOf(x)<0) inds.push(x); }); });
    var roletes=fav.map(function(e){return e+'（'+ROLE[roleOf(e,c.de)]+'）';}).join('、');
    h+=para('<b>适合的职业方向与行业属性：</b>喜用是 '+roletes+'。行业优先：'+(inds.slice(0,8).join('、')||'靠平台的专业工作')+'。先看行业属不属于喜用，其次再看岗位。');
    h+=para('<b>学历与学习能力倾向：</b>'+((c.topGods.indexOf('正印')>=0||c.topGods.indexOf('偏印')>=0)?'印星靠前：记忆力、悟性、文科或专业资格考试是长项；读书不要只靠兴趣，要拿证。':'印星不占主线：不一定爱死记硬背，动手、作品、实践经验更能给你加分。')+(c.topGods.indexOf('食神')>=0||c.topGods.indexOf('伤官')>=0?'食伤也强：脑子快、表达强，适合创意、技术、传播；偏科不怕，怕的是没有一门做到尖。':'')+'学习类型偏'+(c.topGods.indexOf('偏印')>=0?'钻研型：适合冷门、深挖、一个人也能推进的科目。':c.topGods.indexOf('正印')>=0?'系统型：按教材、按大纲最有效。':c.topGods.indexOf('伤官')>=0||c.topGods.indexOf('食神')>=0?'兴趣型：先做出作品，再回头补短板。':'实操型：边做边学。'));
    var zheng=c.godCounts['正财']||0, pian=c.godCounts['偏财']||0;
    h+=para('<b>正财稳定性与偏财投机性：</b>命里正财 '+zheng+' 处、偏财 '+pian+' 处。'+(zheng>0?'正财在，工资、正业、稳定收入是你的底。':'正财不显，稳定工资未必是你最强的路。')+(pian>0?'偏财见，外快、项目、人情财会来；见好就收，别把运气当本事。':'偏财不显，别把投机当主业。')+(fav.indexOf(roleElem(c,'财'))>=0?'财星为用，你担得住财；':'财星不是第一用神，钱要挣得更稳、更慢。'));
    var biPct=c.pct[c.de]||0;
    var startupWord=(c.fav.indexOf(roleElem(c,'财'))>=0&&(c.topGods.indexOf('食神')>=0||c.topGods.indexOf('伤官')>=0))?'中等偏上（有财路，靠作品与团队）':(c.E.trend==='strong'?'中等（有冲劲，成败在合伙和现金流）':'中等偏下（先借平台，别急着自己扛）');
    h+=para('<b>创业成功率与合伙吉凶：</b>按盘面，创业成功率'+startupWord+'。'+(biPct>=30?'比劫重（自身五行'+fmtPct(biPct)+'），你自带一股闯劲，也容易“兄弟式合伙”；合伙可以，账先写死：分成、退出、谁担责，一条条写清楚。单打独斗能起势，走远要靠团队。':'自身力量不算太强，创业别急着一个人扛；先跟平台或靠谱的人学门道。')+'合伙的忌讳：用感情代替合同、用面子代替现金流。');
    var prom=yearsWhere(c,function(m){return m.level!=='慎'&&(m.god==='正官'||m.god==='七杀');},y0,y1,4);
    var move=yearsWhere(c,function(m){return m.level!=='慎'&&(m.god==='食神'||m.god==='伤官'||m.rel.indexOf('日冲')>=0||m.rel.indexOf('月冲')>=0);},y0,y1,4);
    var exam=yearsWhere(c,function(m){return m.level!=='慎'&&(m.god==='正印'||m.god==='偏印'||m.god==='食神'||m.god==='伤官');},y0,y1,4);
    var help=yearsWhere(c,function(m){return m.level==='吉'&&(m.god==='正印'||m.god==='偏印');},y0,y1,4);
    var risk=yearsWhere(c,function(m){return m.level==='慎'||(m.god==='七杀'||m.god==='劫财')&&m.rel.indexOf('日冲')>=0;},y0,y1,4);
    h+=para('<b>职场晋升关键年份：</b>'+listym(prom,'未来二十年没有单一年份特别突出；升迁看平台，别只看流年。')+'。这些年份正官／七杀透出，考核、竞聘、调岗容易找上门；接得住，位置才稳。');
    h+=para('<b>跳槽或转行最佳时机：</b>'+listym(move,'先忍一忍；等食伤、冲动的年份再动。')+'。换路线可以，别裸辞；先找下家、先攒作品。');
    h+=para('<b>投资盈亏概率与风险期：</b>盈亏倾向：'+(fav.indexOf(roleElem(c,'财'))>=0?'盈亏参半，偏财年有赚的机会，但只做你懂的、看得见的；':'偏保守，偏财不是强项，投资宜小、宜慢；')+'关注这些风险年：'+listym(risk,'二十年内没有集中的爆雷年。')+'。'+((c.godCounts['偏财']>0||c.godCounts['劫财']>0)?'偏财、劫财重的年份，容易有人递项目、借钱、劝你上车；合同先看，再谈钱。':'别听“稳赚”两个字；不懂就不投。'));
    h+=para('<b>贵人出现领域与年份：</b>'+listym(help,'贵人不在流年，在平台与长辈里。')+'。贵人多在'+(c.fav.indexOf(roleElem(c,'印'))>=0?'长辈、老师、平台、资质':c.fav.indexOf(roleElem(c,'食伤'))>=0?'同行、作品、老师':'同事、朋友')+'这一线；开口之前先拿作品或资格。');
    h+=para('<b>小人干扰类型与防范期：</b>'+listym(risk,'低调一点，少惹是非。')+'。小人不一定是坏人，更多是来分你钱、借你名、拉你站队的人；'+((c.topGods.indexOf('劫财')>=0||c.topGods.indexOf('比肩')>=0)?'同辈、合伙人、熟人最容易开口；':'职场里话多的人，少交底。')+'合同、转账、聊天记录都留痕。');
    h+=para('<b>考试升学运势与关键节点：</b>'+listym(exam,'按部就班，别临时抱佛脚。')+'。印星、食伤年有利考试与作品；把报名、复习节点排好，别等运气。');
    var badlaw=yearsWhere(c,function(m){return m.level==='慎'&&(m.god==='伤官'||m.god==='七杀');},y0,y1,3);
    h+=para('<b>官非诉讼概率与化解方向：</b>概率'+(c.topGods.indexOf('伤官')>=0||c.topGods.indexOf('七杀')>=0?'中低：有口舌、合同、规则上的风险，属于要留证据的那类；':'低：本来不重，但别替人担保。')+'重点防：'+listym(badlaw,'无明显集中年份。')+'。化解不是烧香：守法、留痕、别签空白、别帮人顶名；用神为'+fav.join('、')+'，走正规平台和流程。');
    return {id:'career',title:'事业·学业·财富',verdict:'行业选喜用，学历补硬证，钱走稳路，合伙先写账。',html:h};
  }

  function buildMarriage(c){
    var h='', y0=new Date().getFullYear()+1, y1=y0+19;
    var peach=PEACH[c.dz], peachYear=PEACH[c.P[0].zhi]||peach;
    var spouseGods=c.chart.isMale?['正财','偏财']:['正官','七杀'];
    var sc=0; spouseGods.forEach(function(g){ sc+=c.godCounts[g]||0; });
    var dre=(c.chart.relations||[]).filter(function(r){return r.i===2||r.j===2;});
    var hasChong=dre.some(function(r){return r.type==='冲';}), hasHai=dre.some(function(r){return r.type==='害';}), hasXing=dre.some(function(r){return r.type==='刑'||r.type==='自刑';}), hasHe=dre.some(function(r){return r.type==='六合'||r.type==='半合'||r.type==='三合';});
    h+=para('<b>婚姻稳定程度与婚灾概率：</b>'+(hasChong?'日支（婚姻宫）逢冲，早婚不稳，变化大；':hasHai||hasXing?'日支带害／刑：不是大灾，是小事磨人，容易积怨；':hasHe?'日支有合，感情黏、牵挂多；':'婚姻宫相对安静，稳定度中上。')+'婚灾概率按盘看为'+(hasChong?'中高':'中低')+'，不等于必然离；关键在'+(hasHai||hasXing?'把小事说开':'把条件和边界定清')+'。');
    var dayMain=c.P[2].mainGod, dHs=c.P[2].hidden.map(function(h){return h.god;});
    h+=para('<b>配偶性格特征与相处模式：</b>日支'+c.P[2].zhi+'藏'+dHs.join('、')+'，主气为'+dayMain+'：'+D.tenGods[dayMain].trait+'。'+(c.chart.isMale?'男命以财为妻星':'女命以官杀为夫星')+'，命中'+spouseGods.join('、')+'共 '+sc+' 处。'+(sc>0?'对方多半是实实在在过日子的人，会算账、有主见；':'夫妻星不重，缘分来得慢，别急着定。')+'相处最忌'+((hasHai||hasXing)?'小事较真、翻旧账':'一句话不说清、各自猜')+'。');
    var ranking=[];
    for(var y=y0;y<=y1;y++){
      var m=yearMeta(c,y); var s=0;
      if(spouseGods.indexOf(m.god)>=0) s+=3;
      if(flowRel(m.zhi,c.dz)==='合') s+=3;
      if(m.zhi===peach) s+=2;
      if(m.zhi===peachYear && m.zhi!==peach) s+=1;
      if(m.level==='吉') s+=1; if(m.level==='慎') s-=1;
      if(flowRel(m.zhi,c.dz)==='冲') s-=2;
      if(flowRel(m.zhi,c.dz)==='重') s-=1;
      if(s>=3) ranking.push({m:m,s:s});
    }
    ranking.sort(function(a,b){return b.s-a.s;});
    var top=ranking.slice(0,5);
    var yrTxt=top.map(function(x){return ys(x.m);}).join('、')||'近二十年没有强烈的婚恋信号；先把自己过好。';
    h+=para('<b>结婚／恋爱最佳时机与障碍：</b>按“夫妻星透干＋合婚姻宫＋桃花”三条筛，命理应期年份：<b>'+yrTxt+'</b>。最集中的是'+(top.length?ys(top[0].m):'—')+'。障碍在'+(hasHai||hasXing?'家里或小事上的隔阂；':'现实条件、异地或工作节奏；')+'先谈钱、住处和父母边界，再谈婚礼。');
    h+='<h3>桃花旺年与旺月</h3>';
    var peachYears=[]; for(var y2=y0;y2<=y1;y2++){ if(yearMeta(c,y2).zhi===peach) peachYears.push(y2); }
    var loveLow=yearsWhere(c,function(m){return m.level==='慎'||m.god==='劫财'||m.god==='伤官';},y0,y1,4);
    h+=para('<b>恋爱桃花旺衰年份：</b>旺：'+(top.length?top.map(function(x){return ys(x.m);}).join('、'):'近二十年内桃花信号不强')+'；标准桃花年：'+(peachYears.length?peachYears.join('、'):'近二十年无')+'；收着看：'+listym(loveLow,'—')+'。');
    var show=[]; top.forEach(function(x){show.push(x.m.y);}); peachYears.forEach(function(y3){if(show.indexOf(y3)<0)show.push(y3);});
    show.sort(function(a,b){return a-b;});
    show.slice(0,6).forEach(function(y4){
      var fm=C.getFlowMonths(y4,c.dg); var mm=[];
      fm.forEach(function(x){ if(x.zhi===peach) mm.push(x); });
      var m2=[]; fm.forEach(function(x){ if(flowRel(x.zhi,c.dz)==='合') m2.push(x); });
      var txt='<b>'+y4+' '+gzOfYear(y4)+'</b>：';
      if(mm.length) txt+='桃花月 <b>'+mm.map(function(x){return x.name+' '+x.gz+'（'+(x.startYmd.slice(5))+'–'+x.nextYmd.slice(5)+'）';}).join('、')+'</b>；'; else txt+='没有标准桃花月；';
      if(m2.length) txt+='合婚姻宫月 '+m2.slice(0,2).map(function(x){return x.name+' '+x.gz;}).join('、')+'，次旺。';
      else txt+='其他月份看夫妻星透出月。';
      h+='<p>'+txt+'</p>';
    });
    var rotten=[]; for(var y5=y0;y5<=y1;y5++){ var mm=yearMeta(c,y5); if((mm.god==='劫财'||mm.god==='伤官'||mm.god==='七杀'||mm.god==='偏印') && (mm.level==='慎'||mm.rel.indexOf('日冲')>=0)) rotten.push(ys(mm)); }
    h+=para('<b>有没有烂桃花：</b>'+(rotten.length?'有烂桃花信号。重点防 '+rotten.slice(0,4).join('、')+'：偏印／劫财／七杀年容易遇到拉扯、暧昧、旧情回头，或有人图你资源。':'桃花以正缘型为主；'+(peachYears.length?'标准桃花年在 '+peachYears.join('、')+'，遇到的不一定坏，但别被甜言蜜语推着走。':'近二十年桃花不旺，更要把精力放在自己身上。'))+' '+((top.length&&top[0].m.god==='正财'||top.length&&top[0].m.god==='正官')?'排在最前的那个，多半是正缘，不是烂桃花。':'看人，别看热度。'));
    h+=para('<b>离婚复婚可能性与条件：</b>离婚可能性按盘看为'+(hasChong?'中等偏高':'中低')+'；复婚可能性'+(hasHe?'中等——有合，能谈':'偏低——先看双方肯不肯改')+'。'+(hasChong?'冲日支的年份（如 '+listym(yearsWhere(c,function(m){return m.rel.indexOf('日冲')>=0;},y0,y1,3),'—')+'）最容易起大变；冲不是离，是先把话说开。':'大冲不多，主要是日积月累的冷和忍')+'。真到分手，先把钱、住处、孩子说清；复婚窗口看合日支年（'+listym(yearsWhere(c,function(m){return m.rel.indexOf('日合')>=0;},y0,y1,3),'—')+'）。别靠情绪回头，改掉老问题再谈。');
    h+='<h3>子女与家庭</h3>';
    var childGods=c.chart.isMale?['正官','七杀']:['食神','伤官'];
    var cn=0; childGods.forEach(function(g){ cn+=c.godCounts[g]||0; });
    var hour=c.P[3], hs=hour.hidden.map(function(x){return x.god;});
    h+=para('<b>子女缘分与数量倾向：</b>'+(c.chart.isMale?'男命以官杀为子女星':'女命以食伤为子女星')+'，命中'+childGods.join('、')+'共 '+cn+' 处。'+(cn===0?'子女星不显，缘分来得晚、看缘分；':cn<=1?'子女星不重，倾向 1 个左右，或晚得；':cn<=3?'子女缘不薄，可能有 1–2 个；':'子女星多，缘分厚，但也操心多；')+'这只是倾向，不是现实数量。');
    h+=para('<b>子女性格与成就倾向：</b>时柱'+hour.gz+'主子女宫，透'+hour.ganGod+'（'+D.tenGods[hour.ganGod].short+'），藏'+hs.join('、')+'。'+(hs.indexOf('偏印')>=0?'孩子像你，爱琢磨、有主见，也有点孤；':'孩子多半性子直、心不软；')+'成就看时柱有没有用：'+(c.fav.indexOf(C.BRANCH_EL[hour.zhi])>=0?'时支落在喜用，孩子更容易争气；':'时支不是第一用神，孩子走稳路、别逼太紧。'));
    h+=para('<b>子女身体与生育健康风险：</b>时支'+hour.zhi+'属'+C.BRANCH_EL[hour.zhi]+'，'+( C.BRANCH_EL[hour.zhi]?D.elements[C.BRANCH_EL[hour.zhi]].tcm.split('、').slice(0,2).join('、'):'—')+'是孩子体质上要多留意的地方；换季和作息乱时先看小信号。生育健康风险按盘看为'+(cn===0?'中低，先把身体调好':'中低，按医嘱产检，别熬夜')+'；生育最佳参考年份：'+listym(yearsWhere(c,function(m){return m.level==='吉'&&childGods.indexOf(m.god)>=0;},y0,y1,4),'顺其自然，先调好身体。')+'。');
    h+=para('<b>六亲关系亲疏与助力程度：</b>年柱'+c.P[0].gz+'、月柱'+c.P[1].gz+'是原生家庭，日柱'+c.P[2].gz+'是你自己的小家。'+(hasHai||hasXing?'月日相害／刑，亲缘近而磨擦多；':'亲缘不淡。')+'助力程度：'+(c.fav.indexOf(roleElem(c,'印'))>=0?'长辈、资源对你有用，助力偏强；':'长辈能给的有限，主要靠自己。')+'对父母孝顺要有边界，对伴侣偏爱要有分寸。');
    h+=para('<b>家庭矛盾焦点与调和方向：</b>焦点多半在“父母插手、钱怎么花、孩子怎么带”。调和方向：先夫妻定口径，再跟两边父母说；钱、住处、带娃分工写成约定；'+(hasHai||hasXing?'一句一句说清，不翻旧账。':'有事先说开，别冷战。'));
    return {id:'marriage',title:'婚姻与子女',verdict:'婚看夫妻宫，缘看桃花年；先定边界，再谈深情。',html:h};
  }

  _mergeDetail(global.BaziDetail,{buildTrend:buildTrend,buildCareer:buildCareer,buildMarriage:buildMarriage});


  var GOD_ADV={
    '比肩':{change:['更想自己拿主意，不爱听安排','更在意同辈情面，容易被朋友拉走','胜负心变重，跟熟人也要争个高下'],body:['肩颈、筋骨容易紧；运动别硬撑，熬夜后恢复慢。','压力上来容易失眠，先睡够。'],good:['自己扛事，执行更硬','同辈能搭手，适合组队'],bad:['太轴，听不进劝','功劳和钱容易被平分'],do:['自己做主、单点突破','找同行合作，规则写清'],avoid:['盲目合伙、替人担保','为了面子硬争输赢']},
    '劫财':{change:['花钱变松，朋友一叫就到','行事更敢赌、更爱出头','脾气变急，容易被人情绑架'],body:['肝火、睡眠、磕碰；情绪上来先离开现场。'],good:['敢闯，硬仗能顶上','人脉活，能打开局面'],bad:['替人背账、冲动消费','心软被人拿捏'],do:['跑市场、拓人脉、打硬仗','先把账和退出写清'],avoid:['借钱担保、情绪下单','酒后做决定']},
    '食神':{change:['心宽些，更愿意享受生活','更想学手艺、做作品','嘴甜、有耐心，不爱争'],body:['脾胃、体重、血糖留意；好吃好睡别过量。'],good:['靠手艺和口碑得机会','心态稳，能慢工出细活'],bad:['图舒服，容易拖','只想喜欢，不看期限'],do:['学艺、创作、考证','把作品拿给人看'],avoid:['懒散拖沓、贪嘴熬夜','只享乐不交作业']},
    '伤官':{change:['更想表达，嘴变快','更不耐烦死规矩，想换路','情绪外露，脾气变大'],body:['咽喉、眼睛、神经和睡眠；别熬夜刷手机。'],good:['脑子快，创意和表达强','敢挑战旧做法'],bad:['傲气，说太快得罪人','不服管，跟上级顶牛'],do:['内容、技术、设计、提案','先拿作品，再谈条件'],avoid:['当众顶撞、裸辞','把气话当决定']},
    '正财':{change:['更务实，关心收入和存款','更顾家，开始算长远账','更求稳，不爱冒险'],body:['脾胃、腰和久坐；别忙到不吃饭。'],good:['赚钱踏实，能存住','重责任，家事有交代'],bad:['太计较小钱','怕变动，错过机会'],do:['谈工资、做预算、跑正业','签合同、盯回款'],avoid:['乱投资、充面子','为小钱伤感情']},
    '偏财':{change:['社交变多、心思变活','更想赚外快、抓机会','心变野，注意力容易散'],body:['应酬多，肝胆脾和睡眠先乱；少酒。'],good:['人脉活，机会多','会看市场，动作快'],bad:['贪快，投资冒险','花钱快，人情账多'],do:['见人、谈项目、做副业试点','落袋为安，先小后大'],avoid:['重仓、借贷投资','把应酬当本事']},
    '正官':{change:['更守规矩，在意名分','责任感上来，愿意接担子','对自己要求更高，压力更大'],body:['压力型失眠、颈椎、肠胃；别硬撑。'],good:['有平台缘，适合被看见','守规则，能拿正职和名声'],bad:['太在意评价，活得紧','怕犯错，不敢试新'],do:['考编、评审、带团队','合同流程做合规'],avoid:['走捷径、越级硬顶','为了面子乱承诺']},
    '七杀':{change:['更敢打硬仗，胆大','脾气更急，防备心强','压力推着走，停不下来'],body:['意外磕碰、急性病、心火和睡眠；别熬夜开车。'],good:['抗压强，急难能出头','执行快，有威势'],bad:['暴躁，容易树敌惹是非','硬扛，身体先报警'],do:['接挑战任务，搞竞争','留证据，走程序'],avoid:['硬碰硬、酒后驾车','夜里做重大决定']},
    '正印':{change:['更想学习、考证','更听长辈、老师的话','心软，也容易依赖'],body:['脾胃、睡眠、鼻炎等小毛病；动起来。'],good:['有贵人、证书和文书运','记得住，学得进'],bad:['想得多做得少','太依赖靠山'],do:['考试、进修、拿证、找导师','文书合同，走正规渠道'],avoid:['只学不做、等安排','听信过度承诺']},
    '偏印':{change:['更爱琢磨，想得深','更孤，不太愿解释','直觉强，也更容易多疑'],body:['失眠、神经衰弱、肠胃；别夜里反刍。'],good:['冷门专长，悟性高','适合研究、策略、幕后'],bad:['钻牛角尖，疑心重','独来独往，错过协作'],do:['学冷门、做研究、练硬功','一个人也能推进的活'],avoid:['闭门造车、猜疑别人','钻牛角尖到深夜']}
  };
  function advOf(g){ return GOD_ADV[g]||GOD_ADV['比肩']; }
  function advHTML(adv){
    var h='<div class="detail-adv-block"><h5>行动和思维优劣</h5><ul class="plain-list detail-adv">';
    adv.good.forEach(function(x){h+='<li><b>优</b> '+esc(x)+'。</li>';});
    adv.bad.forEach(function(x){h+='<li><b>劣</b> '+esc(x)+'。</li>';});
    h+='</ul></div>';
    return h;
  }
  function doHTML(adv){
    var h='<div class="detail-adv-block"><h5>适宜与忌讳</h5><ul class="plain-list detail-adv">';
    adv.do.forEach(function(x){h+='<li><b>宜</b> '+esc(x)+'。</li>';});
    adv.avoid.forEach(function(x){h+='<li><b>忌</b> '+esc(x)+'。</li>';});
    h+='</ul></div>';
    return h;
  }
  function relTip(c,relArr){
    var out=[];
    relArr.forEach(function(s){ var lab=s.charAt(0), r=s.charAt(1); var names={年:'年柱·长辈/祖上/住处',月:'月柱·父母/工作/同辈',日:'日柱·自己/婚姻/住处',时:'时柱·子女/晚辈/项目'}; var verb={冲:'逢冲：动、换、分离或冲突',合:'逢合：被牵住、合作或感情粘连',重:'伏吟：旧事重来、原地打转'}; out.push(names[lab]+verb[r]); });
    return out.length?('流年动象：'+out.join('；')+'。'):'';
  }

  function buildDayun(c){
    var h='', nowY=new Date().getFullYear(), ds=c.chart.yun.dayuns||[], cur=dayunYear(c.chart,nowY);
    h+=para('大运看十年的底色，流年看一年的天气。这一步十年顺，不等于每年都顺；天时好，也要自己肯走路。下面十步大运，一步一断。');
    h+=para('当前是 <b>'+(cur?cur.ganzhi+'（'+cur.startAge+'–'+cur.endAge+'岁，'+cur.startYear+'–'+cur.endYear+'）· '+cur.ganGod+'／'+cur.zhiGod+' · '+cur.level:'—')+'</b>。');
    ds.forEach(function(d){
      var adv=advOf(d.ganGod), isCur=cur&&d.index===cur.index;
      var rel=flowRel(d.zhi,c.dz);
      var relTxt=rel==='冲'?'运支冲日支：这十年多搬家、换岗、感情起波；':rel==='合'?'运支合日支：这十年容易被合作、家庭、感情牵住；':rel==='重'?'运支伏吟日支：旧事、老朋友、旧毛病会再来：':'';
      h+='<details class="detail-run'+(isCur?' is-current':'')+'"'+(isCur?' open':'')+'><summary><span class="dr-age">'+d.startAge+'–'+d.endAge+'岁</span><span class="dr-gz">'+d.ganzhi+'</span><span class="dr-god">'+d.ganGod+'／'+d.zhiGod+'</span><span class="dr-lv lv-'+d.level+'">'+d.level+'</span></summary>';
      h+='<div class="detail-runbody">';
      h+=para('<b>这一步：</b>'+d.startYear+'–'+d.endYear+'，透 '+d.ganGod+'（'+D.tenGods[d.ganGod].short+'），支藏 '+d.zhiGod+'（'+D.tenGods[d.zhiGod].short+'）。'+relTxt);
      h+='<h5>性格变化</h5>'+ol(adv.change,'detail-traits');
      h+='<h5>身体情况</h5>'+list(adv.body.slice(0,2),'detail-health');
      h+=advHTML(adv)+doHTML(adv);
      h+='</div></details>';
    });
    return {id:'dayun',title:'大运详批',verdict:'十年看一步：哪步顺、哪步守，先把当下的路走好。',html:h};
  }

  function buildAnnual(c){
    var h='', nowY=new Date().getFullYear(), ds=c.chart.yun.dayuns||[];
    h+=para('以下流年按十步大运分组，逐年列出；共 '+ds.length*10+' 个年份。每一年都写：性格变化 3 条、身体 1–2 条、行动和思维优劣（优／劣）、适宜与忌讳。流年只是“天气”，不能代替你自己的判断。');
    h+=para('点开每个大运和流年看细项。当前年份 <b>'+nowY+'</b> 已打开；其余收起，避免一次看太多。');
    ds.forEach(function(d){
      var isCurGroup=(nowY>=d.startYear&&nowY<=d.endYear);
      h+='<details class="detail-run detail-yeargroup"'+(isCurGroup?' open':'')+'><summary><span class="dr-age">'+d.startAge+'–'+d.endAge+'岁</span><span class="dr-gz">'+d.ganzhi+'</span><span class="dr-god">'+d.ganGod+'／'+d.zhiGod+'</span><span class="dr-lv lv-'+d.level+'">'+d.level+'</span></summary><div class="detail-runbody">';
      for(var y=d.startYear;y<=d.endYear;y++){
        var m=yearMeta(c,y), a=advOf(m.god), isCur=(y===nowY);
        var body=a.body.slice(0,2);
        if(body.length<2 && (m.level==='慎'||C.BRANCH_EL[m.zhi]===c.lowEl)) body.push('原局'+c.lowEl+'偏弱，'+D.elements[c.lowEl].tcm.split('、')[0]+'这一处先受累。');
        var rt=relTip(c,m.rel);
        h+='<details class="detail-year'+(isCur?' is-current':'')+'"'+(isCur?' open':'')+'><summary><span class="dy-year">'+y+'</span><span class="dy-gz">'+m.gz+'</span><span class="dy-god">'+m.god+'</span><span class="dr-lv lv-'+m.level+'">'+m.level+'</span>'+(isCur?'<span class="dy-now">当前</span>':'')+'</summary>';
        h+='<div class="detail-yearbody">';
        h+='<h5>性格变化</h5>'+ol(a.change,'detail-traits');
        h+='<h5>身体情况</h5>'+list(body,'detail-health');
        if(rt) h+='<p class="detail-reltip">'+esc(rt)+'</p>';
        h+=advHTML(a)+doHTML(a);
        h+='</div></details>';
      }
      h+='</div></details>';
    });
    return {id:'annual',title:'流年详批',verdict:'一年一断：顺年借势，平年求稳，慎年先守。',html:h};
  }

  function buildRemedy(c){
    var nowY=new Date().getFullYear(), from=nowY+1, to=nowY+3, h='';
    var months=[];
    for(var y=from;y<=to;y++){
      C.getFlowMonths(y,c.dg).forEach(function(m){ var lv=C.luckLevel(m.gan,m.zhi,c.fav); months.push({y:y,name:m.name,gz:m.gz,start:m.startYmd,next:m.nextYmd,lv:lv,ganGod:m.ganGod,zhiGod:m.zhiGod,branch:m.zhi}); });
    }
    var good=months.filter(function(x){return x.lv==='吉';}).slice(0,4), bad=months.filter(function(x){return x.lv==='慎';}).slice(0,4);
    function md(x){ return x.y+' '+x.name+' '+x.gz+'（'+x.start.slice(5)+'–'+x.next.slice(5)+'）'; }
    h+=para('<b>未来三年关键吉凶月份（'+from+'–'+to+'）：</b>'+(good.length?'吉月：'+good.map(md).join('、')+'。':'这三年吉月不算集中，按部就班。')+(bad.length?' 需要收着的月份：'+bad.map(md).join('、')+'。':' 没有特别集中的冲月。')+' 月令只作节奏参考，别拿一张月份表去决定婚期、手术或投资。');
    var yEnd=nowY+10;
    var moveYears=yearsWhere(c,function(m){return m.rel.indexOf('日冲')>=0||m.rel.indexOf('月冲')>=0;},from,yEnd,5);
    var marryYears=yearsWhere(c,function(m){var sp=c.chart.isMale?['正财','偏财']:['正官','七杀'];return sp.indexOf(m.god)>=0&&(m.rel.indexOf('日合')>=0||m.zhi===PEACH[c.dz]);},from,yEnd,4);
    var childYears=yearsWhere(c,function(m){var cg=c.chart.isMale?['正官','七杀']:['食神','伤官'];return m.level==='吉'&&cg.indexOf(m.god)>=0;},from,yEnd,4);
    h+=para('<b>重大事件（婚／产／迁／变）的应期：</b>婚恋窗口：'+(marryYears.join('、')||'看桃花年')+'；添丁参考：'+(childYears.join('、')||'先把身体调好')+'；迁动／换岗：'+(moveYears.join('、')||'按大运换挡看')+'。应期是“更可能发生”的窗口，不是保证；先把该准备的准备好，窗口来了才接得住。');
    h+=para('<b>五行失衡对应的健康隐患：</b>'+c.topEl+'旺、'+c.lowEl+'弱。要防 '+D.elements[c.lowEl].tcm+'；也别让 '+D.elements[c.topEl].tcm+' 长期绷着。命理是提醒你去做体检，不是替你诊断。');
    h+=para('<b>重大疾病预警部位与年份：</b>重点看 '+D.elements[c.lowEl].tcm.split('、').slice(0,2).join('、')+'。体检窗口可放在 '+listym(yearsWhere(c,function(m){return m.level==='慎'||C.BRANCH_EL[m.zhi]===c.lowEl;},from,yEnd,4),'规律年度体检')+'。这只是重点筛查提示，不必自己吓自己。');
    h+=para('<b>慢性病发作周期规律：</b>每逢 '+c.lowEl+' 受克、'+c.topEl+' 过旺的年份，旧毛病容易反复；重点看 '+listym(yearsWhere(c,function(m){return C.BRANCH_EL[m.zhi]===c.lowEl||C.BRANCH_EL[m.zhi]===c.topEl;},from,yEnd,4),'规律年度体检')+'。');
    h+=para('<b>精神压力与情绪波动周期：</b>'+(c.topGods.indexOf('偏印')>=0||c.topGods.indexOf('正印')>=0?'想得多、睡得浅是常态，夜里想到的事第二天再定。':'压力大时容易急、容易上火；运动比硬扛管用。')+'压力峰值多落在 '+listym(yearsWhere(c,function(m){return m.level==='慎'||m.god==='偏印'||m.god==='七杀';},from,yEnd,4),'睡眠差、工作挤的时段')+'。');
    h+=para('<b>意外伤害风险类型与防范期：</b>'+(c.topGods.indexOf('七杀')>=0||c.topGods.indexOf('羊刃')>=0?'有竞争、冲撞、磕碰的象：'+listym(yearsWhere(c,function(m){return m.god==='七杀'||m.rel.indexOf('日冲')>=0;},from,yEnd,4),'平常年份也守规矩')+'；开车、运动、加班时别逞强。':'原局没有特别重的意外象，平常守规矩、别酒后开车即可。'));
    var lifeRange=(c.E.trend==='strong'?'约 75–90 岁':c.E.trend==='weak'?'约 70–85 岁':'约 75–88 岁');
    h+=para('<b>寿命大致范围与关键节点：</b>按传统寿元取象，本盘大致区间 '+lifeRange+'，关键节点看 '+listym(yearsWhere(c,function(m){return m.level==='慎';},from,yEnd,4),'长期')+'。这不是医学判断，也不能当成寿命保证；真正决定生活质量的是体检、慢病管理、作息和情绪。');
    h+=para('<b>风水环境与健康关联建议：</b>不求神、不摆阵。先把采光、通风、睡眠和运动做好：多去'+ (D.elements[c.fav[0]]? D.elements[c.fav[0]].dir:'户外') +'方向活动，家里少堆杂物，卧室别放让你想太多的工作台。风水是生活习惯的另一张脸。');
    h+=para('<b>应期化解凶运的具体方法：</b>冲年主动动（搬家、换岗、出差），不要被动挨打；忌神年不扩张，合同留痕，不替人担保；用神年要敢出手。能用的颜色／方位／行业：'+c.fav.map(function(e){return e+'（'+D.elements[e].dir+'，'+D.elements[e].colorName+'）';}).join('、')+'。这些只是行为提醒，化不了命，重在少踩坑。');
    h+=para('<b>趋吉避凶的方位与行业选择：</b>优先 '+ (c.fav.map(function(e){return D.elements[e].dir;}).join('／')||'—') +'；行业选 '+ (c.fav.map(function(e){return D.elements[e].industry.split('、').slice(0,2).join('、');}).join('；')||'—') +'。跳槽、搬家、定方向时优先靠这边；但别为了“风水”牺牲基本生活。');
    h+=para('<b>心态调整与行为改进方向：</b>你的最大毛病是“'+esc(c.prof.shadow)+'”。改法：'+ (c.E.trend==='strong'?'先听人把话说完，再决定要不要反驳；':c.E.trend==='weak'?'先做一件小事，别等状态完美；':'先定一个期限，到点就交卷；') +'把“'+c.fav.join('、')+'”活成习惯：'+ (c.fav.indexOf('火')>=0?'多晒太阳、多运动、把光和热借回来；':'') + (c.fav.indexOf('土')>=0?'把生活过得有规律、把账算清；':'') + (c.fav.indexOf('金')>=0?'该拒绝就拒绝，把边界说清楚；':'') +'。');
    return {id:'remedy',title:'趋吉避凶',verdict:'命是底牌，运是发牌，怎么打还在你手里。',html:h};
  }

  function buildDetail(chart){
    var c=makeCtx(chart);
    var sections=[buildOrigin(c),buildNature(c),buildKin(c),buildTrend(c),buildCareer(c),buildMarriage(c),buildDayun(c),buildAnnual(c),buildRemedy(c)];
    sections.forEach(function(s,i){ s.no=CN_NO[i]||String(i+1); });
    return {chart:chart,sections:sections};
  }
  global.BaziDetail.buildDetail=buildDetail;
})(typeof window!=='undefined'?window:globalThis);
