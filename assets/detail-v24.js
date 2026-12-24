/* 玄机子平 · 命书 v24
 * 理法审计修订层：
 *  - 财星、比劫、印星、官杀的吉凶，一律先看喜忌，不再“见印就学历好、见比劫就分钱”；
 *  - 财为忌时不把财年叫进账年，官杀为忌时不把官杀年叫升职年；
 *  - 中和盘（原局喜忌不显）不再输出“靠，忌”“用神无是药”这类空字段残句；
 *  - 删除寿元岁数类断语（无可靠统计），保留可验证的体检提示；
 *  - 财路细断重写为条件句，文风沿用 v22。
 */
(function(global){
  'use strict';
  var C=global.BaziCore, D=global.BAZI_DATA, BD=global.BaziDetail, H=BD&&BD._helpers, BR=global.BaziReading;
  if(!C||!D||!BD||!H||!BR){ return; }
  var esc=H.esc, fp=H.fmtPct;
  var ELEMS=['木','火','土','金','水'];
  var ROLE_USE={'比劫':'同辈、硬本事、体力','食伤':'嘴、手艺、点子、熬夜','财':'钱、客户、买卖','官杀':'压力、上司、官司、病痛','印':'平台、证书、长辈、房子'};

  function hsh(s){ var h=0; s=String(s); for(var i=0;i<s.length;i++) h=(h*33+s.charCodeAt(i))>>>0; return h; }
  function keyOf(c){ return (c.P||[]).map(function(p){return p.gz;}).join('')+c.dg+c.de+(c.chart.isMale?'男':'女'); }
  function pick(c,arr){ return arr[hsh(keyOf(c)+arr[0])%arr.length]; }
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
    var out=[]; (c.topGods||[]).forEach(function(g){ var s=(D.tenGods[g]||{}).domain||''; s.split('、').forEach(function(x){ if(x&&out.indexOf(x)<0) out.push(x); }); });
    return out.slice(0,n||4).join('、')||'靠本事吃饭的行当';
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
  function curDayun(c){
    var y=new Date().getFullYear(), ds=(c.chart.yun&&c.chart.yun.dayuns)||[], cur=null, idx=-1;
    ds.forEach(function(d,i){ if(d.startYear<=y&&y<=d.endYear){ cur=d; idx=i; } });
    return {cur:cur,idx:idx,ds:ds,now:y};
  }
  function it(label,val){ return '<li><b>'+esc(label)+'：</b>'+esc(val)+'</li>'; }

  function work24(c){
    var g=c.godCounts||{};
    var zheng=g['正财']||0, pian=g['偏财']||0;
    var shi=(g['食神']||0)+(g['伤官']||0), bi=(g['比肩']||0)+(g['劫财']||0);
    var guan=(g['正官']||0)+(g['七杀']||0), yin=(g['正印']||0)+(g['偏印']||0);
    var caiE=roleEl(c,'财'), shiE=roleEl(c,'食伤'), guanE=roleEl(c,'官杀'), yinE=roleEl(c,'印');
    var hasFav=(c.fav||[]).length>0;
    var caiFav=c.fav.indexOf(caiE)>=0, caiUnf=c.unfav.indexOf(caiE)>=0;
    var shiFav=c.fav.indexOf(shiE)>=0, shiUnf=c.unfav.indexOf(shiE)>=0;
    var guanFav=c.fav.indexOf(guanE)>=0, guanUnf=c.unfav.indexOf(guanE)>=0;
    var yinFav=c.fav.indexOf(yinE)>=0, yinUnf=c.unfav.indexOf(yinE)>=0;
    var biFav=c.fav.indexOf(c.de)>=0, biUnf=c.unfav.indexOf(c.de)>=0;
    var now=new Date().getFullYear(), y0=now+1, y20=now+20;
    var items=[];

    /* 1. 财局底盘：所有“分财/帮身”的判断先看该十神是喜还是忌 */
    var base='财星：正财×'+zheng+'、偏财×'+pian+'；食伤（生财）×'+shi+'；比劫×'+bi+'；官杀×'+guan+'；印×'+yin+'。';
    if(!hasFav) base+='原局五行较匀、喜忌不显：财、官、印要看配合，不能单凭一颗财星定贫富。';
    else if(zheng===0&&pian===0) base+='命里财星不现：钱是拿时间、手艺、资质换来的，不是靠钱生钱；听到“稳赚不赔”，直接走。';
    else if(caiFav&&shi>0) base+='食伤生财、财又是喜用：越做越值钱，挣得下也留得住。';
    else if(caiFav) base+='财是你担得起的：靠正业、项目款和长期积累，钱能存住。';
    else if(shi>0&&caiUnf) base+='食伤能生财，但财是你的忌神：能挣，也漏得快；钱一多，是非、身体、人情账跟着来。';
    else if(caiUnf) base+='财是你的忌神：看见高息、快钱、“稳赚”就躲；守财比挣快钱重要。';
    if(bi>=2){
      if(biFav) base+='比劫×'+bi+'是你的帮力：同辈、团队、同行能拉来活，分账先写清。';
      else if(biUnf) base+='比劫×'+bi+'处来分你的钱：合伙、担保、借名，三样不能碰。';
      else base+='比劫×'+bi+'：人多好办事，账也要清，先谈分账再谈交情。';
    }
    items.push(it('财局底盘',base));

    /* 2. 钱从哪来 / 哪条不能走 */
    var from='';
    if(hasFav){
      if(shi>0) from+='靠'+roleWords(c)+'换钱，卖的是手艺、作品、嘴和专业；';
      if(guan>0&&guanFav) from+='职位、名分和平台给的是底薪和资源；';
      if(yin>0&&yinFav) from+='证书、资格、长辈和单位给的是长期饭票；';
      if(bi>0) from+=(biFav?'同辈、团队、同行会递活来，也会分账；':'同辈、团队、同行递活来，也容易被分走一笔；');
    }else{
      from+=pick(c,['靠自己的本事一步一步挣；','靠手头和口碑挣钱，别把运气当本钱；','靠时间和一门扎实的手艺换钱；','靠招牌手艺和回头客吃饭；']);
    }
    var from2=hasFav?(c.fav[0]+'是你的用神，离它近的行业和岗位就是来钱口：'+industryWords(c,3)+'。'):'原局喜忌不显，钱先看已经做得顺的那一门。';
    items.push(it('钱从哪来',from+from2));

    var no=[];
    if(bi>=1&&biUnf) no.push('熟人借钱、当担保人、借名头开公司');
    if(caiUnf||(bi>=2&&biUnf)) no.push('重仓囤货、借高息、把全部身家压一个项目');
    if(guan>0&&guanUnf) no.push('跟上级硬碰、争功出头、涉官司');
    if(shi>0&&shiUnf) no.push('靠嘴硬、顶客户、熬夜赶活');
    if(yin>0&&yinUnf) no.push('窝在舒适区死读书、等别人安排');
    if(!no.length) no.push('投机、加杠杆、听熟人“内部消息”');
    items.push(it('不能碰的钱路',no.slice(0,4).join('；')+'。'));

    /* 3. 行业与岗位 */
    var lines=[];
    (c.fav||[]).forEach(function(e){
      var el=D.elements[e]||{};
      lines.push(e+'：'+el.industry+'；方位'+el.dir+'；颜色'+el.colorName);
    });
    items.push(it('行业与赛道',lines.join('。')+(lines.length?'。':'原局喜忌不显，按已有经验选方向。')));
    items.push(it('具体岗位',domains(c,5)+'。'+(hasFav?('最忌讳的岗位：离'+((c.unfav||[])[0]||'忌神')+'最近的活，别久做。'):'岗位按你手里的本事和行情选，别硬贴五行标签。')));

    /* 4. 打工还是单干 */
    var mode;
    if(caiFav&&shi>=1&&bi<=2) mode='先打工学链路，再自己干：从一个人的生意开始（咨询、接单、工作室），别一上来租店、囤货、招人。';
    else if(caiFav&&shi>=2) mode='靠本事挂在平台上：在单位或大公司拿工资，再用业余时间接私活；独立开店要等稳定客源再说。';
    else if(caiFav) mode='有担财的底子，但生财的食伤不旺：钱走工资、项目款、长期资产；别追风口。';
    else if(yinFav||(yin>=2&&yinFav)) mode='死守专业岗位：证书、资历、平台是你最稳的来路；别借钱创业。';
    else if(guanFav) mode='吃规矩饭：大平台、体制、管理岗；先熬资历，别私下拉帮结派。';
    else if(biFav&&bi>=2) mode='靠团队和同辈一起做：先定分账和退出，再谈交情。';
    else mode='稳工资＋一门能收费的手艺；别指望投机翻本。';
    if(bi>=2&&biUnf) mode+=' 比劫×'+bi+'为忌：合伙必被分账，账目先黑纸白字。';
    items.push(it('打工还是单干',mode));

    /* 5. 学历与学习：印为忌时不硬说“有印就学历好” */
    var stu='';
    if(yinFav) stu+='有印星（×'+yin+'）为喜用：学历、资格证、职称这条路走得通，先把该考的本子拿到手。';
    else if(yin>0&&!hasFav) stu+='印星×'+yin+'：证书、学历是敲门砖，能不能走远看整体配合和实做。';
    else if(yin>0) stu+='印星×'+yin+'为忌：文凭、证书能当敲门砖，别拿它当避风港；硬本事要在岗上练。';
    else stu+='印星不见：学历靠硬考，别指望老师或贵人兜底。';
    if(shiFav) stu+=' 食伤×'+shi+'是你的本钱：动手、表达、作品能变现。';
    else if(shi>0) stu+=' 食伤×'+shi+'为耗：点子多、话多，先练到能变现再押时间。';
    else stu+=' 食伤不旺：优势在照章办事，别选纯靠灵感的路。';
    var exam=years(c,y0,y20,function(m){ return m.level!=='慎'&&(m.god==='正印'||m.god==='偏印'||m.god==='正官'); },4);
    stu+=' 考证、进修的窗口：'+(exam.length?ylist(exam):'这二十年没有特别集中的，按部就班考。')+'。';
    items.push(it('学历与学习',stu));

    /* 6. 进账年、破财年、升职跳槽：年干十神要与喜忌一致 */
    var caiYears=years(c,y0,y20,function(m){ return m.level!=='慎'&&(m.god==='正财'||m.god==='偏财'); },5);
    var shiYears=years(c,y0,y20,function(m){ return m.level!=='慎'&&(m.god==='食神'||m.god==='伤官'); },4);
    var richTxt='';
    if(caiFav){
      richTxt=(caiYears.length?('财星年为喜：'+ylist(caiYears)+'。'+pick(c,['这些年份涨薪、奖金、项目款最有着落。','这几年是正财进账的窗口：涨薪、回款、项目款优先落在这。','逢财星喜年，正业收入往上走，奖金回款也齐。'])):'财星年不集中，靠每年工资和长期积累。');
      if(shiFav&&shiYears.length) richTxt+=' 食伤喜年：'+ylist(shiYears)+'。';
    }else if(caiUnf){
      richTxt='财星为忌：财年不当作进账年，反要防支出扩大；稳定收入才是主线。'+(shiFav&&shiYears.length?(' 食伤喜年：'+ylist(shiYears)+'，靠手艺/表达得财。'):'');
    }else{
      richTxt='原局喜忌不显：财星年只作机会参考'+(caiYears.length?('（'+ylist(caiYears)+'）'):'')+'，能不能进账看当年整体配合。';
    }
    items.push(it('进账年',richTxt));

    var risk=years(c,y0,y20,function(m){
      if(m.level==='慎') return true;
      if(m.god==='劫财'&&biUnf) return true;
      if(caiUnf&&(m.god==='正财'||m.god==='偏财')) return true;
      if(shiUnf&&(m.god==='食神'||m.god==='伤官')) return true;
      if(yinUnf&&(m.god==='正印'||m.god==='偏印')) return true;
      return false;
    },5);
    items.push(it('破财年',(risk.length?'这些年份别投、别借、别担保、别扩店：'+ylist(risk)+'。':'这二十年没有集中的破财年；守住现金流即可。')));

    var prom=guanFav?years(c,y0,y20,function(m){ return m.level!=='慎'&&(m.god==='正官'||m.god==='七杀'); },4):[];
    var guanYears=(guan>0)?years(c,y0,y20,function(m){ return m.level!=='慎'&&(m.god==='正官'||m.god==='七杀'); },4):[];
    var move=years(c,y0,y20,function(m){ return m.level!=='慎'&&((shiFav&&(m.god==='食神'||m.god==='伤官'))||m.rel.indexOf('日冲')>=0||m.rel.indexOf('月冲')>=0); },4);
    var ptext;
    if(prom.length) ptext='升职、被看见的年份：'+ylist(prom)+'。';
    else if(guanYears.length&&guanUnf) ptext='官星为忌：'+ylist(guanYears)+'主要是责任和考核加码，先稳住岗位，别把压力年当升职年。';
    else ptext='升职不靠流年，靠平台和资历。';
    items.push(it('升职 / 跳槽',ptext+(move.length?' 换岗、转行、跳槽的窗口：'+ylist(move)+'；没找好下家别裸辞。':' 这二十年别乱跳，守住一个能积累的位置。')));

    /* 7. 投资与合伙 */
    var inv;
    if(caiFav&&shi>0) inv='可以碰：只做看得懂、能算出回报的；仓位分开，不借高息。';
    else if(caiFav) inv='可以买长期资产、存定期；只碰看得懂的。';
    else if(caiUnf) inv='不碰：股票、理财、虚拟币、加盟，一律不重仓；亏了当学费的地方别借第二次。';
    else inv='原局喜忌不显：先存后投，只做看得懂的长期资产，不碰高息、虚拟币和加盟。';
    inv+=' '+pick(c,['合伙底线：出资、分账、退出、谁担责，写成纸；不替人签担保。','要合伙先小人后君子：股份、退股、谁背债，一条条写进纸；口头承诺不算。','再好的朋友也别担保；真要合作，账目每月对一次，转账备注写用途。','合同三件套：钱怎么分、事谁拍板、怎么退出；缺一条就别签。']);
    if(bi>=2&&biUnf) inv+=' 比劫×'+bi+'为忌：熟人一开口就借，等于自己送钱。';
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
    keep+=' '+pick(c,['每月钱到手先划走一成，放够三个月开销再谈投资。','大额支出隔夜再签，合同、借条、聊天记录都留底。','工资卡与生意账分开，家里人的钱与自己的钱分开。','别用信用卡和网贷填缺口，缺钱先砍开支，别借新还旧。']);
    items.push(it('守钱的办法',keep));

    return '<div class="v22-work-extra"><div class="v22-subhead"><span class="v22-seal">实</span><b>财运·事业 实事细断</b><em>盘上落点 · 往前看二十年</em></div><ul class="plain-list detail-facts">'+items.join('')+'</ul></div>';
  }

  function workVerdict24(c){
    var g=c.godCounts||{}, zheng=g['正财']||0, pian=g['偏财']||0;
    var shi=(g['食神']||0)+(g['伤官']||0), bi=(g['比肩']||0)+(g['劫财']||0);
    var caiE=roleEl(c,'财'), caiFav=c.fav.indexOf(caiE)>=0, caiUnf=c.unfav.indexOf(caiE)>=0;
    var hasFav=(c.fav||[]).length>0;
    var yy0=new Date().getFullYear()+1, yy1=new Date().getFullYear()+10;
    var rich=caiFav?years(c,yy0,yy1,function(m){ return m.level!=='慎'&&(m.god==='正财'||m.god==='偏财'); },1):[];
    var risk=years(c,yy0,yy1,function(m){
      if(m.level==='慎') return true;
      if(m.god==='劫财'&&c.unfav.indexOf(c.de)>=0) return true;
      if(caiUnf&&(m.god==='正财'||m.god==='偏财')) return true;
      return false;
    },1);
    var money;
    if(!hasFav) money='原局喜忌不显，靠'+roleWords(c)+'换钱，量入为出';
    else if(zheng===0&&pian===0) money='财星不见，靠'+roleWords(c)+'换钱';
    else if(caiFav&&shi>0) money='食伤生财，靠'+roleWords(c)+'越做越厚';
    else if(caiFav) money='财为喜用，钱能挣也能存';
    else if(caiUnf) money='财是忌神，能挣也漏得快';
    else money='财星不忌，凭本事挣、量力存';
    return '钱路：'+money+'；正财×'+zheng+'、偏财×'+pian+'、食伤×'+shi+'、比劫×'+bi+'。'+(rich.length?('下一个进账年在'+rich[0].y+' '+rich[0].gz+'。'):'')+(risk.length?(' '+risk[0].y+' 年先守钱。'):'');
  }

  function dropLi(h,kw){
    var i=h.indexOf(kw);
    while(i>=0){
      var a=h.lastIndexOf('<li',i), b=h.indexOf('</li>',i);
      if(a<0||b<0) break;
      h=h.slice(0,a)+h.slice(b+5);
      i=h.indexOf(kw);
    }
    return h;
  }
  function rep(h,from,to){ return (h&&h.indexOf(from)>=0)?h.split(from).join(to):h; }

  function balancedFix(html,c){
    if((c.fav||[]).length>0) return html;
    var h=html||'';
    h=rep(h,'用神无是药，忌神无是病。','原局喜忌不显：最旺处收着用，最弱处补着养。');
    h=rep(h,'用神 无；忌神 无','原局喜忌不显，看运补缺');
    h=rep(h,'用神无，忌神无。','原局喜忌不显，看运补缺。');
    h=rep(h,'用无，忌无','原局喜忌不显');
    h=rep(h,'用神无。','原局喜忌不显。');
    h=rep(h,'忌神无。','原局喜忌不显。');
    h=rep(h,'该借的力：。该防的坑：。','原局喜忌不显：没有固定的用神、忌神，顺大运流年的势去调。');
    h=rep(h,'五行喜，行业往。','原局喜忌不显：行业先按已有经验选。');
    h=rep(h,'用神无、忌神无；大运走无是顺水，走无是逆水。','原局喜忌不显：大运不带偏性，吉凶看流年。');
    h=rep(h,'用神、忌神；好月顺着用神走，坏月反着用神走。','原局喜忌不显：好月坏月按流月生克看。');
    h=rep(h,'（用神合计 0%）','（喜忌不显）');
    h=rep(h,'有利五行合计 0%','有利五行不显');
    h=rep(h,'偏浊：喜忌混杂，靠运来清。','平局：喜忌不显，靠运来引动。');
    return h;
  }

  var prevDetail=BD.buildDetail;
  BD.buildDetail=function(chart){
    var res=prevDetail.apply(this,arguments);
    try{
      if(res&&res.sections){
        var c=BD._ctx(chart);
        res.sections.forEach(function(s){
          if(s.id==='work'){
            var head=(s.html||'');
            var i=head.indexOf('<div class="v22-work-extra">');
            if(i<0) i=head.indexOf('<li><b>财局底盘');
            s.html=(i>=0?head.slice(0,i):head)+work24(c);
            s.verdict=workVerdict24(c);
          }
          if(s.id==='health'||s.id==='basics'){
            s.html=dropLi(s.html||'','寿元取象');
            s.html=dropLi(s.html||'','寿命取象');
            s.html=dropLi(s.html||'','寿命大致范围');
          }
          s.html=balancedFix(s.html,c);
          s.verdict=balancedFix(s.verdict||'',c);
          s.html=(s.html||'').replace(/。。+/g,'。');
        });
        res.v24=true;
      }
    }catch(e){ if(global.console) global.console.error(e); }
    return res;
  };

  var prevReading=BR.buildReading;
  BR.buildReading=function(chart){
    var r=prevReading.apply(this,arguments);
    try{
      var c=BD._ctx(chart);
      if((c.fav||[]).length===0 && r){
        r.lead=rep(r.lead,'；帮你，拖你；','；原局喜忌不显，看运补缺；');
        r.lead=rep(r.lead,'；靠，忌；','；原局喜忌不显，看运补缺；');
        r.lead=rep(r.lead,'；得则顺、见则耗；','；原局喜忌不显，看运补缺；');
        r.lead=rep(r.lead,'：喜，忌；','：原局喜忌不显，看运补缺；');
        (r.sections||[]).forEach(function(s){
          s.html=balancedFix(s.html||'',c);
          s.verdict=balancedFix(s.verdict||'',c);
          if(s.id==='overall'){
            s.verdict=rep(s.verdict||'','用无，忌无','原局喜忌不显');
            s.verdict=rep(s.verdict||'','用神 无','原局喜忌不显');
            s.html=(s.html||'').replace(/<p>[^<]*<\/p>\s*$/,'<p>原局五行较匀，喜忌不显：这种盘不讲死喜忌，重点看大运流年把哪一行引旺；顺其势用，别硬补一边。</p>');
          }
        });
      }
    }catch(e){ if(global.console) global.console.error(e); }
    return r;
  };

  global.BaziDetailV24={version:'24',built:true};
})(typeof window!=='undefined'?window:globalThis);
