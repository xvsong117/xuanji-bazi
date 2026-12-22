(function(global){
  'use strict';
  var C=global.BaziCore, D=global.BAZI_DATA, ELEMS=C.ELEMS, STEM_EL=C.STEM_EL, BRANCH_EL=C.BRANCH_EL, HIDDEN=C.HIDDEN;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function p(text){ return '<p>'+text+'</p>'; }
  function sec(id,no,title,html,verdict){ return {id:id,no:no,title:title,html:html,verdict:verdict||''}; }
  function within(n,lo,hi){ return Math.max(lo,Math.min(hi,n)); }
  function uniq(a){ var o=[]; a.forEach(function(x){ if(o.indexOf(x)<0) o.push(x); }); return o; }
  function hasShenSha(chart,name){ return chart.pillars.some(function(p){ return (p.shenSha||[]).indexOf(name)>=0; }); }
  function countMatches(chart,pred){ var c=0; chart.pillars.forEach(function(p){ if(pred(C.tenGod(chart.dayGan,p.gan))) c++; p.hidden.forEach(function(h){ if(pred(h.god)) c++; }); }); return c; }

  var HE={子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'};
  var CH={子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'};
  function flowRel(z1,z2){ if(CH[z1]===z2) return '冲'; if(HE[z1]===z2) return '合'; if(z1===z2) return '重'; return ''; }

  var SEASON={'寅':'初春','卯':'仲春','辰':'春末','巳':'初夏','午':'盛夏','未':'夏末','申':'初秋','酉':'仲秋','戌':'深秋','亥':'初冬','子':'隆冬','丑':'冬末'};
  var SEASON_LINE={
    '寅':'寒气未退。最需要“暖”：多晒太阳，多动起来。',
    '卯':'想法多、节奏快。最需要“收”：一次只做一件事。',
    '辰':'湿气重，容易拖。把计划写下来，按时间表走。',
    '巳':'火气开始上来。少熬夜，少跟人争。',
    '午':'火最旺。最需要“润”：睡够、多喝水、少发火。',
    '未':'闷热带燥。别把日程排满，给自己留空。',
    '申':'脑子清楚，也容易挑毛病。话留三分。',
    '酉':'做事利落，说话容易冲。慢半拍再答。',
    '戌':'干燥，心事多。多走动，别闷在屋里。',
    '亥':'水冷，容易想太多。多晒太阳，多和热乎的人在一起。',
    '子':'寒气最重。先保暖、别熬夜；心情别跟着天气冷。',
    '丑':'湿冷，容易憋着。多动、多晒，别硬扛。'
  };
  var STR_PLAIN={'身旺':'底气很足','偏旺':'底气偏足','中和':'底子比较匀','偏弱':'底气偏弱','身弱':'底气较弱'};

  // 把十神翻成“人话”，直接说行为，不解释名词。
  var BLUNT={
    '比肩':'你主意硬，吃软不吃硬；别人越压你，你越要顶回去。',
    '劫财':'你对朋友大方，对自己抠；钱常花在人情上，落难时却未必有人还。',
    '食神':'你讲究吃穿，重生活品质；最烦别人催你。',
    '伤官':'你脑子快、嘴也快；看不上的事，连敷衍都懒得给。',
    '正财':'你过日子实在，花钱有数；钱一紧，你心里就慌。',
    '偏财':'你人缘好、路子活；钱来得快，去得也快。',
    '正官':'你爱惜名声，怕别人说闲话；做事守规矩。',
    '七杀':'你能扛事，脾气也硬；宁肯自己吃亏，也不肯低头。',
    '正印':'你心软，想得多；靠读书、资格吃饭，行动慢半拍。',
    '偏印':'你心思深、直觉准；爱钻冷门，不太爱凑热闹。'
  };
  var DAY_VERDICT={
    '甲':'正直要强，认死理；认准的事，九头牛也拉不回。',
    '乙':'外柔内韧，会看人脸色，也最容易委屈自己。',
    '丙':'直来直去，脾气来得快去得也快；最受不了被冷落。',
    '丁':'外冷内热，心思细，疑心也重。',
    '戊':'稳重厚道，认死理；最怕别人打乱你的节奏。',
    '己':'好说话，能忍；心里却记着账。',
    '庚':'吃软不吃硬，遇强则强；说话直，容易伤人。',
    '辛':'爱面子，敏感；嘴上不饶人，心里又软。',
    '壬':'脑子活，心不收；最怕被管死。',
    '癸':'心细，直觉准；话到嘴边又咽回去。'
  };
  var CAREER={
    '官':{lead:'吃平台饭，靠专业和资历往上走，别自己扛摊子。',verdict:'靠平台站稳，别急着单干。',body:'去有规矩、有层级的平台：公职、国企、大公司、政法系统。技术、法务、财务、管理都能做。先把证考下来，靠资历升，不靠酒桌升。自己扛摊子，容易被人情和现金流拖住。'},
    '财':{lead:'靠生意和人脉吃饭；有人带能挣，单打独斗会亏。',verdict:'跟对人能挣；单打独斗会亏。',body:'去离钱近的行当：经营、销售、财务、贸易、实业。先跟一个靠谱的人或平台学门道，再自己干。你人缘好，但别因为面子让利；账要算清，合同要写死。'},
    '印':{lead:'靠学历、资格和名声吃饭，越老越值钱。',verdict:'证书越硬，路越宽。',body:'去靠资格吃饭的地方：教育、医疗、研究、文职、专业技术。先把学历、职称、资格证拿到手。别跟人拼应酬，你拼不过；你拼的是别人拿不走的那张证。'},
    '食伤':{lead:'靠手艺、作品和嘴吃饭，别去死板单位耗着。',verdict:'有作品，才有饭碗。',body:'去能发挥本事的行当：技术、设计、传媒、教学、咨询、内容。把一门手艺做到拿得出手，再做个人品牌。你受不了死板规矩，最好找个允许你发挥的岗位。'},
    '比劫':{lead:'靠人脉和本事吃饭；合伙先写清账。',verdict:'能合伙，别单干；亲兄弟也得明算账。',body:'你靠一帮人、一个圈子和一身本事吃饭。团队、渠道、项目、销售，都是你的路；单打独斗能起势，走不远。你重义气，别人一开口就难拒绝；合伙之前，分成、退出、谁担责，一条条写清楚。'}
  };
  function careerKey(name){
    var n=name||'';
    if(n==='食神格'||n==='伤官格') return '食伤';
    if(n==='正官格'||n==='七杀格') return '官';
    if(n==='正财格'||n==='偏财格') return '财';
    if(n==='正印格'||n==='偏印格') return '印';
    if(n==='建禄格'||n==='阳刃格'||n==='月劫格') return '比劫';
    return '';
  }
  function industryText(fav){
    if(!fav.length) return '';
    var parts=[];
    fav.forEach(function(e){ var d=D.elements[e]; if(d) parts=parts.concat(d.industry.split('、').slice(0,2)); });
    return uniq(parts).slice(0,5).join('、');
  }
  function levelWord(l){ return l==='吉'?'顺':l==='慎'?'紧':'平'; }

  function hasAny(arr,names){ for(var i=0;i<names.length;i++){ if(arr.indexOf(names[i])>=0) return true; } return false; }
  function pickByKey(arr,key){
    if(!arr||!arr.length) return '';
    var s=String(key), h=0;
    for(var i=0;i<s.length;i++) h=(h*33+s.charCodeAt(i))>>>0;
    return arr[h%arr.length];
  }
  var YEAR_TAG={
    '比肩':'同路年','劫财':'分账年','食神':'作品年','伤官':'锋芒年','正财':'进账年',
    '偏财':'机会年','正官':'名分年','七杀':'硬仗年','正印':'证书年','偏印':'钻研年'
  };
  var YEAR_LINES={
    '比肩':['同辈、朋友、同行的事多：能合作，也容易比来比去；资源别一次交完。','身边的圈子会重排：谁真帮忙，谁只占位，今年会看清。','有人来分你的力、你的钱、你的面子；该拒就拒。'],
    '劫财':['钱上的口子容易开在人情上；合伙可以，账先写死。','朋友、同行、合伙人会牵动你的钱；交情归交情，合同归合同。','有人来借力、借钱、借名头；心软一次，后面难收。'],
    '食神':['靠手艺、作品、口碑得机会；越做越值钱。','想法能落地，东西能见人；别只图舒服。','忙里也有闲心；把本事做精，比说漂亮话管用。'],
    '伤官':['脑子快、嘴也快；容易露头，也容易得罪人。','想换路、换岗、换活法；找好下家再掀桌。','点子多，脾气也直；先做事，再讲理。'],
    '正财':['正事、正账多；钱要一笔一笔算，别嫌慢。','收入靠实打实：工资、提成、项目款。','该谈钱就谈钱；该你的，别让；不该你的，别拿。'],
    '偏财':['外快、机会、人脉来得活；见好就收，别把运气当本事。','有人递项目、递路子；先看人，再看钱。','钱来得快，去得也快；落袋为安。'],
    '正官':['职位、名分、考核的事压过来；按规矩办，别走捷径。','平台和上级会给你派活；接得住，位置就稳了。','责任变重，名分也跟着来；手续做足，别嫌麻烦。'],
    '七杀':['硬仗、急活、压力大；躲不掉就迎上去。','有人施压，也有人在看你敢不敢接；别怂，也别蛮干。','变化快、走动多；先保身体和饭碗，再谈扩张。'],
    '正印':['证书、学习、靠山、长辈的事有起色；把资格补齐。','贵人肯伸手；文件、审批、名声也顺，别不好意思开口。','收心读书、拜师、考证，比到处折腾强。'],
    '偏印':['想得深、学得进；适合钻冷门、练硬功。','容易一个人闷头想；别把猜疑当判断。','灵感多，落地慢；先把一件小事做成。']
  };
  var YEAR_BADGE={'吉':'可进','平':'求稳','慎':'先守'};
  var DECADE_LINE={
    '比肩':'同辈、朋友、同行多，能合作也能争；钱上先分清楚。',
    '劫财':'钱上的口子往往开在人情上；合伙要写账。',
    '食神':'靠作品、口碑、手艺吃饭；慢工出细活。',
    '伤官':'想变、想闯、想出头；先把本事拿出来。',
    '正财':'正业、进账、稳定；把该挣的挣到手。',
    '偏财':'机会、外快、走动；见好就收。',
    '正官':'职位、规矩、名分；按章法来。',
    '七杀':'硬仗、压力、变化；敢扛，但别蛮干。',
    '正印':'学习、证书、贵人；先把资格补齐。',
    '偏印':'钻本事、想问题、换个脑子；别把自己关起来。'
  };
  var FLOW_REL_TEXT={
    '冲0':'冲年上：家里、长辈或老根基的事会动，也容易搬家远行。',
    '合0':'合年上：家里、长辈的事牵着；老家、房子可能有动静。',
    '重0':'重年上：本命年，心容易急、事容易扎堆；不争一时。',
    '冲1':'冲月上：工作环境、同事或父母的事会动，可能换岗、换住处。',
    '合1':'合月上：工作、同事关系更紧，容易被人情拉住。',
    '重1':'重月上：老环境、老问题会重来。',
    '冲2':'冲日上：自己、伴侣或住处会动；感情和合作都要稳住。',
    '合2':'合日上：感情、合作有牵绊，别把话说死。',
    '重2':'重日上：自己容易钻牛角尖，感情上旧事容易重提。',
    '冲3':'冲时上：孩子、晚辈或收尾的事要操心。',
    '合3':'合时上：晚辈、子女或下属的事有牵连。',
    '重3':'重时上：旧账、旧事、旧毛病会回头。',
    '运冲':'冲这步十年：环境、活法要换，提前留后手。',
    '运合':'合这步十年：人情、合作的事多，条件先谈好。',
    '运重':'重这步十年：老问题、旧局面会再出来。'
  };


  function buildReading(chart, sel){
    var A=chart.analysis, E=A.energy, P=chart.pillars, dg=chart.dayGan, de=chart.dayElement;
    var prof=D.dayProfiles[dg], fav=A.fav.fav, unfav=A.fav.unfav;
    var di=ELEMS.indexOf(de);
    var caiEl=ELEMS[(di+2)%5], shiEl=ELEMS[(di+1)%5], yinEl=ELEMS[(di+4)%5];
    var monthZhi=P[1].zhi, seasonWord=SEASON[monthZhi]||'';
    var sorted=ELEMS.slice().sort(function(a,b){ return E.pct[b]-E.pct[a]; });
    var topEl=sorted[0], lowEl=sorted[sorted.length-1];
    var topGods=A.topGods||[];
    var ck=careerKey(A.pattern.name) || '';
    var career=CAREER[ck] || {lead:'稳扎稳打，靠专业吃饭。',verdict:'稳字当头。',body:'别押宝。选一门能长期积累的行当做，做得久比做得快重要。'};
    var nowY=new Date().getFullYear(), cur=null;
    var dyns=(chart.yun&&chart.yun.dayuns)||[];
    for(var dyi=0;dyi<dyns.length;dyi++){ if(dyns[dyi].startYear<=nowY&&nowY<=dyns[dyi].endYear){ cur=dyns[dyi]; break; } }
    var topClause=(topGods[0]&&BLUNT[topGods[0]])?BLUNT[topGods[0]].split('；')[0]:'';
    var lead=dg+de+'命，'+seasonWord+'出生，'+STR_PLAIN[E.label]+'。';
    lead+=(topClause?topClause+'；':'')+career.lead;
    var tail=topEl+'最多、'+lowEl+'最少；'+(fav.length?fav.join('、')+'帮你':'没有特别偏的帮手');
    if(cur) tail+='；现在'+cur.startAge+'–'+cur.endAge+'岁：'+(cur.level==='吉'?'顺，可进。':cur.level==='慎'?'紧，先守。':'平，稳住。');
    else tail+='。';
    lead+=tail;
    var sections=[];
    var ageNow=(chart.birthYear? (new Date().getFullYear()-chart.birthYear+1) : 99);
    var young=ageNow<18;

    // 一、总断
    var overall=[];
    var blunt=[];
    if(topGods[0]&&BLUNT[topGods[0]]) blunt.push(BLUNT[topGods[0]]);
    if(topGods[1]&&BLUNT[topGods[1]]) blunt.push(BLUNT[topGods[1]]);
    if(blunt.length) overall.push(p(blunt.join('')));
    overall.push(p('你最大的毛病：'+esc(prof.shadow)+'。这一点不改，换多少地方都一样。'));
    var stra;
    if(E.trend==='weak') stra='你底子偏弱，先找靠山、借平台。自己死扛，撑不久。';
    else if(E.trend==='strong') stra='你底子足、有冲劲，先把规矩学会，再去带人。';
    else stra='你底子不偏，最怕犹豫；定下一条路，就别回头。';
    overall.push(p(stra));
    sections.push(sec('overall','一','总断',overall.join(''),DAY_VERDICT[dg]));

    // 二、事业与钱
    var ind=industryText(fav)||industryText([lowEl]);
    var workHtml=p((young?'你现在还小，这段说将来。':'')+career.body);
    var cg=[];
    if(hasAny(topGods,['比肩','劫财'])) cg.push('你身边同辈、熟人多：能拉你一把，也能分你一口。别把“认识”当“交情”，更别把“交情”当“合同”。');
    if(hasAny(topGods,['食神','伤官'])) cg.push('你点子多、嘴也快：本事可以先亮，脾气先收。');
    if(hasAny(topGods,['正官','七杀'])) cg.push('你吃得了规矩饭，也扛得住硬活；最怕跟上级较劲。');
    if(hasAny(topGods,['正印','偏印'])) cg.push('你适合靠一门硬本事、一张证、一个靠山立身；别样样都懂，样样不精。');
    if(hasAny(topGods,['正财','偏财'])) cg.push('你眼里有生意，手上要有数；能挣钱，不等于会算账。');
    if(cg.length) workHtml+=p(cg.slice(0,2).join(''));
    if(ind) workHtml+=p('行业上，往'+ind+'这些方向走，顺。');
    var money=[];
    if(fav.indexOf(caiEl)>=0) money.push('你担得住财：挣得到，也存得下，中年以后家底会厚。');
    else money.push('你不是靠运气发财的命。钱只走稳路：工资、奖金、专业收入，一年一年攒。');
    if(fav.indexOf(shiEl)>=0) money.push('最稳的来路，是把本事做成口碑，越做越值钱。');
    if(E.pct[de]>=30) money.push('朋友多、人情多；合伙、担保、大额借钱，这三样都别碰。');
    else if(E.trend==='weak') money.push('不要合伙，不要担保，不要借大钱给人。');
    if(countMatches(chart,function(g){return g==='偏财';})>0) money.push('会有外快或副业，见好就收；别把副业当主业。');
    if(unfav.indexOf(caiEl)>=0) money.push('横财不是你的路。听到“稳赚”的项目，先走开。');
    if(money.length) workHtml+=p(money.slice(0,2).join(''));
    if(money.length>2) workHtml+=p(money.slice(2).join(''));
    sections.push(sec('work','二','事业与钱',workHtml,career.verdict));

    // 三、婚姻与家
    var isMale=chart.isMale;
    var spouseNames=isMale?['正财','偏财']:['正官','七杀'];
    var zhengN=countMatches(chart,function(g){ return g===spouseNames[0]; });
    var pianN=countMatches(chart,function(g){ return g===spouseNames[1]; });
    var spouseTotal=zhengN+pianN;
    var palaceFav=fav.indexOf(BRANCH_EL[chart.dayZhi])>=0;
    var dre=chart.relations.filter(function(r){ return r.i===2||r.j===2; });
    var hasChong=dre.some(function(r){ return r.type==='冲'; });
    var hasHe=dre.some(function(r){ return r.type==='六合'||r.type==='半合'||r.type==='三合'; });
    var hasXing=dre.some(function(r){ return r.type==='刑'||r.type==='自刑'||r.type==='害'; });
    var hasHai=dre.some(function(r){ return r.type==='害'; });
    var peachy=hasShenSha(chart,'桃花');
    var marr=[];
    if(palaceFav) marr.push('你这个婚配位置不差：对方不是来拖累你的，是能替你兜底的人；日子比一个人硬扛强。');
    else marr.push('你在感情里让得多，对方不一定领情；找情绪稳、能替你拿主意的人。');
    if(zhengN>0&&pianN>0) marr.push('你身边选择不少，容易挑花眼；定下来，比继续挑重要。');
    else if(spouseTotal===0) marr.push('正缘来得晚，多由工作或熟人牵线；别病急乱投医。');
    else marr.push('你认准一个人就会认真，也要留一点自己的底线。');
    if(hasHe) marr.push('你重感情，容易被对方牵着走；心软可以，底线不能丢。');
    else if(!hasChong && !hasXing) marr.push('感情少大波折，平平淡淡能长久。');
    if(peachy) marr.push('你不缺人追，缺的是拒绝的狠心。');
    var mateExtra=[];
    if(hasAny(topGods,['比肩','劫财'])) mateExtra.push('你朋友多、讲义气；婚后最忌让外人插手你们两个人的钱和事。');
    if(hasAny(topGods,['食神','伤官'])) mateExtra.push('你嘴硬心软；争赢了道理，往往输了情分。');
    if(hasAny(topGods,['偏印'])) mateExtra.push('你想得多，别把没发生的事先想成真的。');
    if(hasAny(topGods,['正印'])) mateExtra.push('你耳根软、心也软；小家的主意，得你们自己拿。');
    if(hasAny(topGods,['七杀'])) mateExtra.push('你慕强，也怕被管；找个你服气、又给你空间的人。');
    if(mateExtra.length) marr.push(mateExtra.slice(0,2).join(''));
    if(hasHai) marr.push('你这婚配位置带点刺：不是大吵大闹，是小事磨人；有气当天说开，别隔夜。');
    var mv;
    if(hasChong) mv='早婚不稳，晚婚才稳；先看脾气，再看条件。';
    else if(hasXing) mv='小事别较真；一较真，就翻旧账。';
    else if(hasHe) mv='你心软，架吵不起来；委屈却会攒在心里。';
    else if(spouseTotal===0) mv='正缘晚，别将就；越急越挑错人。';
    else mv='婚姻少有深坑；找个能接住你脾气的人。';
    var childNames=isMale?['正官','七杀']:['食神','伤官'];
    var childN=countMatches(chart,function(g){ return childNames.indexOf(g)>=0; });
    var fam=[
      '母亲、长辈'+(E.pct[yinEl]>=15?'能帮你，关键时刻靠得住':'能帮的有限，很多事要自己拿主意'),
      '父亲'+(E.pct[caiEl]>=15?'有主见，对你影响大':'这边缘分浅些，别硬求'),
      '朋友'+(E.pct[de]>=25?'多、人情密，别替人担保':'不用多，两三个知心的就够'),
      '孩子'+(childN>0?'缘分不薄':'缘分来得晚些，顺其自然')
    ];
    if(young){ fam=fam.slice(0,3); fam[2]='朋友'+(E.pct[de]>=25?'多，合得来':'不用多，两三个知心的就够'); }
    var familyHtml,familyTitle='婚姻与家',familyVerdict=mv;
    if(young){
      familyTitle='成长与家';
      familyVerdict='先把书读好，把身体长好；感情的事，以后再说。';
      familyHtml=p('你现在还小，感情和婚姻的事以后再说。这个阶段最要紧的是三件事：读书、长身体、学一门拿得出手的本事。')+p('家里：'+fam.join('；')+'。');
    }else{
      familyHtml=p(marr.join(''))+p('家里：'+fam.join('；')+'。');
    }
    sections.push(sec('family','三',familyTitle,familyHtml,familyVerdict));

    // 四、身体
    var tcmLow=D.elements[lowEl].tcm.split('、');
    var tcmTop=D.elements[topEl].tcm.split('、');
    var healthVerdict=lowEl+'弱'+topEl+'旺：'+tcmLow[0]+'和'+tcmTop[0]+'最容易被拖累。';
    var lowBody={
      '木':'肝、胆、眼睛和筋最先受累；一熬夜，眼睛和脾气先跟你算账。',
      '火':'心、睡眠和血压最先受累；心里一急，晚上就睡不沉。',
      '土':'脾、胃、消化最先受累；饭点一乱，人就先没劲。',
      '金':'肺、鼻子、皮肤最先受累；一到换季，它就先出毛病。',
      '水':'腰肾、耳朵和睡眠最先受累；久坐、熬夜最伤。'
    };
    var highBody={
      '木':'木气太盛，容易肝火旺、想得多；火气上来时，先别做决定。',
      '火':'火气太旺，容易急、容易上火；少熬夜，少辛辣。',
      '土':'土太重，容易闷、容易扛；别什么都往自己身上背。',
      '金':'金气太硬，说话直、要求高；先松一口气，再开口。',
      '水':'水气太重，容易想多、犯懒、怕冷；多动起来。'
    };
    var health=[];
    health.push(p('你最弱的是'+lowEl+'（'+E.pct[lowEl]+'%）：'+D.elements[lowEl].tcm+'。'+lowBody[lowEl]));
    health.push(p('最旺的是'+topEl+'（'+E.pct[topEl]+'%）：'+D.elements[topEl].tcm+'。'+highBody[topEl]));
    var hExtra=[];
    if(hasAny(topGods,['食神','伤官'])) hExtra.push('你脑子快，白天停不下，晚上也难关机；睡前一小时把手机放远点。');
    if(hasAny(topGods,['偏印'])) hExtra.push('你思虑重，容易睡浅；夜里想到的事，第二天再决定。');
    if(hasAny(topGods,['比肩','劫财'])) hExtra.push('你火气上来爱硬扛；出去走一圈，比闷着强。');
    if(hExtra.length) health.push(p(hExtra.slice(0,2).join('')));
    health.push(p('这是命理上的倾向，不是诊断；身体不舒服，先去医院。'));
    sections.push(sec('health','四','身体',health.join(''),healthVerdict));

    // 五、运程
    var flow=[]; var flowVerdict='';
    var dayuns=chart.yun.dayuns.slice();
    var selIndex=(sel&&sel.dayunIndex)||1;
    var cur=null; dayuns.forEach(function(d){ if(d.index===selIndex) cur=d; });
    if(!cur) cur=dayuns[0];
    var selYear=(sel&&sel.year)?+sel.year:new Date().getFullYear();
    var yIdx=((selYear-4)%60+60)%60, yGZ=C.JIAZI[yIdx];
    var yGan=yGZ.charAt(0), yZhi=yGZ.charAt(1);
    var yGanGod=C.tenGod(dg,yGan), yZhiGod=C.tenGod(dg,HIDDEN[yZhi][0]);
    var yLevel=C.luckLevel(yGan,yZhi,fav);
    if(fav.length||unfav.length) flow.push(p('你这盘，帮你的是'+(fav.join('、')||'—')+'；拖累你的是'+(unfav.join('、')||'—')+'。顺风年借势，逆风年收着。'));
    if(cur){
      var span=(cur.startYear?cur.startYear+'–'+cur.endYear+' 年 · ':'')+cur.startAge+'–'+cur.endAge+'岁';
      var dt=young?(cur.level==='吉'?'这十年读书顺，能出成绩。':cur.level==='慎'?'这十年学习压力偏大；别被管得太死，先把作息和身体守住。':'这是打基础的十年，按部就班。'):(cur.level==='吉'?'上升期。该争的职位、该做的事，往前推。':cur.level==='慎'?'坎。别扩张、别投资，先把饭碗和身体守住。':'过渡期。能过，但不值得赌。');
      var dline=DECADE_LINE[cur.ganGod]||'';
      flow.push(p('<span class="flow-date">'+span+'</span>：'+dt+(dline?' '+dline:'')));
    }
    var ytext;
    if(young){
      if(yLevel==='慎') ytext='压力年。学校、老师或家里会管得紧；容易换班、换老师，或跟同学闹别扭。别硬顶，也别憋着不说。';
      else if(yLevel==='吉') ytext='顺年。考试、比赛、选兴趣班，都可以试；胆子大一点。';
      else ytext='平年。按部就班，别贪玩，也别给自己太大压力。';
    } else if(yLevel==='慎') ytext='压力年。岗位会动；有人压你，也有人拉你站队。不要裸辞，不要担保，不要跟上级硬顶。';
    else if(yLevel==='吉') ytext='顺年。该考的试、该谈的职位、该见的人，都去，别拖。';
    else ytext='平年。想动可以，但先找好下家，别裸辞。';
    var fl=[];
    P.forEach(function(pp){ var rr=flowRel(yZhi,pp.zhi); if(rr) fl.push(rr); });
    if(fl.indexOf('冲')>=0) ytext+=young?' 今年容易动：搬家、转学、换班。':' 今年还会动：搬家、换岗、出差，或感情起波。';
    if(fl.indexOf('重')>=0) ytext+=young?' 旧问题会再出现：没弄懂的知识点、没处理好的同学关系。':' 旧事会重来，之前没处理完的人和账，会再来找你。';
    if(fl.indexOf('合')>=0) ytext+=young?' 容易被朋友或家里安排牵住；先把自己的想法说清楚。':' 容易被人情、合作或感情牵住，事先把条件说死。';
    flow.push(p('<span class="flow-date">'+selYear+' '+yGZ+'</span>：'+ytext));
    flowVerdict = young ? (yLevel==='慎' ? (selYear+' '+yGZ+'：稳住节奏，别硬顶。') : yLevel==='吉' ? (selYear+' '+yGZ+'：可以争取。') : (selYear+' '+yGZ+'：按部就班。')) : (yLevel==='慎' ? (selYear+' '+yGZ+'：先守，别硬闯。') : yLevel==='吉' ? (selYear+' '+yGZ+'：可进，别错过。') : (selYear+' '+yGZ+'：可动，别裸辞。'));
    var nextD=null;
    if(cur){ dayuns.forEach(function(d){ if(d.index===cur.index+1) nextD=d; }); }
    function annualBlock(run,label){
      if(!run||!run.startYear) return '';
      var ann=[];
      for(var yy=run.startYear; yy<=run.endYear; yy++){
        var agz=C.JIAZI[((yy-4)%60+60)%60];
        var agan=agz.charAt(0), azhi=agz.charAt(1);
        var agg=C.tenGod(dg,agan);
        var agl=C.luckLevel(agan,azhi,fav);
        var aline=pickByKey(YEAR_LINES[agg]||[''],agz+yy);
        var arels=[];
        for(var pi=0; pi<4; pi++){
          var rr=flowRel(azhi,P[pi].zhi);
          if(rr==='冲') arels.push(FLOW_REL_TEXT['冲'+pi]);
          else if(rr==='合') arels.push(FLOW_REL_TEXT['合'+pi]);
          else if(rr==='重') arels.push(FLOW_REL_TEXT['重'+pi]);
        }
        var ry=flowRel(azhi,run.zhi);
        if(ry==='冲') arels.push(FLOW_REL_TEXT['运冲']);
        else if(ry==='合') arels.push(FLOW_REL_TEXT['运合']);
        else if(ry==='重') arels.push(FLOW_REL_TEXT['运重']);
        if(yy===run.startYear) arels.push('这一步十年刚开头，先把方向立住。');
        if(yy===run.endYear) arels.push('这一步十年走到最后一年，收尾比开新局重要。');
        var badge=YEAR_BADGE[agl]||'';
        var bcls=agl==='吉'?'is-good':agl==='慎'?'is-care':'is-flat';
        ann.push('<div class="yf-item'+(yy===selYear?' is-current':'')+'"><div class="yf-head"><span class="yf-year">'+yy+'</span><span class="yf-gz">'+agz+'</span><span class="yf-tag">'+esc(YEAR_TAG[agg]||'')+'</span><span class="yf-badge '+bcls+'">'+badge+'</span>'+(yy===selYear?'<span class="yf-now">当前</span>':'')+'</div><p class="yf-body">'+esc(aline)+'</p>'+(arels.length?'<p class="yf-rel">'+esc(arels.slice(0,2).join(' '))+'</p>':'')+'</div>');
      }
      return '<div class="year-flow-head"><b>'+label+'</b><span>'+run.startYear+'–'+run.endYear+' · 顺着年份看</span></div><div class="year-flow">'+ann.join('')+'</div>';
    }
    flow.push(p('十年定势，一年应事。看十年，先看月底气；看一年，最后看时上那一位。年份后的「可进／求稳／先守」是总调；小字写的是这一年被原局哪一处牵动。要换一步看，回命盘点另一段十年。'));
    flow.push(p('看年运，先看十年的底，再看这一年的风。顺风别飘，逆风别慌。'));
    if(cur && cur.startYear) flow.push(annualBlock(cur,'这十年，一年一句'));
    if(nextD){
      var ns=(nextD.startYear?nextD.startYear+'–'+nextD.endYear+' 年 · ':'')+nextD.startAge+'–'+nextD.endAge+'岁';
      var nt=nextD.level==='吉'?'换到下一段十年。这是上升期，该往前走了。':nextD.level==='慎'?'换到下一段十年。这是坎，先守。':'换到下一段十年。平，能一步一脚印往上走，别赌。';
      flow.push(p('<span class="flow-date">'+ns+'</span>：'+nt));
      if(nextD.startYear) flow.push(annualBlock(nextD,'下一步十年，也排开看'));
    }
    sections.push(sec('flow','五','运程',flow.join(''),flowVerdict));

    // 六、古法
    var strengthPlain, diseasePlain;
    if(E.trend==='weak'){ strengthPlain='太弱就扶。你底子偏弱，先养身体、练本事、攒关系，再谈出头。'; diseasePlain='你缺的是底子、人脉和现金流。先把这三样补硬，短板补上，命就顺。'; }
    else if(E.trend==='strong'){ strengthPlain='太强就收。你底气足、胆子大，劲要用在做事上，不要用在争输赢。'; diseasePlain='你最大的短板是太硬、太倔。肯让一步，路会宽。'; }
    else { strengthPlain='不偏不倚最难得。你底子比较匀，别自己把好局打乱。'; diseasePlain='你的短板是想得久、动得慢。定下目标，就别反复。'; }
    var classics='';
    classics+='<div class="classic-item"><div class="classic-quote">「旺则抑之，弱则扶之。」<cite>《滴天髓》</cite></div><p>'+strengthPlain+'</p></div>';
    classics+='<div class="classic-item"><div class="classic-quote">「有病方为贵，无伤不是奇。」<cite>《神峰通考》</cite></div><p>'+diseasePlain+'</p></div>';
    classics+='<div class="classic-item"><div class="classic-quote">看命先看季节寒暖。<cite>《穷通宝鉴》</cite></div><p>你生在'+seasonWord+'。'+SEASON_LINE[monthZhi]+'</p></div>';
    sections.push(sec('classics','六','古法',classics,''));

    return {name:chart.name||'', sexWord:chart.isMale?'乾造':'坤造', gzs:P.map(function(x){return x.gan+x.zhi;}).join('　'), lead:lead, facts:[], sections:sections};
  }

  global.BaziReading={buildReading:buildReading};
})(typeof window!=='undefined'?window:globalThis);
