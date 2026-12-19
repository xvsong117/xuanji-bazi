(function(global){
  'use strict';
  var C=global.BaziCore, D=global.BAZI_DATA, ELEMS=C.ELEMS, STEM_EL=C.STEM_EL, BRANCH_EL=C.BRANCH_EL, HIDDEN=C.HIDDEN;
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function join(arr,sep){ return (arr||[]).join(sep||'、'); }
  function within(n,min,max){return Math.max(min,Math.min(max,n));}
  function elIndex(e){return ELEMS.indexOf(e);}
  function genEl(e){return ELEMS[(elIndex(e)+4)%5];}
  function ctrlEl(e){return ELEMS[(elIndex(e)+2)%5];}
  function ctrlBy(e){return ELEMS[(elIndex(e)+3)%5];}
  function roleOf(el,dayEl){ if(el===dayEl) return '比劫'; if(el===genEl(dayEl)) return '印星'; if(genEl(el)===dayEl) return '食伤'; if(ctrlEl(dayEl)===el) return '财星'; return '官杀'; }
  function roleGods(role){ if(role==='比劫') return '比肩、劫财'; if(role==='印星') return '正印、偏印'; if(role==='食伤') return '食神、伤官'; if(role==='财星') return '正财、偏财'; return '正官、七杀'; }
  function pctOf(energy,el){ return energy.pct[el]||0; }
  function hasShenSha(chart,name){ return chart.pillars.some(function(p){return (p.shenSha||[]).indexOf(name)>=0;}); }
  function topShenSha(chart){ var out=[]; chart.pillars.forEach(function(p){ (p.shenSha||[]).forEach(function(s){ if(out.indexOf(s)<0) out.push(s); }); }); return out; }

  function allGodCounts(chart){
    var cnt={}; var dg=chart.dayGan;
    function add(g){ cnt[g]=(cnt[g]||0)+1; }
    chart.pillars.forEach(function(p){ add(C.tenGod(dg,p.gan)); p.hidden.forEach(function(h){ add(h.god); }); });
    return cnt;
  }
  function countMatches(chart,pred){ var c=0; chart.pillars.forEach(function(p){ if(pred(C.tenGod(chart.dayGan,p.gan))) c++; p.hidden.forEach(function(h){ if(pred(h.god)) c++; }); }); return c; }

  // simple relation lookup between flow zhi and natal zhi
  var HE={子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'};
  var CH={子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'};
  function flowRel(z1,z2){ if(CH[z1]===z2) return '冲'; if(HE[z1]===z2) return '合'; if(z1===z2) return '伏吟'; return ''; }

  function section(id,no,title,html){ return {id:id,no:no,title:title,html:html}; }
  function p(text){ return '<p>'+text+'</p>'; }

  function buildReading(chart, sel){
    var A=chart.analysis, E=A.energy, P=chart.pillars, dg=chart.dayGan, de=chart.dayElement, di=elIndex(de);
    var prof=D.dayProfiles[dg], pat=A.pattern, patProf=pat.profile, fav=A.fav.fav, unfav=A.fav.unfav;
    var isMale=chart.isMale; var sexWord=isMale?'乾造':'坤造';
    var name=chart.name||'';
    var gzs=P.map(function(x){return x.gan+x.zhi;}).join('　');
    var topEl=ELEMS.slice().sort(function(a,b){return E.pct[b]-E.pct[a];})[0];
    var lowEl=ELEMS.slice().sort(function(a,b){return E.pct[a]-E.pct[b];})[0];
    var topGods=A.topGods.slice(0,3);
    var monthZhi=P[1].zhi, monthHide=P[1].hidden.map(function(h){return h.gan+h.god;}).join('、');
    var shen=topShenSha(chart);
    var sections=[];

    // ---- 1 overview ----
    var overview=[];
    overview.push(p(esc(name?name+'，':'')+sexWord+'。日主'+dg+'，'+prof.image+'之象，'+prof.short+'。生于'+monthZhi+'月，月令当权；四柱为 '+gzs+'。'));
    overview.push(p('五行以'+topEl+'最盛（'+E.pct[topEl]+'%），'+lowEl+'最弱（'+E.pct[lowEl]+'%）；同党'+E.samePct+'%，异党'+(100-E.samePct).toFixed(1)+'%，日主属“'+E.label+'”。'+(E.trend==='weak'?'如幼苗得养，先固本，再言进取。':E.trend==='strong'?'如刀新出，须经磨砺方成器；有功可用，则富贵可期。':'身居中和，五行流通为要；偏颇不显，人生少大起大落，反多平顺。')));
    overview.push(p('月令'+monthZhi+'中藏'+monthHide+'，取'+pat.name+'。'+(pat.transparent?'格神透出天干，格局分明，做事有主心骨。':'格神藏而不透，格局内敛，须待岁运引出，方能显其锋芒。')));
    sections.push(section('overview','一','命局总评',overview.join('')));

    // ---- 2 pattern & yong ----
    var patternParas=[];
    patternParas.push(p('月令'+monthZhi+'，'+monthHide+'；本气'+pat.mainGan+'为'+pat.mainGod+'，取'+pat.name+'。'+patProf.text));
    var stateText = '日主在'+monthZhi+'月处“'+E.monthState+'”地，'+(E.hasRoots?('地支'+join(E.roots)+'有根'):'地支无本气之根，全赖天干与印星相扶')+'，'+(E.hasHelpStem?'天干有生扶':'天干少助')+'。同党'+E.samePct+'%、异党'+(100-E.samePct).toFixed(1)+'%，日主'+E.label+'。';
    patternParas.push(p(stateText));
    var yongText;
    if(E.trend==='weak') yongText='日主偏弱，取印星（'+genEl(de)+'）生身为先，比劫（'+de+'）帮身为辅；忌财星、官杀、食伤耗费元气。';
    else if(E.trend==='strong') yongText='日主偏旺，宜以食伤（'+ELEMS[(di+1)%5]+'）泄其秀气，财星（'+ELEMS[(di+2)%5]+'）耗其气力，官杀（'+ELEMS[(di+3)%5]+'）制其身；忌再见印比生扶。';
    else yongText='日主中和，不作死取用神；以调候、通关为要，岁运引到何方，便往何方借力。';
    var favText=fav.length?join(fav.map(function(e){return e+'（'+roleOf(e,de)+'）';})):'随运取用';
    var unfavText=unfav.length?join(unfav):'无定忌';
    patternParas.push(p('取用：'+yongText+'命局喜用：'+favText+'；所忌：'+unfavText+'。'));
    patternParas.push(p('调候：'+D.climate[monthZhi]+'此为外环境之寒暖燥湿，宜与扶抑并看。若调候之字在岁运得地，常有拨云见日之应。'));
    patternParas.push(p('格局喜忌：'+patProf.good+'；'+patProf.bad+'。'));
    sections.push(section('pattern','二','格局与取用',patternParas.join('')));

    // ---- 3 personality ----
    var per=[];
    per.push(p(prof.text));
    var mg=P[1].ganGod; var mgt=D.tenGods[mg]||{};
    per.push(p('月干透'+P[1].gan+'为'+(mg==='日主'?'日主':mg)+'，'+(mgt.trait||'')+'；这是你在人前做事的方式。'));
    if(topGods.length){
      var t1=topGods[0], t2=topGods[1]||topGods[0];
      var a=D.tenGods[t1]||{}, b=D.tenGods[t2]||{};
      per.push(p('命中以'+t1+'、'+t2+'为重：'+a.trait+'；'+b.trait+'。长处是'+a.short+(b.short?'，也带'+b.short:'')+'；须留心：'+(a.shadow||'')+'。'));
    }
    per.push(p('日支'+P[2].zhi+'为'+P[2].mainGod+'，这是你私下里的性情：'+(D.tenGods[P[2].mainGod]||{}).trait+'。内心深处，你在意的是'+(D.tenGods[P[2].mainGod]||{}).short+'。'));
    if(E.trend==='weak') per.push(p('身弱之人，心细而敏感，遇事容易先顾别人、后顾自己；学会说“不”，反而走得更远。'));
    else if(E.trend==='strong') per.push(p('身旺之人，主见强、行动快，有担当也有脾气；能把“争胜心”用在正事上，便能成事，用错了地方便容易伤人伤己。'));
    else per.push(p('你身上有一种不偏不颇的稳当；顺境不飘、逆境不慌，是难得的福气。'));
    sections.push(section('personality','三','性格气质',per.join('')));

    // ---- 4 study ----
    var study=[];
    var yinPct=E.pct[genEl(de)], shiPct=E.pct[ELEMS[(di+1)%5]], guanPct=E.pct[ELEMS[(di+3)%5]], caiPct=E.pct[ELEMS[(di+2)%5]];
    var studyBits=[];
    if(fav.indexOf(genEl(de))>=0) studyBits.push('印星为用，读书有坐性，按部就班、考文凭的路子更稳。');
    if(fav.indexOf(ELEMS[(di+1)%5])>=0) studyBits.push('食伤为用，悟性高、脑子活，适合凭兴趣和创意取胜。');
    if(fav.indexOf(ELEMS[(di+3)%5])>=0) studyBits.push('官杀为用，有自律和好胜心，考试临场不怵。');
    if(studyBits.length===0) studyBits.push('读书上不是只靠苦功的人，要找对自己感兴趣的领域，方能坐得住。');
    if(hasShenSha(chart,'文昌')) studyBits.push('命带文昌，利文书、考试、写作。');
    if(hasShenSha(chart,'华盖')) studyBits.push('命带华盖，有艺术、玄学或冷门学问的缘分。');
    if(shiPct>E.pct[genEl(de)] && shiPct>E.pct[ELEMS[(di+3)%5]]) studyBits.push('食伤最显，适合靠才艺、表达、技术立身，不宜死读书。');
    else if(yinPct>shiPct) studyBits.push('印星较显，适合需要学历、资格、研究积累的路径。');
    if(caiPct>25 && fav.indexOf(ELEMS[(di+2)%5])<0) studyBits.push('财星偏重，容易为外界事务分心；读书阶段先收心。');
    study.push(p('学业之事，看印、官、食神。此造'+studyBits.slice(0,3).join('')));
    study.push(p('天资之外，更看方法：印星主“记”，食伤主“悟”，官杀主“自律”。三者能兼顾，学业自能更上一层。'));
    sections.push(section('study','四','学业天资',study.join('')));

    // ---- 5 career ----
    var career=[]; var carBits=[];
    if(pat.name.indexOf('正官')>=0||pat.name.indexOf('七杀')>=0){ if(fav.indexOf(ELEMS[(di+3)%5])>=0) carBits.push('官杀为用，宜在公职、管理、军警、法务或大平台任事，规矩里见权柄。'); else carBits.push('月令官杀当权，宜在有规矩、有层级的平台里磨炼：公职、管理、法务、军警或大机构皆可；身弱时先借印比护身，不必硬扛。'); }
    if(pat.name.indexOf('财')>=0){ if(fav.indexOf(ELEMS[(di+2)%5])>=0) carBits.push('财星为用，宜经营、财务、商务、实业，靠实打实的门路赚钱。'); else carBits.push('月令财星当权，重实务实业；身弱时须先固本，量力而行。'); }
    if(pat.name.indexOf('印')>=0){ if(fav.indexOf(ELEMS[(di+4)%5])>=0) carBits.push('印星为用，宜教育、研究、医疗、文书、专业技术，以资格和学识立身。'); else carBits.push('月令印星当权，重学识与名分；若印重为忌，须防想得多做得少，宜多实践。'); }
    if(pat.name.indexOf('食神')>=0||pat.name.indexOf('伤官')>=0){ if(fav.indexOf(ELEMS[(di+1)%5])>=0) carBits.push('食伤为用，宜技术、设计、传媒、教学、咨询，靠手艺与口才立足。'); else carBits.push('月令食伤当权，聪明有才；身弱时忌一味外泄，先把身子与底盘养住。'); }
    if(pat.name.indexOf('禄')>=0||pat.name.indexOf('刃')>=0||pat.name.indexOf('劫')>=0) carBits.push('日主有根，多主白手起家，靠自身本事与人脉自立；合伙须先明算账。');
    if(carBits.length===0) carBits.push('格局虽不专一，仍需按喜用取业，顺势而为。');
    career.push(p(carBits.join('')));
    if(fav.length){
      var inds=[]; fav.forEach(function(e){ if(D.elements[e]) inds.push(D.elements[e].industry.split('、').slice(0,4).join('、')); });
      career.push(p('从五行喜忌看，宜近“'+join(fav)+'”：可留意'+join(inds.slice(0,2),'；')+'等行当。方位以'+join(fav.map(function(e){return D.elements[e].dir;}))+'为宜。'));
    }
    career.push(p('你的'+(topGods[0]||'本气')+'之气最显：'+((D.tenGods[topGods[0]]||{}).trait||'')+'。把这份长处用在对的行当里，比四处试水更有成算。'));
    sections.push(section('career','五','事业前程',career.join('')));

    // ---- 6 wealth ----
    var wealth=[]; var caiEl=ELEMS[(di+2)%5]; var shiEl=ELEMS[(di+1)%5]; var biEl=de; var guanEl=ELEMS[(di+3)%5];
    var w=[];
    if(fav.indexOf(caiEl)>=0) w.push('财星为喜用，求财有路，身能任财，越到中年越能积得住。');
    else if(unfav.indexOf(caiEl)>=0) w.push('财星为忌，钱看得见却不一定拿得稳；先求稳定收入与手艺，别急着做大的投资。');
    else w.push('财星不偏不倚，取之有道、用之有度，便是福气。');
    if(fav.indexOf(shiEl)>=0) w.push('食伤生财，是靠专业、手艺、内容、经营生财的路子。');
    if(E.pct[biEl]>=30) w.push('比劫气重，合伙、借贷须防“替别人发财”；账目先小人后君子。');
    if(hasShenSha(chart,'禄神')) w.push('命带禄神，衣食有根，靠正经本事不会缺。');
    if(hasShenSha(chart,'偏财')||chart.pillars.some(function(x){return C.tenGod(dg,x.gan)==='偏财';})||chart.pillars.some(function(x){return x.hidden.some(function(h){return h.god==='偏财';});})) w.push('偏财现，外财与人缘财活；赚得快也要守得住。');
    wealth.push(p(w.join('')));
    wealth.push(p('一句话：财是养命之源，不是拼命之源。看准自己的喜用，把本事变作可持续的进项，比赌一把长远。'));
    sections.push(section('wealth','六','财富格局',wealth.join('')));

    // ---- 7 marriage ----
    var marriage=[];
    var spouseNames = isMale ? ['正财','偏财'] : ['正官','七杀'];
    var zhengN=countMatches(chart,function(g){return g===spouseNames[0];});
    var pianN=countMatches(chart,function(g){return g===spouseNames[1];});
    var spouseTotal=zhengN+pianN;
    var palace=P[2]; var palaceEl=BRANCH_EL[palace.zhi]; var palaceFav=fav.indexOf(palaceEl)>=0;
    var dre=chart.relations.filter(function(r){return r.i===2||r.j===2;});
    var hasChong=dre.some(function(r){return r.type==='冲';});
    var hasHe=dre.some(function(r){return r.type==='六合'||r.type==='半合'||r.type==='三合';});
    var hasXing=dre.some(function(r){return r.type==='刑'||r.type==='自刑';});
    var hasHai=dre.some(function(r){return r.type==='害';});
    var m1='日支夫妻宫坐'+palace.zhi+'（'+palace.mainGod+'），'+(palaceFav?'为命局喜用，配偶能帮到你，婚事多得对方之助。':'不是命局喜用，感情里要多磨合，别把日子过成辩论会。');
    marriage.push(p(m1));
    var m2;
    if(spouseTotal===0) m2='男命以财为妻、女命以官为夫；此造'+spouseNames.join('、')+'不显，缘分来得慢，多由工作、朋友或长辈牵线。晚婚更稳，早婚反易反复。';
    else if(zhengN>0&&pianN>0) m2='男命以财为妻、女命以官为夫；此造正偏并见，异性缘不浅，情路上选择多，也容易心里拿不定。守住分寸，比什么都强。';
    else if(pianN>0) m2='配偶星以偏星现于局中，缘分多带一点戏剧性：来得快，也考人。找性格稳当、能包容你的人，更长久。';
    else m2='配偶星清纯不杂，感情之事不必急，缘分到了自水到渠成；相处贵在真诚。';
    marriage.push(p(m2));
    var m3='';
    if(hasChong) m3='夫妻宫逢冲，感情多动荡，聚少离多或早婚难稳；找年长、异地或性格互补的伴侣，反而更合盘。';
    else if(hasXing||hasHai) m3='夫妻宫逢刑害，拌嘴与别扭多；别把气话当真，退一步海阔天空。';
    else if(hasHe) m3='夫妻宫逢合，重情、牵绊也深；好时如胶似漆，闹时难分难舍。';
    else m3='夫妻宫清静，婚姻少大风波，平平淡淡才是真。';
    marriage.push(p(m3));
    if(hasShenSha(chart,'桃花')) marriage.push(p('命带桃花，人缘好、异性缘旺；有人喜欢是福气，懂得分寸才是本事。'));
    marriage.push(p('婚姻还看岁运：逢冲、合、填实之年，感情多有动静。宜看对方人品与担当，不必只看一时的热闹。'));
    sections.push(section('marriage','七','婚姻情感',marriage.join('')));

    // ---- 8 family ----
    var family=[];
    var yinEl=genEl(de);
    var motherHigh=E.pct[yinEl]>=15;
    var faEl=ELEMS[(di+2)%5];
    var parent='父母一辈：印星主母，偏财主父。此造印星'+E.pct[yinEl]+'%，偏财'+E.pct[faEl]+'%。'+(motherHigh?'母辈或长辈照拂多，遇事有人可依。':'与母亲或长辈缘分偏淡，少小多靠自己。')+(E.pct[faEl]>=15?'父亲有主见，对你影响不浅。':'父缘略淡，或聚少离多。');
    family.push(p(parent));
    family.push(p('兄弟同辈看比劫：比劫'+E.pct[de]+'%。'+(E.pct[de]>=25?'同辈朋友多，人情往来热闹；也要防口舌与钱财纠纷。':'敬人者人恒敬之，朋友不在多，在真心。')));
    var childNames=isMale?['正官','七杀']:['食神','伤官'];
    var childN=countMatches(chart,function(g){return childNames.indexOf(g)>=0;});
    var timeGod=P[3].mainGod;
    family.push(p('子女事，男命看官杀、女命看食伤，时柱为子女宫。此造子女星'+childN+'见，时柱'+P[3].zhi+'坐'+timeGod+'。'+(childN>0?'子女缘不薄，晚年有依靠；教养上宜宽严相济。':'子女缘分来得晚些，顺其自然，不必强求；先把身体与心态养好。')));
    sections.push(section('family','八','六亲缘分',family.join('')));

    // ---- 9 health ----
    var health=[];
    var weakEl=lowEl, strongEl=topEl;
    health.push(p('五行最弱者为'+weakEl+'（'+E.pct[weakEl]+'%），对应'+D.elements[weakEl].tcm+'；最旺者为'+strongEl+'（'+E.pct[strongEl]+'%），对应'+D.elements[strongEl].tcm+'。'));
    health.push(p('先天'+weakEl+'气偏弱，平时宜多养护'+D.elements[weakEl].tcm+'；'+strongEl+'气偏旺，则要防其亢进。'+D.elements[weakEl].note+' '+D.elements[strongEl].note));
    health.push(p('命理论病，只作倾向参考，不能代替医生诊断。若有不适，及时就医；规律作息、饮食有度，才是养生的根本。'));
    sections.push(section('health','九','身康体健',health.join('')));

    // ---- 10 dayun ----
    var dayuns=chart.yun.dayuns;
    var selDayunIndex=(sel&&sel.dayunIndex)?sel.dayunIndex:1;
    var dyHtml='';
    if(chart.yun.direct===true){
      dyHtml+='<p class="small-note">四柱直排：大运按年干阴阳与性别顺逆排，起运虚岁按所填“'+chart.yun.startAge+'岁”。若知准确出生日期，用公历/农历排盘可得精确起运。</p>';
    } else {
      var startSol=chart.yun.startSolar? chart.yun.startSolar.slice(0,10):'';
      dyHtml+='<p class="small-note">起运：出生后 '+chart.yun.startYear+' 年 '+chart.yun.startMonth+' 个月 '+chart.yun.startDay+' 天（约 '+startSol+' 交运），'+chart.yun.startAgeText+'；大运'+ (chart.yun.forward?'顺行':'逆行') +'。</p>';
    }
    var levels={吉:0,平:0,慎:0};
    var dyList=['<div class="reading-dayun">'];
    dayuns.forEach(function(d){
      levels[d.level]=(levels[d.level]||0)+1;
      var lvl = d.level==='吉'?'顺':d.level==='慎'?'慎':'平';
      var active = d.index===selDayunIndex?' active':'';
      var years = (d.startYear? (d.startYear+'–'+d.endYear+'年 · '):'') + d.startAge+'–'+d.endAge+'岁';
      var alt=0;
      var adv = d.level==='吉'?'干支来助喜用，十年之中气运渐开，宜主动进取。':d.level==='慎'?'干支多犯忌，阻力偏重；宜守成、保身，少做大的冒险。':'喜忌互见，吉凶参半；得势处稳住，失意时守成。';
      var gadv=D.tenGods[d.ganGod]?D.tenGods[d.ganGod].trait:'';
      var badv=D.tenGods[d.zhiGod]?D.tenGods[d.zhiGod].trait:'';
      var b=0;
      dyList.push('<div class="rdy'+active+'"><div class="rdy-head"><span class="rdy-age">'+years+'</span><span class="rdy-gz">'+d.ganzhi+'</span><span class="rdy-tag '+(d.level==='吉'?'good':d.level==='慎'?'bad':'mid')+'">'+lvl+'</span></div><div class="rdy-gods">天干'+d.gan+'为'+d.ganGod+' · 地支'+d.zhi+'为'+d.zhiGod+'</div><p>'+adv+'天干'+d.ganGod+'：'+gadv+'；地支'+d.zhiGod+'：'+badv+'。</p></div>');
    });
    dyList.push('</div>');
    var dyIntro='一生大运，得助（顺）者'+levels['吉']+'步，平顺者'+levels['平']+'步，须谨慎者'+levels['慎']+'步。大运是一段一段的路，路好也要走稳，路陡更要沉住气。';
    dyHtml += '<p>'+dyIntro+'</p>' + dyList.join('');
    sections.push(section('dayun','十','大运总览',dyHtml));

    // ---- 11 flow ----
    var flow=[]; var selYear = sel&&sel.year ? +sel.year : new Date().getFullYear();
    var yearIdx=((selYear-4)%60+60)%60; var yearGZ=C.JIAZI[yearIdx];
    var yGan=yearGZ.charAt(0), yZhi=yearGZ.charAt(1);
    var yGanGod=C.tenGod(dg,yGan), yZhiGod=C.tenGod(dg,HIDDEN[yZhi][0]);
    var yLevel=C.luckLevel(yGan,yZhi,fav);
    var dyMatch=dayuns.filter(function(d){return d.startYear&&selYear>=d.startYear&&selYear<=d.endYear;})[0];
    var dyLine=dyMatch? '行'+dyMatch.ganzhi+'大运（'+dyMatch.startAge+'–'+dyMatch.endAge+'岁）':'';
    var ylAdv = yLevel==='吉'?'此年干支来助喜用，宜把握机会，主动做事。':yLevel==='慎'?'此年干支多忌，宜守成，少冒险；凡事多留一分余地。':'此年喜忌互见，有成有败；顺势而为，不可操之过急。';
    flow.push(p('所看流年 '+selYear+' 年，岁次'+yearGZ+'，'+dyLine+'。流年天干'+yGan+'为'+yGanGod+'，地支'+yZhi+'为'+yZhiGod+'；就本命喜忌看，此年'+('吉'.indexOf(yLevel)>=0?'偏顺':yLevel==='慎'?'须防':'平平')+'。'+ylAdv));
    // relations with natal branches
    var fl=[];
    P.forEach(function(pp,i){ var rr=flowRel(yZhi,pp.zhi); if(rr){ fl.push('与'+pp.title+'（'+pp.zhi+'）'+rr); } });
    if(fl.length) flow.push(p('流年'+yZhi+'与命局：'+fl.join('；')+'。冲则动、合则绊、伏吟主旧事重来；感情、工作、住处或有一动，宜先安顿心神。'));
    // selected month/day/hour
    try{
      var ms=C.getFlowMonths(selYear,dg); var mi=sel&&typeof sel.monthIndex==='number'?within(sel.monthIndex,0,ms.length-1):0; var mo=ms[mi];
      if(mo){ flow.push(p('所看流月：'+mo.name+'（'+mo.gz+'，'+mo.ganGod+'/'+mo.zhiGod+'），自 '+mo.startText.slice(0,16)+' 起。月令为提纲，流月应事多在当月；吉凶以月支与命局之合冲定轻重。')); }
      var ds=C.getFlowDays(selYear,mi,dg); var dii=sel&&typeof sel.dayIndex==='number'?within(sel.dayIndex,0,ds.length-1):0; var dd=ds[dii];
      if(dd){ flow.push(p('所看流日：'+dd.ymd+'（'+dd.gz+'，'+dd.god+'，星期'+dd.weekday+'）。日干支主当日之气，小到一日之进退，亦以喜忌论。')); }
      if(dd){ var hrs=C.getHourPillars(dd.gan); var hi=sel&&typeof sel.hourIndex==='number'?within(sel.hourIndex,0,11):0; var hr=hrs[hi]; if(hr) flow.push(p('所看流时：'+hr.name+'（'+hr.gz+'，'+hr.god+'）。时辰之气，主一时之机；人事应期多在节气、月建、日辰引动之时。')); }
      // next 3 years
      var nxt=[]; for(var k=1;k<=3;k++){ var yy=selYear+k; var yyz=C.JIAZI[((yy-4)%60+60)%60]; var lv=C.luckLevel(yyz.charAt(0),yyz.charAt(1),fav); nxt.push(yy+' '+yyz+'（'+C.tenGod(dg,yyz.charAt(0))+'，'+(lv==='吉'?'顺':lv==='慎'?'慎':'平')+'）'); }
      flow.push(p('后三年：'+nxt.join('；')+'。先看大运定十年之大局，再看流年定一年之吉凶；不可只见一年一字。'));
    }catch(e){}
    sections.push(section('flow','十一','流年点睛',flow.join('')));

    // ---- 12 advice ----
    var advice=[]; var favE=fav.length?fav:[topEl];
    var col=[],dir=[],ind=[];
    favE.forEach(function(e){ if(D.elements[e]){ col.push(D.elements[e].colorName); dir.push(D.elements[e].dir); ind.push(D.elements[e].industry); } });
    advice.push(p('喜用五行为'+join(favE)+'。平日可多亲近'+join(col)+'色；方位以'+join(dir)+'为宜；行当可留意'+join(ind,'、')+'。这些只是取象参考，真正有用的，是顺着自己的长处去做事。'));
    advice.push(p('心性上，'+(prof.shadow||'')+'是你最要留意的地方；遇到选择时，先问自己要的是“一时的面子”，还是“长久的里子”。'));
    advice.push(p('命是先天格局，运是后天走过的路。同一条路，有人走得稳，有人走得急。知命而后立命，去该去的地方，做该做的事，比烧香问卜更要紧。'));
    sections.push(section('advice','十二','处世建议',advice.join('')));

    // top facts
    var facts=[
      {k:'日主',v:dg+de+' · '+prof.short},
      {k:'格局',v:pat.name+(pat.transparent?' · 透干':' · 藏格')},
      {k:'旺衰',v:E.label+'（同党'+E.samePct+'%）'},
      {k:'喜用',v:fav.length?join(fav):'调候为重'},
      {k:'忌神',v:unfav.length?join(unfav):'随运而变'}
    ];
    return { name:name, sexWord:sexWord, gzs:gzs, facts:facts, sections:sections, topShenSha:shen };
  }

  global.BaziReading={buildReading:buildReading};
})(typeof window!=='undefined'?window:globalThis);
