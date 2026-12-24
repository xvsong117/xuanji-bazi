/* 玄机子平 · 命书 v21
 * 在 detail-v19.js 之上再包一层：铁口直断 + 理法/象法拆解。
 * 不删旧文、不改版式骨架：只换「断语」、在每章最前面加一块“断在理上”，
 * 并在每步大运、每一年流年的开头补一句铁断。
 */
(function(global){
  'use strict';
  var C=global.BaziCore, D=global.BAZI_DATA, BD=global.BaziDetail, H=BD&&BD._helpers, BR=global.BaziReading;
  if(!C||!D||!BD||!H||!BR){ return; }
  var esc=H.esc, fp=H.fmtPct;
  var ELEMS=['木','火','土','金','水'];

  var ROLE_USE={
    '比劫':'同辈、硬本事、体力',
    '食伤':'嘴、手艺、点子、熬夜',
    '财':'钱、客户、买卖',
    '官杀':'压力、上司、官司、病痛',
    '印':'平台、证书、长辈、房子'
  };

  function roleOf(c,el){ return H.roleOf(el,c.de); }
  function plate(c,el){ var r=roleOf(c,el); return el+'（'+r+'·'+(ROLE_USE[r]||'')+'）'; }
  function plates(c,arr){ return (arr||[]).map(function(el){ return plate(c,el); }).join('；'); }
  function roleWords(c){
    var w=[];
    (c.fav||[]).forEach(function(el){ var r=roleOf(c,el), s=ROLE_USE[r]; if(s&&w.indexOf(s)<0) w.push(s); });
    return w.join('、')||'自己的本事';
  }
  function god(g){ return D.tenGods[g]||{}; }
  function tcm(el,n){ var t=(D.elements[el]||{}).tcm||el; return t.split('、').slice(0,n||2).join('、'); }
  function yNow(){ return new Date().getFullYear(); }

  /* 每章最前面的“断在理上”：理（命局依据）、象（人事落点）、后果 */
  function cutHTML(rows){
    var h='<div class="v21-cut">';
    h+='<div class="v21-cut-head"><span class="v21-cut-seal">铁</span><span class="v21-cut-title">断在理上</span><em>理法 · 象法</em></div>';
    for(var i=0;i<rows.length;i++){
      h+='<p class="v21-row v21-row-'+rows[i][0]+'"><span class="v21-tag">'+rows[i][0]+'</span><span class="v21-txt">'+esc(rows[i][1]||'')+'</span></p>';
    }
    return h+'</div>';
  }

  /* ============ 总断 ============ */
  function O21(c){
    var p=c.pattern.name||'', top=c.topGods[0]||'';
    var fav=(c.fav||[]).join('、')||'无', unf=(c.unfav||[]).join('、')||'无';
    var v;
    if(c.E.trend==='weak') v=p+'身弱：'+top+'压身，逞强必伤；先借'+fav+'的力，单打独斗撑不久。';
    else if(c.E.trend==='strong') v=p+'身旺：能扛能打，过刚必折；用'+fav+'收住，才守得住。';
    else v=p+'身平：不求险胜，守中求胜；用'+fav+'，忌'+unf+'。';
    var li='月令'+c.P[1].zhi+'，'+c.dg+c.de+'处'+c.E.monthState+'地；同类占'+fp(c.E.samePct)+'，'+(c.E.hasRoots?'有根':'地支无本气根')+'；格局'+p+'。用神'+fav+'，忌神'+unf+'。';
    var xi=top+'最重：'+(god(top).trait||'')+'。你的死穴：'+(c.prof.shadow||'')+'。';
    var guo='该借的力：'+plates(c,c.fav)+'。该防的坑：'+plates(c,c.unfav)+'。';
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]])};
  }

  /* ============ 底子 ============ */
  function B21(c){
    var fav=(c.fav||[]).join('、')||'无', unf=(c.unfav||[]).join('、')||'无';
    var tail=c.E.trend==='weak'?'身弱':c.E.trend==='strong'?'身旺':'身平';
    var v=c.dg+c.de+'生'+c.P[1].zhi+'月，'+c.pattern.name+tail+'：'+(c.E.hasRoots?'根气尚可':'根浅')+'；用神 '+fav+'；忌神 '+unf+'。';
    var li='月令'+c.P[1].zhi+'为提纲：'+c.dg+c.de+'在'+c.P[1].zhi+'月处「'+c.E.monthState+'」地；同类'+fp(c.E.samePct)+'，'+(c.E.hasRoots?('根在'+((c.E.roots||[]).join('、')||'地支')):'地支无本气根')+'。'+(c.pattern.profile&&c.pattern.profile.text?c.pattern.profile.text:'');
    var xi='五行：'+c.sorted.map(function(el){ return el+fp(c.pct[el]); }).join(' · ')+'。'+(D.climate[c.P[1].zhi]||'');
    var guo='用神'+fav+'是药，忌神'+unf+'是病。命里最旺的'+c.sorted[0]+'、最弱的'+c.sorted[c.sorted.length-1]+'，就是一辈子反复吃亏和吃饭的地方。';
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]])};
  }

  /* ============ 性子 ============ */
  function C21(c){
    var t=c.topGods[0]||'';
    var v=(c.prof.short||'')+'；死穴：'+(c.prof.shadow||'')+'。'+t+'当权：'+(god(t).trait||'');
    var li='日主'+c.dg+c.de+'，'+c.E.label+'；'+c.topGods.slice(0,3).map(function(g){ return g+'×'+(c.godCounts[g]||0); }).join('、')+'当权；格局'+c.pattern.name+'。';
    var xi=(c.prof.text||'');
    var guo='不改这个死穴，换多少地方都一样：先输在脾气上，再输在机会上。'+(god(t).shadow?('命里'+t+'的阴影：'+god(t).shadow+'。'):'');
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]])};
  }

  /* ============ 家里与早年 ============ */
  function H21(c){
    var f=c.P[0].ganGod, m=c.P[1].ganGod, F=god(f), M=god(m);
    var rels=(c.chart.relations||[]).filter(function(r){ return r.i<=1&&r.j<=1; }).map(function(r){ return r.label; });
    var v='父亲'+f+'（'+(F.short||'')+'），母亲'+m+'（'+(M.short||'')+'）。父母能帮，但帮不到底；越亲，越要把钱和边界讲清楚。';
    var li='年柱'+c.P[0].gz+'透'+f+'（父），月柱'+c.P[1].gz+'透'+m+'（母）；'+(rels.length?rels.join('；'):'年月两柱无刑冲合')+'。';
    var xi='父亲：'+(F.trait||'')+'。母亲：'+(M.trait||'')+'。';
    var guo='钱、房子、带娃三件事不提前说清，早晚翻脸；父母的钱和主意，三十岁以后少用，关系反而稳。';
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]])};
  }

  /* ============ 婚姻 ============ */
  var MARQ={
    '比肩':'你在家里也讲输赢，把伴侣当对手，日子就过成擂台。',
    '劫财':'配偶宫坐劫财：感情里有人来争，钱和旧情都要防。',
    '食神':'配偶宫坐食神：你会疼人，也挑嘴；日子能过暖，别只顾自己舒服。',
    '伤官':'配偶宫坐伤官：你嘴上不饶人，最会挑伴侣的毛病，吵赢了也会输掉感情。',
    '正财':'配偶宫坐正财：你对伴侣实在，也管得细；别把日子过成记账。',
    '偏财':'配偶宫坐偏财：外面人缘太旺，边界一松就出事。',
    '正官':'配偶宫坐正官：伴侣规矩多、管得严；你服软就顺，顶牛就冷战。',
    '七杀':'配偶宫坐七杀：伴侣硬，你也硬，凑一起是互相拿捏。',
    '正印':'配偶宫坐正印：伴侣像长辈一样照顾你，也会管得多。',
    '偏印':'配偶宫坐偏印：你心里话不往外说，伴侣猜不透，越猜越冷。'
  };
  function M21(c,oldV){
    var sp=c.P[2].mainGod||(c.P[2].hidden&&c.P[2].hidden[0]&&c.P[2].hidden[0].god)||'';
    var isM=c.chart.isMale;
    var a=isM?'正财':'正官', b=isM?'偏财':'七杀';
    var n1=c.godCounts[a]||0, n2=c.godCounts[b]||0;
    var v=(MARQ[sp]||'')+' '+oldV;
    var li='日支'+c.P[2].zhi+'为配偶宫，内藏'+sp+'；'+(isM?'男命以财为妻':'女命以官为夫')+'：'+a+'×'+n1+'、'+b+'×'+n2+'。';
    var xi='放到婚姻里：'+(god(sp).trait||'')+'。';
    var guo='领证前看清人，领证后收起嘴；逢冲、逢合的年份，吵一次就可能把家吵散。';
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]])};
  }

  /* ============ 子女 ============ */
  function CH21(c,oldV){
    var hg=c.P[3].mainGod||(c.P[3].hidden&&c.P[3].hidden[0]&&c.P[3].hidden[0].god)||'';
    var isM=c.chart.isMale;
    var cn=isM?((c.godCounts['正官']||0)+(c.godCounts['七杀']||0)):((c.godCounts['食神']||0)+(c.godCounts['伤官']||0));
    var v='孩子不是来报恩的，是来讨你时间的。'+oldV;
    var li='时柱'+c.P[3].gz+'是子女宫，'+hg+'当权（'+(god(hg).short||'')+'）；'+(isM?'男命以官杀为子女星':'女命以食伤为子女星')+'，共'+cn+'处。';
    var xi='孩子随你：'+(c.prof.short||'')+'。时柱'+hg+'：'+(god(hg).trait||'')+'。';
    var guo='孩子到青春期必顶你一次；你越压，他越拧。小时候多说一句，长大后少吵十句。';
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]])};
  }

  /* ============ 身体 ============ */
  function HE21(c){
    var top=c.sorted[0], low=c.sorted[c.sorted.length-1];
    var topT=tcm(top,2), lowT=tcm(low,2);
    var fav=(c.fav||[]).join('、')||'无';
    var v='最旺'+top+fp(c.pct[top])+'、最弱'+low+fp(c.pct[low])+'：'+topT+'绷得最紧，'+lowT+'最先垮。别熬夜、别酒、别辣。';
    var li='月令'+c.P[1].zhi+'：'+(D.climate[c.P[1].zhi]||'')+' 最旺'+top+'（'+fp(c.pct[top])+'）、最弱'+low+'（'+fp(c.pct[low])+'）；用神'+fav+'。';
    var xi='五行'+top+'主'+(D.elements[top].tcm||'')+'——'+(D.elements[top].note||'')+' '+low+'主'+(D.elements[low].tcm||'')+'——'+(D.elements[low].note||'');
    var guo='体检单上反复出现的两行，就是'+topT+'和'+lowT+'；小病拖三回，就是老病。';
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]])};
  }

  /* ============ 一生大势 ============ */
  function CO21(c){
    var ds=(c.chart.yun&&c.chart.yun.dayuns)||[];
    var g=ds.filter(function(d){return d.level==='吉';});
    var b=ds.filter(function(d){return d.level==='慎';});
    function fmt(a){ return a.map(function(d){return d.startAge+'–'+d.endAge+'岁 '+d.ganzhi;}).join('、'); }
    var v='一生大势：'+(g.length?('吉运在'+fmt(g)+'；'):'没有一步明吉；')+(b.length?('慎运在'+fmt(b)+'。'):'')+'该进时别缩，该守时别冲。';
    var fav=(c.fav||[]).join('、')||'无', unf=(c.unfav||[]).join('、')||'无';
    var li='用神'+fav+'、忌神'+unf+'；大运走'+fav+'是顺水，走'+unf+'是逆水。十步：'+ds.map(function(d){return d.ganzhi+d.level;}).join('、')+'。';
    var xi='你的本事要到'+(g.length?fmt(g):'后面的流年')+'才收得到果子，此前都是扎根。';
    var guo='该进时缩手，错过十年；该守时硬冲，赔掉前面的本。';
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]])};
  }

  /* ============ 学业·事业·财富 ============ */
  function W21(c,oldV){
    var nZ=c.godCounts['正财']||0, nP=c.godCounts['偏财']||0;
    var nS=(c.godCounts['食神']||0)+(c.godCounts['伤官']||0);
    var v='饭碗端在'+roleWords(c)+'上，不靠运气。'+oldV;
    var inds=(c.fav||[]).map(function(el){ return D.elements[el]&&D.elements[el].industry; }).filter(Boolean).join('；');
    var li='日主'+c.dg+c.de+'，'+c.E.label+'；十神最重 '+c.topGods.slice(0,3).join('、')+'。财星：正财×'+nZ+'、偏财×'+nP+'；生财的食伤×'+nS+'。';
    var xi='五行喜'+(c.fav||[]).join('、')+'，行业往'+inds+'。';
    var guo='你的钱只从'+roleWords(c)+'来；投机、快钱、重仓合伙，三条路都堵。';
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]])};
  }

  /* ============ 大运 ============ */
  var ACT={吉:'顺水，敢进。',慎:'逆水，先守。',平:'平水，稳扎。'};
  function luckBasis(c,d){
    if(!(c.fav&&c.fav.length)) return '原局喜忌不显，吉凶看流年，不单看大运。';
    var se=C.STEM_EL[d.gan], be=C.BRANCH_EL[d.zhi];
    var a=(c.fav||[]).indexOf(se)>=0, b=(c.fav||[]).indexOf(be)>=0;
    return '天干'+d.gan+'（'+se+'）'+(a?'载用神':'落忌神')+'，地支'+d.zhi+'（'+be+'）'+(b?'载用神':'落忌神')+'：'+(a&&b?'干支齐力，是吉运':a||b?'力只来一半，是平运':'两头都落空，是慎运');
  }
  function D21(c){
    var ds=(c.chart.yun&&c.chart.yun.dayuns)||[], y=yNow(), cur=null, ci=-1;
    ds.forEach(function(d,i){ if(d.startYear<=y&&y<=d.endYear){ cur=d; ci=i; } });
    if(!cur) return null;
    var v='当前 '+cur.startAge+'–'+cur.endAge+'岁 '+cur.ganzhi+'（'+cur.startYear+'–'+cur.endYear+'）'+cur.level+'：'+ACT[cur.level]+(god(cur.ganGod).short||'')+'当道。';
    var li=luckBasis(c,cur)+'；大运天干'+cur.ganGod+'、地支'+cur.zhiGod+'。';
    var xi=(DY21[cur.ganGod]?DY21[cur.ganGod][ci%2]:'')+' 地支上'+cur.zhiGod+'：'+(god(cur.zhiGod).short||'')+'。';
    var nx=ds[ci+1];
    var guo=nx?('下一步 '+nx.ganzhi+'（'+nx.startAge+'–'+nx.endAge+'岁，'+nx.startYear+'–'+nx.endYear+'，'+nx.level+'）：'+(nx.level==='慎'?'先守，别扩张。':nx.level==='吉'?'可进，别错过。':'稳住，别折腾。')):'这一步走到头，后面看流年。';
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]]), cur:cur};
  }

  /* ============ 流年 ============ */
  var YEAR21={
    '正官':['正官压身：职位、合同、名声三件事找上门。顶撞上司、心存侥幸、留下把柄，今年就丢脸。','正官当头：规矩大过人情。该签的字看三遍，该守的礼一步别少；想升，先把柄藏好。'],
    '七杀':['七杀当权：压力、竞争、是非一起来。扛得住就上位，扛不住就伤身。别硬碰、别担保、别惹官非。','七杀贴身：小人、病痛、纠纷专挑你软的地方下手。今年越急越吃亏，先稳，再还手。'],
    '正印':['正印到位：贵人、证书、平台愿意拉你一把；也是有人借关心替你做主。该拿的资历，今年拿到手。','正印护身：长辈出面、单位兜底，读书考试最顺。别懒，别人帮的是力，不是替你走完。'],
    '偏印':['偏印当值：适合闭门学一门冷门硬技，灵感多。别疑心、别多话，想太多会把机会想没。','偏印主事：心会变孤，学得进、也容易钻牛角尖；别在这年随便换赛道，先把一门吃透。'],
    '比肩':['比肩到来：同辈、朋友、合伙的钱事找上门。合作先把分账写清，钱没赚到反丢交情。','比肩当值：想法硬、脾气也硬，谁劝都听不进。硬顶只会把帮手推走，先听后说。'],
    '劫财':['劫财临身：熟人借钱、拉你合伙、叫你担保，答应一样漏一样。今年守钱，比赚钱要紧。','劫财当值：同辈分利、投资冲动，钱到手里就留不住。借出去的当丢了，合伙的先写退出条款。'],
    '食神':['食神当头：口福、手艺、作品都顺，靠专业能露脸。别把舒服日子过懒，也别只说不做。','食神当值：吃吃喝喝、人缘和作品运好。小心嘴到头来变懒，今年要交一件真东西出来。'],
    '伤官':['伤官当值：嘴快、才华露、脾气也上来。顶上司、怼客户、跟伴侣争一句，赢了口舌输了饭碗。','伤官透出：点子多、不服管，最容易说真话得罪人。把话说七分，把事做十分。'],
    '正财':['正财到位：工资、奖金、置产都实在，钱是稳的。别贪快、别借贷加码，财多会压身。','正财当头：逐月发工资、慢慢攒，最忌嫌慢去赌。细细算账，今年能留住一笔。'],
    '偏财':['偏财临身：外快、人情、异性缘都旺，钱来得快去得也快。别碰高息、别赌、别把外面的热闹带回家里。','偏财当值：机会、应酬、桃花一起来。赚外快可以，押身家不行；边界松一寸，后面亏一尺。']
  };

  var DY21={
    '比肩':['这十年靠自己和同辈：能拉来帮手，也能被伙伴分走功劳。先把利益讲明。','这十年主见最大，谁劝都不听。自己牵头可以，别把帮手全得罪光。'],
    '劫财':['这十年熟人最容易伸手：借钱、担保、合伙，沾一样漏一样。','这十年钱留不住、人来得杂；把钱包捂紧，别替人背账。'],
    '食神':['这十年靠手艺和口碑吃饭，日子缓得下来；别把舒服过成懒。','这十年有口福、有作品、有人缘；趁顺把一门手艺做熟。'],
    '伤官':['这十年才华和脾气一起冒头：能出头，也最容易顶撞上司、得罪人。','这十年嘴快、点子多、不服管；抢功的事别干，越权的话别说。'],
    '正财':['这十年钱是实的：工资、房子、稳定收入。别为小利计较，也别借贷加码。','这十年财路稳，适合攒钱置产；想一夜暴富，就是走错门。'],
    '偏财':['这十年外快、人面都旺，钱来得快去得也快；别赌、别贪、别把外面的热闹带回家里。','这十年机会和桃花一起来；赚外快可以，押身家不行，边界松一寸亏一尺。'],
    '正官':['这十年规矩、名声、职位压过来；守得住名分就升，心存侥幸就翻车。','这十年公文、考核、上司的事最多；留好证据，别顶规矩。'],
    '七杀':['这十年压力和竞争最重：扛住能上位，扛不住就伤身体、惹是非。','这十年小人、硬仗、是非专挑你：别硬碰硬，先保住身体和清白。'],
    '正印':['这十年贵人和平台最旺：考试、证书、职称、长辈都能帮你；也容易被他们安排。','这十年读书考证最顺，有人兜底；别把别人帮的力，当成替你走路。'],
    '偏印':['这十年适合钻冷门、技术、偏门学问；心会变孤，想太多会把机会错过。','这十年悟性高、学得进；别疑心、别多话，先把一门吃透。']
  };

  function yearGz(y){ return C.JIAZI[((y-4)%60+60)%60]; }
  function A21(c){
    var y=yNow(), gz=yearGz(y), gan=gz[0], zhi=gz[1];
    var gd=C.tenGod(c.dg,gan), lvl=C.luckLevel(gan,zhi,c.fav);
    var v='今年 '+gz+'：'+YEAR21[gd][y%2];
    var rels=[];
    ['年','月','日','时'].forEach(function(lab,i){
      var r=H.flowRel(zhi,c.P[i].zhi);
      if(r) rels.push(lab+'柱逢'+r);
    });
    var li='流年天干'+gan+'为'+gd+'、地支'+zhi+'主'+C.tenGod(c.dg,C.HIDDEN[zhi][0])+'；流运'+lvl+'。'+(rels.length?('流年地支'+zhi+'与命局：'+rels.join('、')+'。'):('流年地支'+zhi+'与命局无冲无合。'));
    var xi=(god(gd).trait||'')+'。放到今年：'+(god(gd).shadow||'')+'。';
    var guo='今年的选择，决定明年是收账还是还债。';
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]])};
  }

  /* ============ 未来三年与做法 ============ */
  function AC21(c,oldV){
    var v=oldV+' 好月不抓，过村没店；慎月别碰大钱、大合同、大手术。';
    var li='用神'+(c.fav||[]).join('、')+'、忌神'+(c.unfav||[]).join('、')+'；好月顺着用神走，坏月反着用神走。';
    var xi='好月是用来办事的，不是用来观望的；慎月是用来守成的，不是用来翻本的。';
    var guo='该动时拖，错过一轮；该守时冲，赔上一笔。';
    return {v:v,b:cutHTML([['理',li],['象',xi],['后果',guo]])};
  }

  /* 给每步大运、每一年补“铁断” */
  function injectDayun(html,c){
    var ds=(c.chart.yun&&c.chart.yun.dayuns)||[];
    return html.replace(/(<details[^>]*class="detail-run d19-run"[^>]*data-dy="(\d+)"[^>]*>[\s\S]*?<p class="d19-lede">[\s\S]*?<\/p>)/g,function(m,all,idx){
      var d=ds[Number(idx)-1]; if(!d) return m;
      var pre=d.level==='慎'?'紧运：':d.level==='吉'?'顺运：':'平运：';
      var line=pre+(DY21[d.ganGod]?DY21[d.ganGod][Number(idx)%2]:'')+' 支上'+d.zhiGod+'：'+(god(d.zhiGod).short||'')+'。';
      return all+'<p class="v21-stepcut"><span class="v21-stepcut-k">此运铁断</span>'+esc(line)+'</p>';
    });
  }
  function injectAnnual(html,c){
    return html.replace(/(<details[^>]*class="detail-year d19-year"[^>]*data-year="(\d+)"[^>]*>[\s\S]*?<p class="d19-lede">[\s\S]*?<\/p>)/g,function(m,all,ys){
      var yy=+ys, gz=yearGz(yy), gan=gz[0], zhi=gz[1];
      var gd=C.tenGod(c.dg,gan), lvl=C.luckLevel(gan,zhi,c.fav);
      if(!YEAR21[gd]) return m;
      var pre=lvl==='吉'?'吉年，可进：':lvl==='慎'?'慎年，先守：':'平年，稳住：';
      return all+'<p class="v21-yearcut"><span class="v21-yearcut-k">铁断</span>'+esc(pre+YEAR21[gd][yy%2])+'</p>';
    });
  }

  /* ============ 挂载：改 BD.buildDetail ============ */
  var origBuild=BD.buildDetail;
  BD.buildDetail=function(chart){
    var res=origBuild.apply(this,arguments);
    if(!res||!res.sections) return res;
    var c=BD._ctx(chart);
    var map={};
    res.sections.forEach(function(s){ map[s.id]=s; });
    function put(id,o){
      if(!map[id]) return;
      map[id].verdict=o.v;
      map[id].html=o.b+(map[id].html||'');
    }
    put('basics',B21(c));
    put('character',C21(c));
    put('home',H21(c));
    if(map.marriage) put('marriage',M21(c,map.marriage.verdict));
    if(map.children) put('children',CH21(c,map.children.verdict));
    put('health',HE21(c));
    put('course',CO21(c));
    if(map.work) put('work',W21(c,map.work.verdict));
    var dy=D21(c);
    if(dy) put('dayun',dy);
    put('annual',A21(c));
    if(map.action) put('action',AC21(c,map.action.verdict));
    if(map.dayun) map.dayun.html=injectDayun(map.dayun.html,c);
    if(map.annual) map.annual.html=injectAnnual(map.annual.html,c);
    res.v21=true;
    return res;
  };

  /* ============ 挂载：改 BR.buildReading（总断在 app 的 quick 里用） ============ */
  var origReading=BR.buildReading;
  BR.buildReading=function(chart){
    var r=origReading.apply(this,arguments);
    try{
      var c=BD._ctx(chart);
      (r.sections||[]).forEach(function(s){
        if(s.id==='overall'){
          var o=O21(c);
          s.verdict=o.v;
          s.html=o.b+(s.html||'');
        }
      });
    }catch(e){ if(global.console) global.console.error(e); }
    return r;
  };

  global.BaziDetailV21={version:'21',built:true};
})(typeof window!=='undefined'?window:globalThis);
