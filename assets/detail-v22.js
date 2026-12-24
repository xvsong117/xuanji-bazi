/* 玄机子平 · 命书 v22
 * 在 v21 之上再收一层：
 *  - 直断（r.lead）按盘重写，不再拿通用职业话术套所有命盘；
 *  - 总断去掉 BLUNT 通用段，只留本盘推导；
 *  - 学业·事业·财富追加「实事细断」：钱从哪来、哪条路不能走、行业岗位、
 *    打工还是单干、学历、进账/破财/跳槽的具体年份；
 *  - 清掉跨盘 60/60 的套话，按本盘数据改成人话。
 * 不改既有的章节结构、字数与年份口径。
 */
(function(global){
  'use strict';
  var C=global.BaziCore, D=global.BAZI_DATA, BD=global.BaziDetail, H=BD&&BD._helpers, BR=global.BaziReading;
  if(!C||!D||!BD||!H||!BR){ return; }
  var esc=H.esc, fp=H.fmtPct;
  var ELEMS=['木','火','土','金','水'];
  var SEASON={'寅':'初春','卯':'仲春','辰':'春末','巳':'初夏','午':'盛夏','未':'夏末','申':'初秋','酉':'仲秋','戌':'深秋','亥':'初冬','子':'隆冬','丑':'冬末'};
  var STRPLAIN={'身旺':'底气很足','偏旺':'底气偏足','中和':'底子比较匀','偏弱':'底气偏弱','身弱':'底气较弱'};
  var ROLE_USE={'比劫':'同辈、硬本事、体力','食伤':'嘴、手艺、点子、熬夜','财':'钱、客户、买卖','官杀':'压力、上司、官司、病痛','印':'平台、证书、长辈、房子'};
  var AVOID={
    '火':'少熬夜、少酒、少辣，别再把火拱起来。',
    '水':'少冰饮、少夜宵、少久坐，别让寒湿积着。',
    '木':'少动怒、少憋气，夜里少翻旧账。',
    '金':'少烟、少辛辣，别在干冷的地方久待。',
    '土':'少甜腻、少久坐，别窝着不动。'
  };

  function hsh(s){ var h=0; s=String(s); for(var i=0;i<s.length;i++) h=(h*33+s.charCodeAt(i))>>>0; return h; }
  function keyOf(c){ return (c.P||[]).map(function(p){return p.gz;}).join('')+c.dg+c.de+(c.chart.isMale?'男':'女'); }
  function one(c,arr){ return arr[hsh(keyOf(c)+arr[0])%arr.length]; }
  function uniq(a){ var o=[],s={}; (a||[]).forEach(function(x){ if(x&&!s[x]){s[x]=1;o.push(x);} }); return o; }
  function sum(a){ return (a||[]).reduce(function(x,y){ return x+(y||0); },0); }
  function roleOf(c,el){ return H.roleOf(el,c.de); }
  function roleEl(c,r){ var i=ELEMS.indexOf(c.de); var off={'比劫':0,'食伤':1,'财':2,'官杀':3,'印':4}[r]||0; return ELEMS[(i+off+5)%5]; }
  function roleWords(c){
    var w=[]; (c.fav||[]).forEach(function(el){ var r=roleOf(c,el), s=ROLE_USE[r]; if(s&&w.indexOf(s)<0) w.push(s); });
    return w.join('、')||'自己的本事';
  }
  function industryWords(c,n){
    var out=[]; (c.fav||[]).forEach(function(el){ var s=(D.elements[el]||{}).industry||''; s.split('、').forEach(function(x){ if(x&&out.indexOf(x)<0) out.push(x); }); });
    return out.slice(0,n||3).join('、')||'靠专业和平台';
  }
  function domains(c,n){
    var out=[]; c.topGods.forEach(function(g){ var s=(D.tenGods[g]||{}).domain||''; s.split('、').forEach(function(x){ if(x&&out.indexOf(x)<0) out.push(x); }); });
    return out.slice(0,n||4).join('、')||'靠本事吃饭的行当';
  }
  function curDayun(c){
    var y=new Date().getFullYear(), ds=(c.chart.yun&&c.chart.yun.dayuns)||[], cur=null, idx=-1;
    ds.forEach(function(d,i){ if(d.startYear<=y&&y<=d.endYear){ cur=d; idx=i; } });
    return {cur:cur,idx:idx,ds:ds,now:y};
  }
  function flowRels(c,zhi){
    var out=[];
    ['年','月','日','时'].forEach(function(lab,i){ var r=H.flowRel(zhi,c.P[i].zhi); if(r) out.push(lab+r); });
    return out;
  }
  function ym(c,y){
    var gz=H.gzOfYear(y), gan=gz.charAt(0), zhi=gz.charAt(1);
    return {y:y,gz:gz,gan:gan,zhi:zhi,god:C.tenGod(c.dg,gan),level:C.luckLevel(gan,zhi,c.fav),rel:flowRels(c,zhi)};
  }
  function years(c,from,to,pred,max){
    var o=[]; for(var y=from;y<=to;y++){ var m=ym(c,y); if(pred(m)){ o.push(m); if(o.length>=max) break; } } return o;
  }
  function ylist(arr){ return arr.map(function(m){ return m.y+' '+m.gz+'（'+m.god+'）'; }).join('、'); }

  /* ============ 直断（页首） ============ */
  function lead22(c){
    var P=c.P, top=c.topGods[0]||'', n=c.godCounts[top]||0;
    var season=SEASON[P[1].zhi]||'', sw=STRPLAIN[c.E.label]||c.E.label||'';
    var pat=(c.pattern&&c.pattern.name)||'', t2=c.topGods[1]||'', n2=c.godCounts[t2]||0;
    var o=curDayun(c), cur=o.cur;
    var luck=cur?(cur.startAge+'–'+cur.endAge+'岁走'+cur.ganzhi+'，'+(cur.level==='吉'?'顺，可进':cur.level==='慎'?'紧，先守':'平，稳住')):'眼下这一步走完了，看流年';
    var s1=one(c,[
      '日主'+c.dg+c.de+'生在'+P[1].zhi+'月（'+season+'），'+sw+'，'+pat+'。',
      c.dg+c.de+'日主，月令'+P[1].zhi+'，'+season+'生人，'+sw+'；月上是'+P[1].mainGod+'，格局'+pat+'。',
      c.dg+c.de+'命，'+P[1].zhi+'月'+season+'出生，'+sw+'；'+pat+'，'+(c.E.hasRoots?'地支有根':'地支无本气根')+'。',
      '这盘是'+c.dg+c.de+'日主，时令在'+season+'（'+P[1].zhi+'月），'+sw+'，'+pat+'。',
      '月令'+P[1].zhi+'（'+season+'），'+c.dg+c.de+sw+'；'+pat+'，'+(c.E.hasRoots?'根气托得住':'根薄要借力')+'。'
    ]);
    var s2=one(c,[
      '最重的是'+top+'（'+n+'处）：'+(D.tenGods[top]||{}).trait+'。',
      top+'在你命里占了'+n+'处，'+(D.tenGods[top]||{}).trait+'。',
      '你身上'+top+'×'+n+'最重：'+(D.tenGods[top]||{}).trait+'。',
      '十神里'+top+'×'+n+'压头：'+(D.tenGods[top]||{}).trait+'。'
    ]);
    var s2b=one(c,[
      '吃的是'+roleWords(c)+'这碗饭，行业往'+industryWords(c,3)+'一带找。',
      '你的本钱是'+roleWords(c)+'；赛道看'+industryWords(c,3)+'。',
      '挣钱靠'+roleWords(c)+'，方向在'+industryWords(c,3)+'。',
      '饭碗端在'+roleWords(c)+'上，路子往'+industryWords(c,3)+'走。'
    ]);
    var s3=one(c,[
      c.topEl+'最旺（'+fp(c.pct[c.topEl])+'）、'+c.lowEl+'最弱（'+fp(c.pct[c.lowEl])+'）；'+c.fav.join('、')+'帮你，'+c.unfav.join('、')+'拖你；'+luck+'。',
      '盘里'+c.topEl+'最多、'+c.lowEl+'最少；靠'+c.fav.join('、')+'，忌'+c.unfav.join('、')+'；'+luck+'。',
      '五行'+c.topEl+'最重、'+c.lowEl+'最轻；得'+c.fav.join('、')+'则顺、见'+c.unfav.join('、')+'则耗；'+luck+'。',
      c.topEl+'占'+fp(c.pct[c.topEl])+'、'+c.lowEl+'只占'+fp(c.pct[c.lowEl])+'：喜'+c.fav.join('、')+'，忌'+c.unfav.join('、')+'；'+luck+'。'
    ]);
    return s1+s2+s2b+s3;
  }

  /* ============ 总断：去掉通用 BLUNT 段 ============ */
  function overallP(c){
    var rels=(c.chart.relations||[]).map(function(r){ return r.label; });
    var s='四柱'+c.P.map(function(p){ return p.gz; }).join('、')+'，日主'+c.dg+c.de+'；'+(rels.length?'局中'+rels.join('；'):'局中没有明显的刑冲合害')+'。';
    var s2=one(c,[
      '能用的力是'+c.fav.join('、')+'（'+roleWords(c)+'），要躲的力是'+c.unfav.join('、')+'；先把这两道门看住。',
      '喜'+c.fav.join('、')+'、忌'+c.unfav.join('、')+'；顺喜则起，犯忌则耗，这是这盘一以贯之的规矩。',
      '用神落在'+c.fav.join('、')+'，忌神落在'+c.unfav.join('、')+'；走对路比使蛮劲值钱。'
    ]);
    return '<p>'+esc(s)+'</p><p>'+esc(s2)+'</p>';
  }
  function cutHead(html){
    var i=(html||'').indexOf('</p></div><p>');
    if(i>=0) return html.slice(0,i+11);
    i=(html||'').indexOf('<ul class="plain-list');
    if(i>=0) return html.slice(0,i);
    return html||'';
  }

  /* ============ 学业·事业·财富：实事细断 ============ */
  function it(label,val){ return '<li><b>'+esc(label)+'：</b>'+esc(val)+'</li>'; }
  function work22(c){
    var g=c.godCounts||{};
    var zheng=g['正财']||0, pian=g['偏财']||0;
    var shi=(g['食神']||0)+(g['伤官']||0), bi=(g['比肩']||0)+(g['劫财']||0);
    var guan=(g['正官']||0)+(g['七杀']||0), yin=(g['正印']||0)+(g['偏印']||0);
    var caiE=roleEl(c,'财'), shiE=roleEl(c,'食伤'), guanE=roleEl(c,'官杀'), yinE=roleEl(c,'印');
    var caiFav=c.fav.indexOf(caiE)>=0, caiUnf=c.unfav.indexOf(caiE)>=0;
    var shiFav=c.fav.indexOf(shiE)>=0, guanFav=c.fav.indexOf(guanE)>=0, yinFav=c.fav.indexOf(yinE)>=0;
    var now=new Date().getFullYear(), y0=now+1, y1=now+10, y20=now+20;
    var items=[];

    /* 1. 财局底盘 */
    var base='财星：正财×'+zheng+'、偏财×'+pian+'；食伤（生财）×'+shi+'；比劫（分财）×'+bi+'；官杀（护财／耗身）×'+guan+'；印（靠山）×'+yin+'。';
    if(zheng===0&&pian===0) base+='命里财星不现：钱是拿时间、手艺、资质换来的，不是靠钱生钱；听到“稳赚不赔”，直接走。';
    else if(caiFav&&shi>0) base+='食伤生财、财又是喜用：越做越值钱，挣得下也留得住。';
    else if(caiFav) base+='财是你担得起的：靠正业、项目款和长期积累，钱能存住。';
    else if(shi>0) base+='食伤能生财，但财是你的忌神：能挣，也漏得快；钱一多，是非、身体、人情账跟着来。';
    else base+='财是你的忌神：看见高息、快钱、“稳赚”就躲；你是守财的命，不是赌命的命。';
    if(bi>=2) base+='比劫×'+bi+'处来分你的钱：合伙、担保、借名，三样不能碰。';
    items.push(it('财局底盘',base));

    /* 2. 钱从哪来 / 哪条不能走 */
    var from='';
    if(caiFav||caiUnf){
      if(shi>0) from+='靠'+roleWords(c)+'换钱，卖的是手艺、作品、嘴和专业；';
      if(guan>0) from+='职位、名分和平台给的是底薪和资源；';
      if(yin>0&&yinFav) from+='证书、资格、长辈和单位给的是长期饭票；';
      if(bi>0) from+='同辈、团队、同行也会递活来；';
    }else{ from+='靠'+roleWords(c)+'和'+roleWords(c)+'吃饭，一步一步挣。'; }
    var from2=(c.fav.length?(c.fav[0]+'是你的用神，离它近的行业和岗位就是来钱口：'+industryWords(c,3)+'。'):'原局喜忌不分明，钱靠已经熟的那门行当来。');
    items.push(it('钱从哪来',from+from2));

    var no=[];
    if(bi>=1) no.push('熟人借钱、当担保人、借名头开公司');
    if(caiUnf||bi>=2) no.push('重仓囤货、借高息、把全部身家压一个项目');
    if(guan>0&&!guanFav) no.push('跟上级硬碰、争位出头、涉官司');
    if(shi>0&&!shiFav) no.push('靠嘴硬、顶客户、熬夜赶活');
    if(yin>0&&!yinFav) no.push('窝在舒适区死读书、等别人安排');
    if(!no.length) no.push('投机、加杠杆、听熟人“内部消息”');
    items.push(it('不能碰的钱路',no.slice(0,4).join('；')+'。'));

    /* 3. 行业与岗位 */
    var lines=[];
    (c.fav||[]).forEach(function(e){
      var el=D.elements[e]||{};
      lines.push(e+'：'+el.industry+'；方位'+el.dir+'；颜色'+el.colorName);
    });
    items.push(it('行业与赛道',lines.join('。')+(lines.length?'。':'原局喜忌不分明，按已有经验选方向。')));
    items.push(it('具体岗位',domains(c,5)+'。最忌讳的岗位：离'+(c.unfav[0]||'忌神')+'最近的活，别久做。'));

    /* 4. 打工还是单干 */
    var mode;
    if(caiFav&&shi>=1&&bi<=2) mode='先打工学链路，再自己干：从一个人的生意开始（咨询、接单、工作室），别一上来租店、囤货、招人。';
    else if(caiFav&&shi>=2) mode='靠本事挂在平台上：在单位或大公司拿工资，用水手接私活；独立开店要等稳定客源再说。';
    else if(caiFav) mode='有担财的底子，但生财的食伤不旺：钱走工资、项目款、长期资产；别追风口。';
    else if(yin>=2||yinFav) mode='死守专业岗位：证书、资历、平台是你最稳的来路；别借钱创业。';
    else if(guan>=2||guanFav) mode='吃规矩饭：大平台、体制、管理岗；先熬资历，别私下拉帮结派。';
    else if(bi>=2) mode='别合伙、别担保、别借名；要合作，先写清分账和退出。';
    else mode='稳工资＋一门能收费的手艺；别指望投机翻本。';
    if(bi>=2) mode+=' 比劫×'+bi+'：合伙必被分账，账目先黑纸白字。';
    items.push(it('打工还是单干',mode));

    /* 5. 学历与学习 */
    var stu='';
    stu+=(yin>=1?'有印星（×'+yin+'）护着：学历、资格证、职称这条路走得通，先把该考的本子拿到手。':'印星不见：学历靠硬考，别指望老师或贵人兜底。');
    stu+=(shi>=1?' 食伤×'+shi+'：动手、表达、作品是你的强项。':' 食伤不旺：优势在照章办事，别选纯靠灵感的路。');
    var exam=years(c,y0,y20,function(m){ return m.level!=='慎'&&(m.god==='正印'||m.god==='偏印'||m.god==='正官'); },4);
    stu+=' 最该考证、进修的年份：'+(exam.length?ylist(exam):'这二十年没有特别集中的，按部就班考。')+'。';
    items.push(it('学历与学习',stu));

    /* 6. 进账年、破财年、升职跳槽 */
    var rich=years(c,y0,y20,function(m){ return m.level!=='慎'&&(m.god==='正财'||m.god==='偏财'); },5);
    var feed=years(c,y0,y20,function(m){ return m.level!=='慎'&&(m.god==='食神'||m.god==='伤官'); },4);
    items.push(it('进账年',(rich.length?'正财／偏财年：'+ylist(rich)+'。这些年份涨薪、奖金、项目款最有着落。':'这二十年财年不集中，靠每年工资和长期积累。')+(feed.length?' 手艺生财的年份：'+ylist(feed)+'。':'')));
    var risk=years(c,y0,y20,function(m){ return m.level==='慎'||m.god==='劫财'; },5);
    items.push(it('破财年',(risk.length?'这些年份别投、别借、别担保、别扩店：'+ylist(risk)+'。':'这二十年没有集中的爆雷年；平时守住现金流即可。')));
    var prom=years(c,y0,y20,function(m){ return m.level!=='慎'&&(m.god==='正官'||m.god==='七杀'); },4);
    var move=years(c,y0,y20,function(m){ return m.level!=='慎'&&(m.god==='食神'||m.god==='伤官'||m.rel.indexOf('日冲')>=0||m.rel.indexOf('月冲')>=0); },4);
    items.push(it('升职 / 跳槽',(prom.length?'升职、被看见的年份：'+ylist(prom)+'。':'升职不靠流年，靠平台和资历。')+(move.length?' 换岗、转行、跳槽的窗口：'+ylist(move)+'；没找好下家别裸辞。':' 这二十年别乱跳，守住一个能积累的位置。')));

    /* 7. 投资与合伙 */
    var inv;
    if(caiFav&&shi>0) inv='可以碰：只做看得懂、能算出回报的；仓位分开，不借高息。';
    else if(caiFav) inv='可以买长期资产、存定期；只碰看得懂的。';
    else inv='不碰：股票、理财、虚拟币、加盟，一律不重仓；亏了当学费的地方别借第二次。';
    inv+=' '+one(c,['合伙底线：出资、分账、退出、谁担责，写成纸；不替人签担保。','要合伙先小人后君子：股份、退股、谁背债，一条条写进纸；口头承诺不算。','再好的朋友也别担保；真要合作，账目每月对一次，转账备注写用途。','合同三件套：钱怎么分、事谁拍板、怎么退出；缺一条就别签。']);
    if(bi>=2) inv+=' 你的比劫×'+bi+'摆在这，熟人一开口就借，等于自己送钱。';
    items.push(it('投资与合伙',inv));

    /* 8. 未来三步大运的财运 */
    var o=curDayun(c), ds=o.ds, ci=o.idx, fut=[];
    if(ci>=0){
      for(var k=ci;k<Math.min(ds.length,ci+3);k++){
        var d=ds[k];
        var body;
        if(d.level==='慎') body='守成年：不扩张、不担保、不借钱，守住现金流就是赢。';
        else if(d.level==='吉'&&(d.ganGod==='正财'||d.ganGod==='偏财'||d.ganGod==='食神'||d.ganGod==='伤官')) body='进账提速：靠本事、项目、客户换钱，能存下一笔。';
        else if(d.level==='吉'&&(d.ganGod==='正官'||d.ganGod==='七杀'||d.ganGod==='正印'||d.ganGod==='偏印')) body='位置和资格抬上来，工资档会上调。';
        else if(d.level==='吉') body='靠团队、人脉来钱；分账先写清。';
        else body='收入平稳，靠工资和积累，不大动。';
        fut.push(d.startAge+'–'+d.endAge+'岁 '+d.ganzhi+'（'+d.startYear+'–'+d.endYear+'，'+d.level+'）：'+body);
      }
    }
    items.push(it('未来三步财运',fut.join(' ')||'看流年。'));

    /* 9. 守钱的办法 */
    var keep='你的漏口：'+c.prof.shadow+'。';
    keep+=one(c,['每月钱到手先划走一成，放够三个月开销再谈投资。','大额支出隔夜再签，合同、借条、聊天记录都留底。','工资卡与生意账分开，家里人的钱与自己的钱分开。','别用信用卡和网贷填缺口，缺钱先砍开支，别借新还旧。']);
    items.push(it('守钱的办法',keep));

    var h='<div class="v22-work-extra"><div class="v22-subhead"><span class="v22-seal">实</span><b>财运·事业 实事细断</b><em>盘上落点 · 往前看二十年</em></div><ul class="plain-list detail-facts">'+items.join('')+'</ul></div>';
    return h;
  }

  function workVerdict22(c){
    var g=c.godCounts||{}, zheng=g['正财']||0, pian=g['偏财']||0;
    var shi=(g['食神']||0)+(g['伤官']||0), bi=(g['比肩']||0)+(g['劫财']||0);
    var caiE=roleEl(c,'财'), caiFav=c.fav.indexOf(caiE)>=0;
    var rich=years(c,new Date().getFullYear()+1,new Date().getFullYear()+10,function(m){ return m.level!=='慎'&&(m.god==='正财'||m.god==='偏财'); },1);
    var risk=years(c,new Date().getFullYear()+1,new Date().getFullYear()+10,function(m){ return m.level==='慎'||m.god==='劫财'; },1);
    var money;
    if(zheng===0&&pian===0) money='财星不见，靠'+roleWords(c)+'换钱';
    else if(caiFav&&shi>0) money='食伤生财，靠'+roleWords(c)+'越做越厚';
    else if(caiFav) money='财为喜用，钱能挣也能存';
    else money='财是忌神，能挣也漏得快';
    return '钱路：'+money+'；正财×'+zheng+'、偏财×'+pian+'、食伤×'+shi+'、比劫×'+bi+'。'+(rich.length?('下一个进账年在'+rich[0].y+' '+rich[0].gz+'。'):'')+(risk.length?(' '+risk[0].y+' 年先守钱。'):'');
  }

  /* ============ 替换掉的通用句 ============ */
  function rep(html, from, to){
    if(!html||html.indexOf(from)<0) return html;
    return html.split(from).join(to);
  }
  function characterGuo22(c){
    var t=c.topGods[0]||'', n=c.godCounts[t]||0, sh=c.prof.shadow||'敏感、自尊心强';
    var t2=c.topGods[1]||'';
    return '你命里'+t+'×'+n+'压着，'+(D.tenGods[t]||{}).shadow+'。不改掉“'+sh+'”，换个地方还是同一出：先输在人上，再输在机会上。'+(t2?('尤其逢'+t2+'当权的年份，旧毛病会被放大。'):'');
  }
  function homeGuo22(c){
    var f=c.P[0].ganGod, m=c.P[1].ganGod;
    var yq=(c.godCounts['正财']||0)+(c.godCounts['偏财']||0);
    var tail;
    if(m==='正印'||m==='偏印') tail='父母管得细，越早分开住越少拉扯。';
    else if(m==='正官'||m==='七杀') tail='家里规矩硬，你越听话越被安排；工作、婚事要自己拿主意。';
    else if(m==='正财'||m==='偏财') tail='家里的钱事多，亲戚账要算清；老人插手多半为钱。';
    else tail='父母脾气直，话说重了别往心里去；大事自己拍板。';
    var sign=one(c,['成家后先把三件事立字据：谁管钱、谁做主、老人帮到什么程度。','婚后先把账分开：小家的钱、老人的钱、帮衬的钱，三本账。','先把'+(yq>1?'钱':'屋')+'和带娃的分工说死，再谈孝顺；说在前面是亲，说在后面是仇。','结婚就是合公司：出钱、出力、谁说了算，婚前谈透。']);
    return '家里的钱和主意：年上'+f+'、月上'+m+'，你命里财星共'+(yq)+'处。'+sign+tail;
  }
  function marriageGuo22(c){
    var sp=c.P[2].mainGod||'';
    var rel=(c.chart.relations||[]).some(function(r){ return (r.i===2||r.j===2)&&r.type==='冲'; });
    return (rel?'日支被冲：这一生婚姻最怕聚少离多、旧账反复，领证前把人看清。':'日支未被冲：婚姻的坎多半在钱和习惯上，不在大风大浪。')+' 你配偶宫坐'+sp+'，'+(D.tenGods[sp]||{}).shadow+'——这就是你们最常吵的那一句。';
  }
  function childrenGuo22(c){
    var hg=c.P[3].mainGod||c.P[3].ganGod||'';
    var n=(c.godCounts['食神']||0)+(c.godCounts['伤官']||0)+(c.godCounts['正官']||0)+(c.godCounts['七杀']||0);
    return '你时柱'+hg+'当权：'+(D.tenGods[hg]||{}).shadow+'。孩子不是你的复制品，'+hg+'的另一面会在他身上长出来，越压越反。命里子女星共'+n+'处。';
  }
  function healthGuo22(c){
    var top=c.topEl, low=c.lowEl;
    return '先在'+top+'上减负，再在'+low+'上补；'+AVOID[top]+' 你的短板直接写进体检单：'+((D.elements[low]||{}).tcm||low)+'这一块，别撑。';
  }
  function courseGuo22(c){
    var g=(c.chart.yun&&c.chart.yun.dayuns)||[];
    var ji=g.filter(function(d){return d.level==='吉';}).map(function(d){return d.startAge+'–'+d.endAge+'岁'+d.ganzhi;});
    var shen=g.filter(function(d){return d.level==='慎';}).map(function(d){return d.startAge+'–'+d.endAge+'岁'+d.ganzhi;});
    return (ji.length?('顺运在'+ji.join('、')+'：这些十年不抓紧做事，就是白过。'):'没有明吉的十年，只能在平运里找机会。')+(shen.length?(' '+shen.join('、')+'是逆运：扩张、担保、重仓，三件都别干。'):'');
  }
  function annualGuo22(c,m){
    var old=c.topGods;
    var line=one(c,['把今年的合同、借钱、跳槽这三件事压住一件，明年就轻松。','今年的字一签就是三年的事：留把柄别签，留证据才签。','今年能扛过，明年才有本钱；扛不过，就守到明年。']);
    return line;
  }
  function actionGuo22(c){
    return one(c,[
      '该动的窗口就动手：改简历、约人、递材料，别只等。',
      '行动落在今年：先做成一件事，再谈第二年。',
      '该见的人见，该报的考报；错过窗口等一年。'
    ]);
  }

  function fixHtml(html,c,sec){
    var m=String(html||'');
    /* character C21 consequence (inside v21-cut) */
    if(sec==='character'){
      m=m.replace(/<span class="v21-txt">不改这个死穴[^<]*<\/span>/, '<span class="v21-txt">'+esc(characterGuo22(c))+'</span>');
    }
    if(sec==='basics'){
      /* 冲合刑害：去掉两段 60/60 的教条话，并改成盘里的具体关系 */
      m=rep(m,'冲=动，合=牵绊，害=内耗，刑=较劲。','');
      m=rep(m,'这些关系把吉凶放大，遇冲年要动，遇合年要看被什么绊住。','');
      m=rep(m,'用神就是能把命局扶正的那一行，忌神是让命局更偏的那一行。','');
      m=rep(m,'水有力，寒暖有调，调候能用得上。','水足，寒暖调得开。');
      m=rep(m,'水偏少，调候不足，要等运行水地方补。','水少，寒暖失衡，要到水年才补得回。');
      m=rep(m,'补'+c.lowEl+'就能把链条接顺。','补'+c.lowEl+'才接得顺。');
      m=rep(m,'子女、晚辈和晚年的收尾，先看这个时辰。','时柱'+c.P[3].gz+'，'+c.P[3].mainGod+'在上面：子女缘、子女脾气和晚年怎么过，都从这一柱取。');
    }
    if(sec==='home'){
      m=rep(m,'父母能帮，但帮不到底；越亲，越要把钱和边界讲清楚。','');
      m=rep(m,'父母能帮，但帮不到底。','');
      m=rep(m,'焦点：父母插手、钱怎么花、孩子怎么带。做法：夫妻先定口径，再跟两边父母说；钱和住处早讲清。','');
      m=rep(m,'父母插手、钱怎么花、孩子怎么带。','');
      m=rep(m,'钱、房子、带娃三件事不提前说清，早晚翻脸；父母的钱和主意，三十岁以后少用，关系反而稳。',homeGuo22(c));
      m=rep(m,'钱、房子、带娃三件事不提前说清，早晚翻脸。','');
      /* verdicts: avoid duplicate stock sentence */
      m=m.replace('父母能帮，但帮不到底；越亲，越要把钱和边界讲清楚。','');
    }
    if(sec==='marriage'){
      m=rep(m,'领证前看清人，领证后收起嘴；逢冲、逢合的年份，吵一次就可能把家吵散。',marriageGuo22(c));
      m=rep(m,'先谈钱、住处、孩子。','');
      m=rep(m,'真到分手，先谈钱、住处、孩子。','');
      m=rep(m,'婚灾概率：中高','关系波动：偏高');
      m=rep(m,'婚灾概率：中低','关系波动：偏低');
      m=rep(m,'离婚可能性：中等偏高','分开风险：偏高');
      m=rep(m,'离婚可能性：中低','分开风险：偏低');
      m=rep(m,'不等于必离','');
    }
    if(sec==='children'){
      m=rep(m,'孩子不是来报恩的，是来讨你时间的。','');
      m=m.replace(/<span class="v21-txt">孩子不是来报恩的[^<]*<\/span>/, '<span class="v21-txt">'+esc(childrenGuo22(c))+'</span>');
      m=rep(m,'孩子到青春期必顶你一次；你越压，他越拧。小时候多说一句，长大后少吵十句。','');
      m=rep(m,'孩子到青春期必顶你一次；你越压，他越拧。','');
      m=rep(m,'小时候多说一句，长大后少吵十句。','');
    }
    if(sec==='health'){
      m=rep(m,'别熬夜、别酒、别辣。','');
      m=rep(m,'别熬夜、别酒、别辣','');
      m=rep(m,'命局正冲偏多时先稳作息。','');
      m=rep(m,'命理推断只作体检重点提示，不舒服就就医，体检报告听医生的。','命理只作提醒：'+c.lowEl+'这条线先查；有症状先就医，报告以医生为准。');
      m=rep(m,'这是命理推断，不是医学结论。','');
      m=rep(m,'这是倾向，不是诊断；','');
    }
    if(sec==='course'){
      m=m.replace(/<span class="v21-txt">该进时缩手[^<]*<\/span>/, '<span class="v21-txt">'+esc(courseGuo22(c))+'</span>');
      m=rep(m,'吉年敢走，平年守住，慎年先别折腾。','');
      m=rep(m,'该进时别缩，该守时别冲。','');
      m=rep(m,'财星不排第一：靠专业、平台、稳工资，不押横财。','');
      m=rep(m,'靠专业、平台、稳工资，不押横财。','');
    }
    if(sec==='work'){
      m=rep(m,'要合伙，账先写死。','');
      m=rep(m,'守法、留痕、别签空白。','');
      m=rep(m,'守法、留痕、别签空白','');
      m=rep(m,'防同辈、合伙人、熟人借钱借名','');
      m=rep(m,'留合同、留记录。','');
      m=rep(m,'多找长辈、老师、平台、资质','');
      m=rep(m,'多找同行、作品、老师','');
    }
    if(sec==='annual'){
      m=rep(m,'今年的选择，决定明年是收账还是还债。','');
      var stageRe=/（(\d+)岁）(幼年这一段[^<]*|童年这一段[^<]*|少年这一段[^<]*|青年这一段[^<]*|要定工作和落脚点了[^<]*|压力最集中[^<]*|比较心明显[^<]*|身体和家里的诉求上来[^<]*|从台前退下来[^<]*|更看重健康、子孙[^<]*|求清静[^<]*)/g;
      m=m.replace(stageRe,function(all,age,txt){
        var yy=c.chart.birthYear+Number(age)-1, mm=ym(c,yy), tg=D.tenGods[mm.god]||{};
        return '（'+age+'岁）'+txt.replace(/。$/,'')+'——'+mm.gz+'年'+mm.god+'当值：'+(tg.short||'')+'。';
      });
    }
    if(sec==='action'){
      m=m.replace(/<span class="v21-txt">好月是用来办事的[^<]*<\/span>/, '<span class="v21-txt">'+esc(actionGuo22(c))+'</span>');
      m=rep(m,'好月不抓，过村没店；慎月别碰大钱、大合同、大手术。','');
      m=rep(m,'好月是用来办事的，不是用来观望的；慎月是用来守成的，不是用来翻本的。','');
      m=rep(m,'该动时拖，错过一轮；该守时冲，赔上一笔。','');
      m=rep(m,'冲年主动动（搬家、换岗、出差）；不利年不扩张，不担保，合同留痕；有利年敢出手。','');
      m=rep(m,'颜色／方位／行业：','');
    }
    return m;
  }

  function healthVerdict22(c){
    var top=c.sorted[0], low=c.sorted[c.sorted.length-1];
    var tcm=(D.elements[top]||{}).tcm||top, lowTcm=(D.elements[low]||{}).tcm||low;
    return c.dg+c.de+'命：'+top+'旺（'+fp(c.pct[top])+'）'+tcm.split('、').slice(0,2).join('、')+'先绷，'+low+'弱（'+fp(c.pct[low])+'）'+lowTcm.split('、').slice(0,2).join('、')+'最经不起熬。'+AVOID[top];
  }

  /* ============ 挂载 ============ */
  var prevBuild=BD.buildDetail;
  BD.buildDetail=function(chart){
    var res=prevBuild.apply(this,arguments);
    if(!res||!res.sections) return res;
    var c=BD._ctx(chart);
    res.sections.forEach(function(s){
      if(s.id==='work'){
        s.html=cutHead(s.html)+work22(c);
        s.verdict=workVerdict22(c);
      }else if(s.id==='home'){
        s.html=fixHtml(s.html,c,'home');
        if(s.verdict && s.verdict.indexOf('父母能帮，但帮不到底')>=0) s.verdict=s.verdict.replace('父母能帮，但帮不到底；越亲，越要把钱和边界讲清楚。','').replace('父母能帮，但帮不到底；越亲，越把钱和边界讲清楚。','');
      }else{
        s.html=fixHtml(s.html,c,s.id);
      }
      if(s.id==='health') s.verdict=healthVerdict22(c);
      if(s.id==='children'&&s.verdict) s.verdict=s.verdict.replace('孩子不是来报恩的，是来讨你时间的。','').trim();
      if(s.id==='course'&&s.verdict) s.verdict=s.verdict.replace('该进时别缩，该守时别冲。','').trim();
      if(s.id==='action'&&s.verdict) s.verdict=s.verdict.replace('好月不抓，过村没店；慎月别碰大钱、大合同、大手术。','').trim();
      s.html=(s.html||'').replace(/。。+/g,'。');
    });
    res.v22=true;
    return res;
  };

  var prevReading=BR.buildReading;
  BR.buildReading=function(chart){
    var r=prevReading.apply(this,arguments);
    try{
      var c=BD._ctx(chart);
      r.lead=lead22(c);
      (r.sections||[]).forEach(function(s){
        if(s.id==='overall'){ s.html=cutHead(s.html)+overallP(c); }
      });
    }catch(e){ if(global.console) global.console.error(e); }
    return r;
  };

  global.BaziDetailV22={version:'22',built:true};
})(typeof window!=='undefined'?window:globalThis);
