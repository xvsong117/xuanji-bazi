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
    '官':{lead:'吃平台饭，靠专业和资历往上走，别自己扛摊子。',verdict:'能当骨干，别当老板。',body:'去有规矩、有层级的平台：公职、国企、大公司、政法系统。做技术、法务、财务、管理都行。先把该考的证考下来，靠资历升，不靠应酬升。自己开店、合伙做买卖，容易被人情和现金拖住。'},
    '财':{lead:'靠生意和人脉吃饭；有人带能挣，单打独斗会亏。',verdict:'跟对人能挣；单打独斗会亏。',body:'去离钱近的行当：经营、销售、财务、贸易、实业。先跟一个靠谱的人或平台学门道，再自己干。你人缘好，但别因为面子让利；账要算清，合同要写死。'},
    '印':{lead:'靠学历、资格和名声吃饭，越老越值钱。',verdict:'证书越硬，路越宽。',body:'去靠资格吃饭的地方：教育、医疗、研究、文职、专业技术。先把学历、职称、资格证拿到手。别跟人拼应酬，你拼不过；你拼的是别人拿不走的那张证。'},
    '食伤':{lead:'靠手艺、作品和嘴吃饭，别去死板单位耗着。',verdict:'有作品，就有饭吃。',body:'去能发挥本事的行当：技术、设计、传媒、教学、咨询、内容。把一门手艺做到拿得出手，再做个人品牌。你受不了死板规矩，最好找个允许你发挥的岗位。'},
    '比劫':{lead:'靠人脉和本事吃饭；合伙先写清账。',verdict:'自己干不如合伙干；账要写死。',body:'去找能一起做事的人：团队、渠道、项目、销售。你重义气，别人一开口你难拒绝；但合伙之前，先写好分成和退出条款，不要口头约定。'}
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
    var lead=dg+de+'命，'+seasonWord+'出生，'+STR_PLAIN[E.label]+'。'+career.lead;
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
    var workHtml=p((young?'你现在还小，这段说将来。':'')+career.body+(ind?' 行业上，往'+ind+'这些方向走，顺。':''));
    var money=[];
    if(fav.indexOf(caiEl)>=0) money.push('你担得住财：挣得到，也存得下，中年以后家底会厚。');
    else money.push('你不是靠运气发财的命。钱只走稳路：工资、奖金、专业收入，一年一年攒。');
    if(fav.indexOf(shiEl)>=0) money.push('最稳的来路，是把本事做成口碑，越做越值钱。');
    if(E.pct[de]>=30) money.push('朋友多、人情多；合伙、担保、大额借钱，这三样都别碰。');
    else if(E.trend==='weak') money.push('不要合伙，不要担保，不要借大钱给人。');
    if(countMatches(chart,function(g){return g==='偏财';})>0) money.push('会有外快或副业，见好就收；别把副业当主业。');
    if(unfav.indexOf(caiEl)>=0) money.push('发横财不是你的路。听到“稳赚”的项目，先走开。');
    workHtml+=p(money.join(''));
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
    var peachy=hasShenSha(chart,'桃花');
    var marr=[];
    if(palaceFav) marr.push('另一半能帮你，婚后日子比一个人好过。');
    else marr.push('你在感情里退让多，对方不一定领情；找情绪稳、能替你拿主意的人。');
    if(zhengN>0&&pianN>0) marr.push('你身边选择不少，容易挑花眼；定下来，比继续挑重要。');
    else if(spouseTotal===0) marr.push('正缘来得晚，多由工作或熟人牵线。');
    else marr.push('你认定了就认真。');
    if(hasHe) marr.push('你重感情，容易被对方牵着走；要有自己的底线。');
    else if(!hasChong && !hasXing) marr.push('感情少大波折，平平淡淡能长久。');
    if(peachy) marr.push('你不缺人追，缺的是拒绝的狠心。');
    var mv;
    if(hasChong) mv='早婚不稳，晚婚才稳；先看脾气，再看条件。';
    else if(hasXing) mv='小事别较真；一较真，就翻旧账。';
    else if(hasHe) mv='感情上你容易心软退让；找能替你拿主意的人。';
    else if(spouseTotal===0) mv='正缘晚，别将就；越急越乱。';
    else mv='婚姻少大坎；挑个脾气稳的就行。';
    var childNames=isMale?['正官','七杀']:['食神','伤官'];
    var childN=countMatches(chart,function(g){ return childNames.indexOf(g)>=0; });
    var fam=[
      '母亲、长辈'+(E.pct[yinEl]>=15?'能帮你':'能帮的有限，很多事要自己拿主意'),
      '父亲'+(E.pct[caiEl]>=15?'有主见，对你影响大':'这边缘分浅些'),
      '朋友'+(E.pct[de]>=25?'多、人情密，别替人担保':'不用多，两个真心的就够'),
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
    var health=[];
    health.push(p('你最弱的是'+lowEl+'（'+E.pct[lowEl]+'%），对应'+D.elements[lowEl].tcm+'；最旺的是'+topEl+'（'+E.pct[topEl]+'%），对应'+D.elements[topEl].tcm+'。'));
    var weakTip={'木':'少熬夜，顾好眼睛和情绪。','火':'注意睡眠、心率和眼睛。','土':'三餐按点，少吃生冷。','金':'注意肺、鼻子和皮肤。','水':'注意腰肾、耳朵，保暖，别久坐。'};
    var strongTip={'木':'火气大时少做决定。','火':'容易上火、心急、睡浅；少辛辣。','土':'少吃撑着，注意脾胃。','金':'皮肤干、说话硬；多润少争。','水':'容易累、贪凉、想太多；多动起来。'};
    health.push(p(weakTip[lowEl]+strongTip[topEl]));
    health.push(p('这是倾向，不是诊断；身体不舒服就去看医生。'));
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
    if(cur){
      var span=(cur.startYear?cur.startYear+'–'+cur.endYear+' 年 · ':'')+cur.startAge+'–'+cur.endAge+'岁';
      var dt=young?(cur.level==='吉'?'这十年读书顺，能出成绩。':cur.level==='慎'?'这十年学习压力偏大；别被管得太死，先把作息和身体守住。':'这是打基础的十年，按部就班。'):(cur.level==='吉'?'上升期。该争的职位、该做的事，往前推。':cur.level==='慎'?'坎。别扩张、别投资，先把饭碗和身体守住。':'过渡期。能过，但不值得赌。');
      flow.push(p('<span class="flow-date">'+span+'</span>：'+dt));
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
    flow.push(p('<span class="flow-date">'+selYear+' 年</span>：'+ytext));
    flowVerdict = young ? (yLevel==='慎' ? (selYear+' 年稳住节奏，别硬顶。') : yLevel==='吉' ? (selYear+' 年可以争取。') : (selYear+' 年按部就班。')) : (yLevel==='慎' ? (selYear+' 年先守，别硬闯。') : yLevel==='吉' ? (selYear+' 年可进，别错过。') : (selYear+' 年可动，别裸辞。'));
    try{
      var nextD=null;
      if(cur && cur.endYear===selYear){ dayuns.forEach(function(d){ if(cur && d.index===cur.index+1) nextD=d; }); }
      if(nextD){
        var ns=(nextD.startYear?nextD.startYear+'–'+nextD.endYear+' 年 · ':'')+nextD.startAge+'–'+nextD.endAge+'岁';
        var nt=nextD.level==='吉'?'换到下一段十年。这是上升期，该往前走了。':nextD.level==='慎'?'换到下一段十年。这是坎，先守。':'换到下一段十年。平，能一步一脚印往上走，别赌。';
        flow.push(p('<span class="flow-date">'+ns+'</span>：'+nt));
      }
      var nx=[];
      for(var k=1;k<=3;k++){
        var yy=selYear+k, gz=C.JIAZI[((yy-4)%60+60)%60];
        nx.push(yy+' 年'+levelWord(C.luckLevel(gz.charAt(0),gz.charAt(1),fav)));
      }
      flow.push(p('往后三年：'+nx.join('；')+'。'));
    }catch(e){}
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
