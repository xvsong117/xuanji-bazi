(function(global){
  'use strict';
  var C=global.BaziCore, D=global.BAZI_DATA, ELEMS=C.ELEMS, STEM_EL=C.STEM_EL, BRANCH_EL=C.BRANCH_EL, HIDDEN=C.HIDDEN;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function p(text){ return '<p>'+text+'</p>'; }
  function sec(id,no,title,html){ return {id:id,no:no,title:title,html:html}; }
  function within(n,lo,hi){ return Math.max(lo,Math.min(hi,n)); }
  function uniq(a){ var o=[]; a.forEach(function(x){ if(o.indexOf(x)<0) o.push(x); }); return o; }
  function hasShenSha(chart,name){ return chart.pillars.some(function(p){ return (p.shenSha||[]).indexOf(name)>=0; }); }
  function countMatches(chart,pred){ var c=0; chart.pillars.forEach(function(p){ if(pred(C.tenGod(chart.dayGan,p.gan))) c++; p.hidden.forEach(function(h){ if(pred(h.god)) c++; }); }); return c; }
  function md(ymd){ var a=(ymd||'').split('-'); return a.length===3?((+a[0])+'年'+(+a[1])+'月'+(+a[2])+'日'):(ymd||''); }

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
  var GOD_THEME={
    '比肩':'同辈、自立、竞争','劫财':'合作、花钱、争抢','食神':'手艺、口碑、生活','伤官':'表达、才华、锋芒',
    '正财':'收入、家庭、踏实','偏财':'生意、人缘、外快','正官':'职位、名声、规矩','七杀':'压力、竞争、担当',
    '正印':'学习、长辈、名誉','偏印':'钻研、直觉、冷门'
  };
  function theme(g){ return GOD_THEME[g] || '日常'; }

  function careerInfo(pat){
    var n=pat.name||'';
    if(n==='食神格'||n==='伤官格') return {leadPath:'适合靠手艺和表达吃饭', short:'手艺和表达', line:'靠技术、手艺、表达、内容吃饭：设计、传媒、教学、咨询、技术都可以。作品和口碑，就是你的饭碗。'};
    if(n==='正官格'||n==='七杀格') return {leadPath:'适合有规矩的平台', short:'规矩清楚的平台', line:'在规矩清楚的平台里做事：公职、管理、法务、军警、大公司都行。先靠专业和资历站稳，比一个人硬闯省力。'};
    if(n==='正财格'||n==='偏财格') return {leadPath:'适合跟客户和市场打交道', short:'客户和市场', line:'跟客户、市场、钱打交道：经营、销售、财务、实业都行。先练出一门硬本事，再谈做生意。'};
    if(n==='正印格'||n==='偏印格') return {leadPath:'适合靠学历和专业吃饭', short:'学历和资历', line:'靠学历、资格、专业吃饭：教育、医疗、技术、文职都行。证书和本事拿在手里，比求人稳。'};
    if(n==='建禄格'||n==='阳刃格'||n==='月劫格') return {leadPath:'适合靠自己打拼', short:'自己打拼', line:'靠自己：靠信用、耐力和人脉一步步来。合伙先写清账，别碍于面子。'};
    return {leadPath:'适合稳扎稳打', short:'稳扎稳打', line:'别押宝。选一门能长期积累的行当做，做得久比做得快重要。'};
  }

  function industryText(fav){
    if(!fav.length) return '';
    var parts=[];
    fav.forEach(function(e){ var d=D.elements[e]; if(d) parts=parts.concat(d.industry.split('、').slice(0,2)); });
    parts=uniq(parts);
    return parts.slice(0,5).join('、');
  }

  function buildReading(chart, sel){
    var A=chart.analysis, E=A.energy, P=chart.pillars, dg=chart.dayGan, de=chart.dayElement;
    var prof=D.dayProfiles[dg], fav=A.fav.fav, unfav=A.fav.unfav, pat=A.pattern;
    var di=ELEMS.indexOf(de);
    var caiEl=ELEMS[(di+2)%5], shiEl=ELEMS[(di+1)%5], guanEl=ELEMS[(di+3)%5], yinEl=ELEMS[(di+4)%5];
    var monthZhi=P[1].zhi, seasonWord=SEASON[monthZhi]||'';
    var sorted=ELEMS.slice().sort(function(a,b){ return E.pct[b]-E.pct[a]; });
    var topEl=sorted[0], lowEl=sorted[sorted.length-1];
    var topGods=A.topGods||[], topTraits=[];
    topGods.slice(0,2).forEach(function(g){ if(D.tenGods[g]) topTraits.push(D.tenGods[g].trait); });
    var work=careerInfo(pat);
    var tone = E.trend==='weak' ? '先养底子，别硬扛' : E.trend==='strong' ? '有劲使在正事上' : '稳着走，别贪快';
    var lead='你是'+dg+de+'命，'+seasonWord+'出生，'+STR_PLAIN[E.label]+'。'+prof.short+'；'+work.leadPath+'，'+tone+'。';

    var sections=[];

    // 一、你的底子
    var base=[];
    base.push(p(prof.text));
    base.push(p('你生在'+seasonWord+'，命里'+topEl+'最旺、'+lowEl+'最弱，'+STR_PLAIN[E.label]+'。'));
    if(E.trend==='weak') base.push(p('底子偏弱，先把自己养住，再谈拼。你靠脑子和耐力走长路，不靠硬冲。'));
    else if(E.trend==='strong') base.push(p('底子足，有冲劲。你的功课是别横冲，学会把劲用对地方。'));
    else base.push(p('底子不偏，最难得。别冲动，别犹豫太久，就能走稳。'));
    sections.push(sec('foundation','一','你的底子',base.join('')));

    // 二、性情
    var character=[];
    character.push(p('你的长处：'+prof.short+'。你的短处：'+prof.shadow+'。'));
    if(topTraits.length) character.push(p('你身上最明显的是：'+topTraits.join('；')+'。'));
    var mg=P[1].ganGod;
    if(mg!=='日主' && D.tenGods[mg]) character.push(p('在别人眼里，你'+D.tenGods[mg].trait+'。'));
    if(E.trend==='weak') character.push(p('底子偏弱的人，最容易先顾别人、后顾自己。学会说“不”，比一味讨好重要。'));
    else if(E.trend==='strong') character.push(p('你主见强，不服人。把劲用在做事，别用在争输赢。'));
    else character.push(p('你不容易走极端，但别犹豫太久。'));
    sections.push(sec('character','二','性情',character.join('')));

    // 三、事业与钱
    var workList=[];
    var ind=industryText(fav) || industryText([lowEl]);
    var workHtml=work.line;
    if(ind) workHtml+=' 行业可多留意：'+ind+'。这不是硬规定，优先选你能做久、做得好的。';
    workList.push('<li><b>适合做什么</b>：'+workHtml+'</li>');
    var money=[];
    if(fav.indexOf(caiEl)>=0) money.push('你担得住钱，挣钱也有门路；越到中年越能攒下。');
    else if(E.trend==='weak' || unfav.indexOf(caiEl)>=0) money.push('你能赚钱，但不适合赌大的。先做稳的收入；别借贷，别担保，别一次押上全部。');
    else money.push('钱要靠稳扎稳打，别指望一次翻本。');
    if(fav.indexOf(shiEl)>=0) money.push('你的钱主要靠手艺、专业和内容，本事越硬，收入越稳。');
    if(E.pct[de]>=30) money.push('同辈朋友多、人情也多；合伙和借钱，先写清楚。');
    if(countMatches(chart,function(g){return g==='偏财';})>0) money.push('会有外快或副业进账，但来得快去得也快；赚到先存。');
    workList.push('<li><b>钱怎么来</b>：'+money.join('')+'</li>');
    workList.push('<li><b>避什么</b>：'+(E.trend==='weak'?'硬扛、透支身体、替人担保。':'一时上头、争一口气、把话说太满。')+'</li>');
    sections.push(sec('work','三','事业与钱','<ul class="plain-list">'+workList.join('')+'</ul>'));

    // 四、感情与家
    var isMale=chart.isMale;
    var spouseNames=isMale?['正财','偏财']:['正官','七杀'];
    var zhengN=countMatches(chart,function(g){ return g===spouseNames[0]; });
    var pianN=countMatches(chart,function(g){ return g===spouseNames[1]; });
    var spouseTotal=zhengN+pianN;
    var palaceEl=BRANCH_EL[chart.dayZhi], palaceFav=fav.indexOf(palaceEl)>=0;
    var dre=chart.relations.filter(function(r){ return r.i===2||r.j===2; });
    var hasChong=dre.some(function(r){ return r.type==='冲'; });
    var hasHe=dre.some(function(r){ return r.type==='六合'||r.type==='半合'||r.type==='三合'; });
    var hasXing=dre.some(function(r){ return r.type==='刑'||r.type==='自刑'||r.type==='害'; });
    var marry=[];
    if(palaceFav) marry.push('你在感情里舍得付出，找对人能互相帮衬。');
    else marry.push('你在感情里想得多、付出多，找情绪稳、能包容的人更重要。');
    if(spouseTotal===0) marry.push('正缘来得晚，多是工作或熟人介绍；不用急。');
    else if(zhengN>0&&pianN>0) marry.push('你的异性缘不差，选择也不少；心定下来，比继续挑更重要。');
    else marry.push('你认定一个人就会认真；别把心软当成妥协。');
    if(hasChong) marry.push('感情位置逢冲：早婚容易反复，晚婚更稳。');
    else if(hasXing) marry.push('感情里容易为小事拌嘴，别翻旧账。');
    else if(hasHe) marry.push('重感情，也容易被人情牵住；要有自己的空间。');
    else marry.push('感情少大波折，平平淡淡更能长久。');
    if(hasShenSha(chart,'桃花')) marry.push('人缘好，异性缘也旺；结婚后要守分寸。');
    var fam=[];
    fam.push('<li><b>母亲 / 长辈</b>：'+(E.pct[yinEl]>=15?'照应多，关键时候有人帮。':'能帮的有限，很多事要自己拿主意。')+'</li>');
    fam.push('<li><b>父亲</b>：'+(E.pct[caiEl]>=15?'有主见，对你影响大。':'缘分浅些，或聚少离多。')+'</li>');
    fam.push('<li><b>朋友</b>：'+(E.pct[de]>=25?'同辈多，人情往来密；别替人担保。':'不必求多，两三个真心的就够。')+'</li>');
    var childNames=isMale?['正官','七杀']:['食神','伤官'];
    var childN=countMatches(chart,function(g){ return childNames.indexOf(g)>=0; });
    fam.push('<li><b>孩子</b>：'+(childN>0?'缘分不薄，不必强求多；把身体养好最要紧。':'缘分来得晚一点，顺其自然。')+'</li>');
    sections.push(sec('family','四','感情与家',p(marry.join(''))+'<ul class="plain-list family-list">'+fam.join('')+'</ul>'));

    // 五、身体
    var health=[];
    var wt=D.elements[lowEl].tcm.split('、').slice(0,3).join('、');
    var st=D.elements[topEl].tcm.split('、').slice(0,3).join('、');
    health.push(p('你最弱的是'+lowEl+'（'+E.pct[lowEl]+'%），对应'+wt+'；最旺的是'+topEl+'（'+E.pct[topEl]+'%），对应'+st+'。'));
    var weakTip={'木':'少熬夜，顾好眼睛和情绪。','火':'注意睡眠、心率和眼睛。','土':'三餐按点，少吃生冷。','金':'注意肺、鼻子和皮肤。','水':'注意腰肾、耳朵，保暖，别久坐。'};
    var strongTip={'木':'火气大时少做决定。','火':'容易上火、心急、睡浅；少辛辣。','土':'少吃撑着，注意脾胃。','金':'皮肤干、说话硬；多润少争。','水':'容易累、贪凉、想太多；多动起来。'};
    health.push(p(weakTip[lowEl]+strongTip[topEl]));
    health.push(p('这是倾向，不是诊断；身体不舒服就去看医生。'));
    sections.push(sec('health','五','身体',health.join('')));

    // 六、十年与一年
    var flow=[];
    var dayuns=chart.yun.dayuns.slice();
    var cur=null, selIndex=(sel&&sel.dayunIndex)||1;
    dayuns.forEach(function(d){ if(d.index===selIndex) cur=d; });
    if(!cur) cur=dayuns[0];
    var selYear=(sel&&sel.year)?+sel.year:new Date().getFullYear();
    if(cur){
      var span=(cur.startYear?cur.startYear+'–'+cur.endYear+'年，':'')+cur.startAge+'–'+cur.endAge+'岁';
      var t1=theme(cur.ganGod), t2=theme(cur.zhiGod);
      var th=(t1===t2)?('「'+t1+'」'):('「'+t1+'」和「'+t2+'」');
      var dadv=cur.level==='吉'?'这十年路顺，想做的事可以往前推。':cur.level==='慎'?'这十年压力大，先守好身体和饭碗。':'这十年有起有落，不是坏运；别贪快，稳定做就有成绩。';
      flow.push('<li><b>这十年</b>（'+span+'）：关键词是'+th+'。'+dadv+'</li>');
    }
    var yIdx=((selYear-4)%60+60)%60, yGZ=C.JIAZI[yIdx];
    var yGan=yGZ.charAt(0), yZhi=yGZ.charAt(1);
    var yGanGod=C.tenGod(dg,yGan), yZhiGod=C.tenGod(dg,HIDDEN[yZhi][0]);
    var yLevel=C.luckLevel(yGan,yZhi,fav);
    var yadv=yLevel==='吉'?'今年偏顺，可以主动一点：该考的试、该谈的事，别拖。':yLevel==='慎'?'今年压力偏大，容易累、容易烦；先守住工作、身体，别冒险。':'今年平常，能成事，也会拖；稳着来。';
    var yt1=theme(yGanGod), yt2=theme(yZhiGod);
    var yth=(yt1===yt2)?('「'+yt1+'」'):('「'+yt1+'」和「'+yt2+'」');
    var fl=[];
    P.forEach(function(pp){ var rr=flowRel(yZhi,pp.zhi); if(rr) fl.push(rr); });
    var yExtra='';
    if(fl.indexOf('冲')>=0) yExtra+='今年会动：换工作、搬家、跑动，或感情起波。';
    if(fl.indexOf('重')>=0) yExtra+='旧事会回头，之前没收尾的事会再来。';
    if(fl.indexOf('合')>=0) yExtra+='容易被合作、人情或感情牵住。';
    flow.push('<li><b>'+selYear+'年</b>：关键词是'+yth+'。'+yadv+yExtra+'</li>');
    try{
      var months=C.getFlowMonths(selYear,dg);
      if(months.length){
        var mi=(sel&&typeof sel.monthIndex==='number')?within(sel.monthIndex,0,months.length-1):0;
        var mo=months[mi];
        var mLevel=C.luckLevel(mo.gan,mo.zhi,fav);
        var mt1=theme(mo.ganGod), mt2=theme(mo.zhiGod);
        var mth=(mt1===mt2)?('「'+mt1+'」'):('「'+mt1+'」和「'+mt2+'」');
        var mlab=mLevel==='吉'?'偏顺':mLevel==='慎'?'偏紧':'平';
        var line='<b>这个月</b>（'+md(mo.startYmd)+'起）：关键词'+mth+'，'+mlab;
        var days=C.getFlowDays(selYear,mi,dg);
        if(days.length){
          var dii=(sel&&typeof sel.dayIndex==='number')?within(sel.dayIndex,0,days.length-1):0;
          var dd=days[dii];
          var dl=C.luckLevel(dd.gan,dd.gz.charAt(1),fav);
          var dlab=dl==='吉'?'偏顺':dl==='慎'?'偏紧':'平';
          line+='；<b>这一天</b>（'+md(dd.ymd)+'，星期'+dd.weekday+'）：关键词「'+theme(dd.god)+'」，'+dlab;
        }
        flow.push('<li>'+line+'。</li>');
      }
      var nx=[];
      for(var k=1;k<=3;k++){
        var yy=selYear+k, gz=C.JIAZI[((yy-4)%60+60)%60];
        var lv=C.luckLevel(gz.charAt(0),gz.charAt(1),fav);
        nx.push(yy+'年'+(lv==='吉'?'顺':lv==='慎'?'紧':'平'));
      }
      flow.push('<li><b>再往后</b>：'+nx.join('；')+'。</li>');
    }catch(e){}
    sections.push(sec('flow','六','十年与一年','<ul class="plain-list">'+flow.join('')+'</ul>'));

    // 七、古书里的三句话
    var strengthPlain, diseasePlain;
    if(E.trend==='weak'){ strengthPlain='太弱就扶。你底子偏弱，先养身体、练本事、攒关系，再谈出头。'; diseasePlain='你缺的是底子、人脉和现金流。先把这三样补硬，短板补上，命就顺。'; }
    else if(E.trend==='strong'){ strengthPlain='太强就收。你底气足、胆子大，劲要用在做事上，不要用在争输赢。'; diseasePlain='你最大的短板是太硬、太倔。肯让一步，路会宽。'; }
    else { strengthPlain='不偏不倚最难得。你底子比较匀，别自己把好局打乱。'; diseasePlain='你的短板是想得久、动得慢。定下目标，就别反复。'; }
    var classics='';
    classics+='<div class="classic-item"><div class="classic-quote">「旺则抑之，弱则扶之。」<cite>《滴天髓》</cite></div><p>'+strengthPlain+'</p></div>';
    classics+='<div class="classic-item"><div class="classic-quote">「有病方为贵，无伤不是奇。」<cite>《神峰通考》</cite></div><p>'+diseasePlain+'</p></div>';
    classics+='<div class="classic-item"><div class="classic-quote">看命先看季节寒暖。<cite>《穷通宝鉴》</cite></div><p>你生在'+seasonWord+'。'+SEASON_LINE[monthZhi]+'</p></div>';
    sections.push(sec('classics','七','古书里的三句话',classics));

    // 八、只记三句
    var rules=[];
    if(E.trend==='weak') rules.push('先睡够。你底子偏弱，硬撑最亏。');
    else if(E.trend==='strong') rules.push('把劲用在做事上，别用在争输赢上。');
    else rules.push('别想太久；想清楚就做。');
    if(E.trend==='weak' || unfav.indexOf(caiEl)>=0) rules.push('不担保、不借大钱、不赌行情。');
    else rules.push('挣到钱先存；别为面子花大钱。');
    if(E.pct[de]>=30) rules.push('跟朋友合伙，先把账写清。');
    else if(hasShenSha(chart,'桃花')) rules.push('感情里守分寸，别把好心变成麻烦。');
    else rules.push('大事晚一天再决定，气头上不回消息。');
    sections.push(sec('remember','八','只记三句','<ol class="plain-list short-rules">'+rules.map(function(r){return '<li>'+r+'</li>';}).join('')+'</ol>'));

    return {name:chart.name||'', sexWord:chart.isMale?'乾造':'坤造', gzs:P.map(function(x){return x.gan+x.zhi;}).join('　'), lead:lead, sections:sections};
  }

  global.BaziReading={buildReading:buildReading};
})(typeof window!=='undefined'?window:globalThis);
