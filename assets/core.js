(function(global){
  'use strict';
  var DATA = global.BAZI_DATA;
  var STEMS = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  var BRANCHES = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  var ELEMS = ['木','火','土','金','水'];
  var STEM_EL = {'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水'};
  var BRANCH_EL = {'子':'水','丑':'土','寅':'木','卯':'木','辰':'土','巳':'火','午':'火','未':'土','申':'金','酉':'金','戌':'土','亥':'水'};
  var ANIMAL = {'子':'鼠','丑':'牛','寅':'虎','卯':'兔','辰':'龙','巳':'蛇','午':'马','未':'羊','申':'猴','酉':'鸡','戌':'狗','亥':'猪'};
  var HIDDEN = {
    '子':['癸'], '丑':['己','癸','辛'], '寅':['甲','丙','戊'], '卯':['乙'],
    '辰':['戊','乙','癸'], '巳':['丙','庚','戊'], '午':['丁','己'], '未':['己','丁','乙'],
    '申':['庚','壬','戊'], '酉':['辛'], '戌':['戊','辛','丁'], '亥':['壬','甲']
  };
  var GEN_EL = {'木':'火','火':'土','土':'金','金':'水','水':'木'};
  var CTRL_EL = {'木':'土','土':'水','水':'火','火':'金','金':'木'};
  var CS_NAMES = ['长生','沐浴','冠带','临官','帝旺','衰','病','死','墓','绝','胎','养'];
  var CS_START = {'甲':11,'乙':6,'丙':2,'丁':9,'戊':2,'己':9,'庚':5,'辛':0,'壬':8,'癸':3};
  var JIAZI = [];
  for (var i=0;i<60;i++) JIAZI.push(STEMS[i%10]+BRANCHES[i%12]);
  var XUN_KONG = ['戌亥','申酉','午未','辰巳','寅卯','子丑'];

  function idxOf(arr, x){ return arr.indexOf(x); }
  function pad2(n){ n = Number(n); return (n<10?'0':'')+n; }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function isYangGan(g){ return STEMS.indexOf(g)%2===0; }
  function isYangZhi(z){ return BRANCHES.indexOf(z)%2===0; }
  function tenGod(dayGan, otherGan){
    var de=STEM_EL[dayGan], oe=STEM_EL[otherGan];
    var same=isYangGan(dayGan)===isYangGan(otherGan);
    if(de===oe) return same?'比肩':'劫财';
    if(GEN_EL[de]===oe) return same?'食神':'伤官';
    if(CTRL_EL[de]===oe) return same?'偏财':'正财';
    if(CTRL_EL[oe]===de) return same?'七杀':'正官';
    return same?'偏印':'正印';
  }
  function pairIndex(gz){ return JIAZI.indexOf(gz); }
  function xunKongOf(gz){
    var i=pairIndex(gz); if(i<0) return '';
    return XUN_KONG[Math.floor(i/10)];
  }
  function changSheng(gan,zhi){
    var s=CS_START[gan], z=BRANCHES.indexOf(zhi);
    var raw = isYangGan(gan) ? (z-s) : (s-z);
    var i=((raw%12)+12)%12;
    return CS_NAMES[i];
  }
  function naYin(gz){
    try { return global.LunarUtil.NAYIN[gz] || ''; } catch(e){ return ''; }
  }
  function stemGod(dayGan,g){ return g===dayGan ? '日主' : tenGod(dayGan,g); }
  function jiaziMod(i){ return ((i%60)+60)%60; }
  function genOf(dayEl){ return ELEMS[(ELEMS.indexOf(dayEl)+4)%5]; }

  var TIANYI = {'甲':['丑','未'],'戊':['丑','未'],'庚':['丑','未'],'乙':['子','申'],'己':['子','申'],'丙':['亥','酉'],'丁':['亥','酉'],'壬':['卯','巳'],'癸':['卯','巳'],'辛':['午','寅']};
  var WENCHANG = {'甲':'巳','乙':'午','丙':'申','丁':'酉','戊':'申','己':'酉','庚':'亥','辛':'子','壬':'寅','癸':'卯'};
  var LUSHEN = {'甲':'寅','乙':'卯','丙':'巳','丁':'午','戊':'巳','己':'午','庚':'申','辛':'酉','壬':'亥','癸':'子'};
  var YANGREN = {'甲':'卯','丙':'午','戊':'午','庚':'酉','壬':'子'};
  var JINYU = {'甲':'辰','乙':'巳','丙':'未','丁':'申','戊':'未','己':'申','庚':'戌','辛':'亥','壬':'丑','癸':'寅'};
  var TIANDE = {'寅':'丁','卯':'申','辰':'壬','巳':'辛','午':'亥','未':'甲','申':'癸','酉':'寅','戌':'丙','亥':'乙','子':'巳','丑':'庚'};
  var YUEDE = {'寅':'丙','午':'丙','戌':'丙','申':'壬','子':'壬','辰':'壬','亥':'甲','卯':'甲','未':'甲','巳':'庚','酉':'庚','丑':'庚'};
  var HONGLUAN = {'子':'卯','丑':'寅','寅':'丑','卯':'子','辰':'亥','巳':'戌','午':'酉','未':'申','申':'未','酉':'午','戌':'巳','亥':'辰'};
  var GUSHEN = {'寅':'巳','卯':'巳','辰':'巳','巳':'申','午':'申','未':'申','申':'亥','酉':'亥','戌':'亥','亥':'寅','子':'寅','丑':'寅'};
  var GUASU = {'寅':'丑','卯':'丑','辰':'丑','巳':'辰','午':'辰','未':'辰','申':'未','酉':'未','戌':'未','亥':'戌','子':'戌','丑':'戌'};
  var KUIGANG = ['庚辰','庚戌','壬辰','戊戌'];
  var SANHE_GROUPS = [ ['申','子','辰','水'], ['寅','午','戌','火'], ['巳','酉','丑','金'], ['亥','卯','未','木'] ];
  var SANHUI_GROUPS = [ ['寅','卯','辰','木'], ['巳','午','未','火'], ['申','酉','戌','金'], ['亥','子','丑','水'] ];
  var HE_PAIRS = [['子','丑'],['寅','亥'],['卯','戌'],['辰','酉'],['巳','申'],['午','未']];
  var CHONG_PAIRS = [['子','午'],['丑','未'],['寅','申'],['卯','酉'],['辰','戌'],['巳','亥']];
  var HAI_PAIRS = [['子','未'],['丑','午'],['寅','巳'],['卯','辰'],['申','亥'],['酉','戌']];
  var PO_PAIRS = [['子','酉'],['卯','午'],['辰','丑'],['未','戌'],['寅','亥'],['巳','申']];
  var XING_PAIRS = [['寅','巳'],['巳','申'],['寅','申'],['丑','戌'],['戌','未'],['丑','未'],['子','卯']];
  var ZIXING = ['辰','午','酉','亥'];
  function hasPair(list,a,b){ for(var i=0;i<list.length;i++){ var p=list[i]; if((p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a)) return true; } return false; }
  function groupFor(list,z){ for(var i=0;i<list.length;i++){ if(list[i].indexOf(z)>=0) return list[i]; } return null; }

  function computeShenSha(pillars){
    var res=[[],[],[],[]];
    function add(i,name){ if(res[i].indexOf(name)<0) res[i].push(name); }
    var dayGan=pillars[2].gan, yearZhi=pillars[0].zhi, dayZhi=pillars[2].zhi, monthZhi=pillars[1].zhi;
    function targets(list,z){ if(!z) return null; for(var i=0;i<list.length;i++){ if(list[i].indexOf(z)>=0) return list[i]; } return null; }
    for(var i=0;i<4;i++){
      var p=pillars[i], z=p.zhi;
      if(TIANYI[dayGan].indexOf(z)>=0) add(i,'天乙贵人');
      if(WENCHANG[dayGan]===z) add(i,'文昌');
      if(LUSHEN[dayGan]===z) add(i,'禄神');
      if(YANGREN[dayGan]===z) add(i,'羊刃');
      if(JINYU[dayGan]===z) add(i,'金舆');
      ['year','day'].forEach(function(src){
        var baseZhi = src==='year' ? yearZhi : dayZhi;
        var g=groupFor(SANHE_GROUPS, baseZhi);
        var kind=g?g[3]:'';
        if(g){
          var ma = {'水':'寅','火':'申','金':'亥','木':'巳'}[kind];
          var th = {'水':'酉','火':'卯','金':'午','木':'子'}[kind];
          var hg = {'水':'辰','火':'戌','金':'丑','木':'未'}[kind];
          var jx = {'水':'子','火':'午','金':'酉','木':'卯'}[kind];
          var js = {'水':'巳','火':'亥','金':'寅','木':'申'}[kind];
          var ws = {'水':'亥','火':'巳','金':'申','木':'寅'}[kind];
          var zs = {'水':'午','火':'子','金':'卯','木':'酉'}[kind];
          if(ma===z) add(i,'驿马'); if(th===z) add(i,'桃花'); if(hg===z) add(i,'华盖');
          if(jx===z) add(i,'将星'); if(js===z) add(i,'劫煞'); if(ws===z) add(i,'亡神'); if(zs===z) add(i,'灾煞');
        }
      });
      if(HONGLUAN[yearZhi]===z) add(i,'红鸾');
      var hx=BRANCHES.indexOf(HONGLUAN[yearZhi]); if(BRANCHES[(hx+6)%12]===z) add(i,'天喜');
      if(GUSHEN[yearZhi]===z) add(i,'孤辰');
      if(GUASU[yearZhi]===z) add(i,'寡宿');
      if(TIANDE[monthZhi]===p.gan || TIANDE[monthZhi]===z) add(i,'天德');
      if(YUEDE[monthZhi]===p.gan) add(i,'月德');
      if(i===2 && KUIGANG.indexOf(p.gan+p.zhi)>=0) add(i,'魁罡');
    }
    return res;
  }

  function computeRelations(pillars){
    var rels=[]; var seen={};
    function push(type,i,j,label){ var key=type+'|'+i+'|'+j; if(seen[key]) return; seen[key]=1; rels.push({type:type,i:i,j:j,label:label}); }
    var zs=pillars.map(function(p){return p.zhi;});
    var gs=pillars.map(function(p){return p.gan;});
    // group formations
    SANHE_GROUPS.forEach(function(g){
      var inds=[]; g.slice(0,3).forEach(function(z){ var k=zs.indexOf(z); if(k>=0) inds.push(k); });
      if(inds.length===3 && new Set(inds).size===3){
        rels.push({type:'三合',label:'地支三合'+g[3]+'局（'+g.slice(0,3).join('')+'）'});
      }
    });
    SANHUI_GROUPS.forEach(function(g){
      var inds=[]; g.slice(0,3).forEach(function(z){ var k=zs.indexOf(z); if(k>=0) inds.push(k); });
      if(inds.length===3 && new Set(inds).size===3){
        rels.push({type:'三会',label:'地支三会'+g[3]+'方（'+g.slice(0,3).join('')+'）'});
      }
    });
    for(var i=0;i<4;i++) for(var j=i+1;j<4;j++){
      var a=zs[i], b=zs[j], pre='年月日时'.charAt(i)+'支'+a+'与'+'年月日时'.charAt(j)+'支'+b;
      if(hasPair(HE_PAIRS,a,b)) push('六合',i,j,pre+'六合');
      if(hasPair(CHONG_PAIRS,a,b)) push('冲',i,j,pre+'相冲');
      if(hasPair(HAI_PAIRS,a,b)) push('害',i,j,pre+'相害');
      if(hasPair(PO_PAIRS,a,b)) push('破',i,j,pre+'相破');
      if(hasPair(XING_PAIRS,a,b)) push('刑',i,j,pre+'相刑');
      if(a===b && ZIXING.indexOf(a)>=0) push('自刑',i,j,'年月日时'.charAt(i)+'支'+a+'与'+'年月日时'.charAt(j)+'支'+b+'自刑');
      if(a===b) push('伏吟',i,j,'年月日时'.charAt(i)+'支'+a+'与'+'年月日时'.charAt(j)+'支'+b+'伏吟');
      // 半合 (only when not in a full sanhe group already)
      for(var h=0;h<SANHE_GROUPS.length;h++){
        var g=SANHE_GROUPS[h]; if(a!==b && g.indexOf(a)>=0 && g.indexOf(b)>=0){
          var full=g.slice(0,3).every(function(z){return zs.indexOf(z)>=0;});
          if(!full) push('半合',i,j,pre+'半合'+g[3]+'局');
        }
      }
    }
    // stems: five combinations / clashes
    var WC={'甲':'己','乙':'庚','丙':'辛','丁':'壬','戊':'癸','己':'甲','庚':'乙','辛':'丙','壬':'丁','癸':'戊'};
    var SC={'甲':'庚','乙':'辛','丙':'壬','丁':'癸','庚':'甲','辛':'乙','壬':'丙','癸':'丁'};
    for(var a=0;a<4;a++) for(var b=a+1;b<4;b++){
      var x=gs[a], y=gs[b];
      var p='年月日时'.charAt(a)+'干'+x+'与'+'年月日时'.charAt(b)+'干'+y;
      if(WC[x]===y) push('天干五合',a,b,p+'相合');
      if(SC[x]===y) push('天干相冲',a,b,p+'相冲');
    }
    return rels;
  }

  function computeEnergy(pillars, dayGan, monthZhi){
    var raw={'木':0,'火':0,'土':0,'金':0,'水':0};
    pillars.forEach(function(p){
      raw[STEM_EL[p.gan]] += 10;
      var hs=HIDDEN[p.zhi];
      for(var k=0;k<hs.length;k++) raw[STEM_EL[hs[k]]] += [12,5,2][k] || 2;
    });
    var mEl=BRANCH_EL[monthZhi]; var mIdx=ELEMS.indexOf(mEl);
    var mult={};
    for(var e=0;e<5;e++){ var rel=(e-mIdx+5)%5; mult[ELEMS[e]]= rel===0?1.32:rel===1?1.18:rel===4?1.0:rel===3?0.85:0.72; }
    var scores={}, total=0;
    ELEMS.forEach(function(el){ scores[el]=raw[el]*mult[el]; total+=scores[el]; });
    var pct={}; ELEMS.forEach(function(el){ pct[el]= total? +(scores[el]/total*100).toFixed(1):0; });
    var dayEl=STEM_EL[dayGan];
    var sameEl=[dayEl, genOf(dayEl)];
    var samePct= +( (scores[dayEl]+scores[genOf(dayEl)])/total*100 ).toFixed(1);
    var label;
    if(samePct>=70) label='身旺';
    else if(samePct>=55) label='偏旺';
    else if(samePct>=45) label='中和';
    else if(samePct>=35) label='偏弱';
    else label='身弱';
    var trend= samePct>=55?'strong': samePct<45?'weak':'balanced';
    // 月令 state from day master view
    var rel=(ELEMS.indexOf(dayEl)-mIdx+5)%5;
    var state= rel===0?'旺':rel===1?'相':rel===4?'休':rel===3?'囚':'死';
    // tong gen: any hidden includes day element
    var roots=[];
    pillars.forEach(function(p,i){ if(HIDDEN[p.zhi].indexOf(dayGan)>=0 || HIDDEN[p.zhi].some(function(h){return STEM_EL[h]===dayEl;})){ roots.push('年月日时'.charAt(i)+'支'); } });
    var hasRoots=roots.length>0;
    var hasHelpStem=pillars.some(function(p,i){ return i!==2 && (STEM_EL[p.gan]===dayEl || GEN_EL[STEM_EL[p.gan]]===dayEl); });
    return {scores:scores,pct:pct,total:total,samePct:samePct,label:label,trend:trend,monthState:state,roots:roots,hasRoots:hasRoots,hasHelpStem:hasHelpStem};
  }

  function deriveFav(energy, dayGan, monthZhi){
    var dayEl=STEM_EL[dayGan]; var i=ELEMS.indexOf(dayEl);
    var fav=[], unfav=[];
    if(energy.trend==='weak'){
      fav=[ELEMS[(i+4)%5], dayEl];  // 印、比劫
      unfav=[ELEMS[(i+1)%5], ELEMS[(i+2)%5], ELEMS[(i+3)%5]];
    } else if(energy.trend==='strong'){
      fav=[ELEMS[(i+1)%5], ELEMS[(i+2)%5], ELEMS[(i+3)%5]]; // 食伤、财、官杀
      unfav=[dayEl, ELEMS[(i+4)%5]];
    } else {
      fav=[]; unfav=[];
    }
    return {fav:fav, unfav:unfav};
  }

  function computeGodScores(pillars, dayGan, energy){
    var gs={};
    pillars.forEach(function(p){
      var g1=tenGod(dayGan,p.gan); gs[g1]=(gs[g1]||0)+energy.pct[STEM_EL[p.gan]];
      HIDDEN[p.zhi].forEach(function(h){ var g=tenGod(dayGan,h); gs[g]=(gs[g]||0)+energy.pct[STEM_EL[h]]/HIDDEN[p.zhi].length; });
    });
    var arr=Object.keys(gs).map(function(k){ return {name:k,score:+gs[k].toFixed(1)}; }).sort(function(a,b){return b.score-a.score;});
    return arr;
  }

  function getPattern(pillars, dayGan){
    var mz=pillars[1].zhi; var hs=HIDDEN[mz]; var mainGan=hs[0]; var mainGod=tenGod(dayGan,mainGan);
    var name;
    if(mainGod==='比肩'||mainGod==='劫财'){
      if(mz===LUSHEN[dayGan]) name='建禄格';
      else if(mz===YANGREN[dayGan]) name='阳刃格';
      else name='月劫格';
    } else name=mainGod+'格';
    var transparent=false;
    [0,1,3].forEach(function(i){ if(tenGod(dayGan,pillars[i].gan)===mainGod) transparent=true; });
    var prof=DATA.patterns[name] || {title:name,text:'',good:'',bad:''};
    return {name:name,mainGan:mainGan,mainGod:mainGod,transparent:transparent,profile:prof, monthZhi:mz, hidden:hs};
  }

  // ---- True solar time ----
  function dayOfYear(y,m,d){ var a=Date.UTC(y,0,1), b=Date.UTC(y,m-1,d); return Math.floor((b-a)/86400000)+1; }
  function eotMinutes(y,m,d,h){
    var N=dayOfYear(y,m,d);
    var gamma=2*Math.PI/365*(N-1+(h-12)/24);
    return 229.18*(0.000075+0.001868*Math.cos(gamma)-0.032077*Math.sin(gamma)-0.014615*Math.cos(2*gamma)-0.040849*Math.sin(2*gamma));
  }
  function trueSolarCalc(y,m,d,h,mi,lng,tz){
    tz=(tz===undefined||tz===null)?8:Number(tz);
    var eot=eotMinutes(y,m,d,h);
    var longCorr=(Number(lng)-tz*15)*4;
    var delta=longCorr+eot;
    var t=Date.UTC(y,m-1,d,h,mi,0)+Math.round(delta*60000);
    var dt=new Date(t);
    return {year:dt.getUTCFullYear(),month:dt.getUTCMonth()+1,day:dt.getUTCDate(),hour:dt.getUTCHours(),minute:dt.getUTCMinutes(),eot:eot,longCorr:longCorr,delta:delta};
  }
  function fmtDateTime(p){ return p.year+'年'+p.month+'月'+p.day+'日 '+pad2(p.hour)+':'+pad2(p.minute); }
  function fmtYmdHm(p){ return p.year+'-'+pad2(p.month)+'-'+pad2(p.day)+' '+pad2(p.hour)+':'+pad2(p.minute); }
  function weekdayOf(y,m,d){ return '星期'+'日一二三四五六'.charAt(new Date(Date.UTC(y,m-1,d)).getUTCDay()); }

  // ---- core assembly ----
  function enrich(pillars, dayGan){
    var sha=computeShenSha(pillars);
    var out=[];
    for(var i=0;i<4;i++){
      var gz=pillars[i].gan+pillars[i].zhi;
      var hg=HIDDEN[pillars[i].zhi].map(function(h){ return {gan:h, god:tenGod(dayGan,h)}; });
      out.push({
        index:i, title:['年柱','月柱','日柱','时柱'][i], gan:pillars[i].gan, zhi:pillars[i].zhi, gz:gz,
        ganGod: i===2?'日主':tenGod(dayGan,pillars[i].gan),
        hidden:hg, mainGod:hg[0].god,
        naYin:naYin(gz), diShi:changSheng(dayGan,pillars[i].zhi), ziZuo:changSheng(pillars[i].gan,pillars[i].zhi),
        xunKong:xunKongOf(gz), shenSha:sha[i]
      });
    }
    return out;
  }

  function makePillarList(gzs){ return gzs.map(function(g){ return {gan:g.charAt(0),zhi:g.charAt(1)}; }); }

  function analyze(pillarsOut, dayGan, monthZhi){
    var base=pillarsOut.map(function(p){return {gan:p.gan,zhi:p.zhi};});
    var energy=computeEnergy(base,dayGan,monthZhi);
    var fav=deriveFav(energy,dayGan,monthZhi);
    var gs=computeGodScores(base,dayGan,energy);
    var pat=getPattern(base,dayGan);
    return {energy:energy, fav:fav, godScores:gs, pattern:pat, topGods:gs.slice(0,4).map(function(x){return x.name;})};
  }

  function buildYunFull(ec, gender, analysis){
    var isMale = gender==='male';
    var yun = ec.getYun(isMale?1:0);
    var list = yun.getDaYun(11);
    var dayGan=ec.getDayGan();
    var fav=analysis.fav.fav;
    var dayuns=[];
    for(var i=1;i<list.length;i++){
      var d=list[i]; var gz=d.getGanZhi();
      if(!gz) continue;
      var o={index:i,ganzhi:gz,gan:gz.charAt(0),zhi:gz.charAt(1),ganGod:tenGod(dayGan,gz.charAt(0)),zhiGod:tenGod(dayGan,HIDDEN[gz.charAt(1)][0]),startAge:d.getStartAge(),endAge:d.getEndAge(),startYear:d.getStartYear(),endYear:d.getEndYear()};
      o.level=luckLevel(o.gan,o.zhi,fav);
      dayuns.push(o);
    }
    var firstAge = dayuns.length?dayuns[0].startAge:0;
    return {forward:yun.isForward(), startYear:yun.getStartYear(), startMonth:yun.getStartMonth(), startDay:yun.getStartDay(), startHour:yun.getStartHour(), startSolar:yun.getStartSolar().toYmdHms(), startAge:firstAge, startAgeText:'虚岁'+firstAge+'岁起运', dayuns:dayuns};
  }

  function buildYunDirect(pillars, gender, analysis, startAge, birthYear){
    var isMale=gender==='male'; var yg=isYangGan(pillars[0].gan);
    var forward=(yg&&isMale)||(!yg&&!isMale);
    var mIdx=pairIndex(pillars[1].gan+pillars[1].zhi);
    var dayGan=pillars[2].gan; var fav=analysis.fav.fav;
    var dayuns=[];
    for(var i=1;i<=10;i++){
      var gz=JIAZI[jiaziMod(mIdx+(forward?i:-i))];
      var o={index:i,ganzhi:gz,gan:gz.charAt(0),zhi:gz.charAt(1),ganGod:tenGod(dayGan,gz.charAt(0)),zhiGod:tenGod(dayGan,HIDDEN[gz.charAt(1)][0]),startAge:startAge+(i-1)*10,endAge:startAge+i*10-1};
      if(birthYear){ o.startYear=birthYear+o.startAge-1; o.endYear=o.startYear+9; }
      o.level=luckLevel(o.gan,o.zhi,fav);
      dayuns.push(o);
    }
    return {forward:forward, startAge:startAge, direct:true, dayuns:dayuns};
  }

  function luckLevel(gan,zhi,fav){
    if(!fav || fav.length===0) return '平';
    var a=fav.indexOf(STEM_EL[gan])>=0, b=fav.indexOf(BRANCH_EL[zhi])>=0;
    if(a&&b) return '吉'; if(a||b) return '平'; return '慎';
  }

  function inferBirthYearFromGZ(yearGZ){
    var nowYear=new Date().getFullYear(); var idx=pairIndex(yearGZ);
    if(idx<0) return null;
    var off=((nowYear-4-idx)%60+60)%60;
    return nowYear-off;
  }

  function buildFromSolar(opts){
    // opts: {y,m,d,h,min,gender,name,city,lng,lat,tz,useTrue}
    var y=+opts.y, mo=+opts.m, da=+opts.d, hh=+opts.h, mi=+opts.min;
    var tz=(opts.tz===undefined||opts.tz===null)?8:Number(opts.tz);
    var cal=null; var cy=y, cm=mo, cd=da, ch=hh, cmi=mi;
    if(opts.useTrue && opts.lng!==null && opts.lng!==undefined && opts.lng!==''){
      var r=trueSolarCalc(y,mo,da,hh,mi,Number(opts.lng),tz);
      cy=r.year; cm=r.month; cd=r.day; ch=r.hour; cmi=r.minute;
      cal={enabled:true,delta:r.delta,eot:r.eot,longCorr:r.longCorr,before:fmtDateTime({year:y,month:mo,day:da,hour:hh,minute:mi}),after:fmtDateTime(r)};
    } else cal={enabled:false};
    var solarObj=global.Solar.fromYmdHms(cy,cm,cd,ch,cmi,0);
    var lunar=solarObj.getLunar();
    var ec=lunar.getEightChar(); ec.setSect(2);
    var gzs=[ec.getYear(),ec.getMonth(),ec.getDay(),ec.getTime()];
    var dayGan=ec.getDayGan(); var yearGZ=gzs[0]; var monthZhi=gzs[1].charAt(1);
    var pillars=makePillarList(gzs);
    var out=enrich(pillars,dayGan);
    var energy=computeEnergy(pillars,dayGan,monthZhi);
    var fav=deriveFav(energy,dayGan,monthZhi);
    var gs=computeGodScores(pillars,dayGan,energy);
    var pat=getPattern(pillars,dayGan);
    var analysis={energy:energy,fav:fav,godScores:gs,pattern:pat,topGods:gs.slice(0,4).map(function(x){return x.name;})};
    var yun=buildYunFull(ec,opts.gender,analysis);
    var rels=computeRelations(pillars);
    var calcd = false;
    var textLunar='农历'+lunar.getYearInChinese()+'年'+lunar.getMonthInChinese()+'月'+lunar.getDayInChinese();
    var chart={
      mode:'solar', name:(opts.name||'').trim(), gender:opts.gender, isMale:opts.gender==='male',
      meta:{
        modeLabel:'公历', solarText:fmtDateTime({year:cy,month:cm,day:cd,hour:ch,minute:cmi}),
        solarShort:fmtYmdHm({year:cy,month:cm,day:cd,hour:ch,minute:cmi}),
        weekday:weekdayOf(cy,cm,cd), lunarText:textLunar, zodiac:ANIMAL[yearGZ.charAt(1)],
        city:(opts.city||''), lng:opts.lng, lat:opts.lat, tz:tz, calibration:cal,
        originalText:fmtDateTime({year:y,month:mo,day:da,hour:hh,minute:mi})
      },
      solarText:fmtDateTime({year:cy,month:cm,day:cd,hour:ch,minute:cmi}),
      lunarText:textLunar,
      pillars:out, dayGan:dayGan, dayElement:STEM_EL[dayGan], dayZhi:pillars[2].zhi,
      dayZhiGod:tenGod(dayGan,pillars[2].zhi),
      analysis:analysis, relations:rels,
      taiYuan:ec.getTaiYuan(), taiYuanNaYin:ec.getTaiYuanNaYin(), mingGong:ec.getMingGong(), shenGong:ec.getShenGong(),
      yun:yun, xunKongDay:xunKongOf(pillars[2].gan+pillars[2].zhi),
      birthYear:cy
    };
    return chart;
  }

  function buildFromLunar(opts){
    // opts: y,m,d,h,min,isLeap,gender,name,city,lng,lat,tz,useTrue
    var month=opts.isLeap ? -Math.abs(+opts.m) : +opts.m;
    var lu=global.Lunar.fromYmdHms(+opts.y,month,+opts.d,+opts.h,+opts.min,0);
    var sol=lu.getSolar();
    var o2={y:sol.getYear(),m:sol.getMonth(),d:sol.getDay(),h:sol.getHour(),min:sol.getMinute(),gender:opts.gender,name:opts.name,city:opts.city,lng:opts.lng,lat:opts.lat,tz:opts.tz,useTrue:opts.useTrue};
    var ch=buildFromSolar(o2); ch.mode='lunar';
    ch.meta.modeLabel='农历'; ch.meta.lunarInput=lu.getYearInChinese()+'年'+(opts.isLeap?'闰':'')+lu.getMonthInChinese()+'月'+lu.getDayInChinese()+' '+pad2(+opts.h)+':'+pad2(+opts.min);
    return ch;
  }

  function buildFromPillars(opts){
    // opts: gzs array 4, gender,name,startAge,birthYear
    var gzs=opts.gzs;
    var pillars=makePillarList(gzs);
    var dayGan=pillars[2].gan; var monthZhi=pillars[1].zhi;
    var out=enrich(pillars,dayGan);
    var energy=computeEnergy(pillars,dayGan,monthZhi);
    var fav=deriveFav(energy,dayGan,monthZhi);
    var gs=computeGodScores(pillars,dayGan,energy);
    var pat=getPattern(pillars,dayGan);
    var analysis={energy:energy,fav:fav,godScores:gs,pattern:pat,topGods:gs.slice(0,4).map(function(x){return x.name;})};
    var startAge=Math.max(1,Math.min(20, parseInt(opts.startAge||'5',10)||5));
    var by = opts.birthYear ? parseInt(opts.birthYear,10) : inferBirthYearFromGZ(gzs[0]);
    if(!by) by=null;
    var yun=buildYunDirect(pillars,opts.gender,analysis,startAge,by);
    var rels=computeRelations(pillars);
    var candidates=[];
    try{
      var arr=global.Solar.fromBaZi(gzs[0],gzs[1],gzs[2],gzs[3],2,1900);
      candidates=arr.slice(-6).map(function(s){ return {solarText:fmtDateTime({year:s.getYear(),month:s.getMonth(),day:s.getDay(),hour:s.getHour(),minute:s.getMinute()}), y:s.getYear()}; });
    }catch(e){}
    var chart={
      mode:'pillars', name:(opts.name||'').trim(), gender:opts.gender, isMale:opts.gender==='male',
      meta:{modeLabel:'四柱直排', solarText:'—', solarShort:'—', weekday:'', lunarText:'—', zodiac:ANIMAL[gzs[0].charAt(1)], city:'', lng:null, lat:null, tz:8, calibration:{enabled:false}},
      solarText:'四柱直排', lunarText:'四柱直排',
      pillars:out,dayGan:dayGan,dayElement:STEM_EL[dayGan],dayZhi:pillars[2].zhi,dayZhiGod:tenGod(dayGan,pillars[2].zhi),
      analysis:analysis,relations:rels,
      taiYuan:'',mingGong:'',shenGong:'',
      yun:yun, xunKongDay:xunKongOf(pillars[2].gan+pillars[2].zhi),
      birthYear:by||null, directCandidates:candidates
    };
    return chart;
  }

  // ---- Flow ----
  var jqCache={};
  function getJieQiTable(year){
    if(jqCache[year]) return jqCache[year];
    var t=global.Solar.fromYmdHms(year,6,1,12,0,0).getLunar().getJieQiTable();
    jqCache[year]=t; return t;
  }
  function solarToParts(s){ return {y:s.getYear(),m:s.getMonth(),d:s.getDay(),h:s.getHour(),mi:s.getMinute()}; }
  function partsToText(p){ return p.y+'-'+pad2(p.m)+'-'+pad2(p.d)+' '+pad2(p.h)+':'+pad2(p.mi); }
  function getFlowMonths(year, dayGan){
    var t=getJieQiTable(year), t2=getJieQiTable(year+1);
    var names=['立春','惊蛰','清明','立夏','芒种','小暑','立秋','白露','寒露','立冬','大雪','小寒'];
    var arr=[];
    for(var k=0;k<12;k++){
      var s = k===11 ? t2['小寒'] : t[names[k]];
      var ns = k===11 ? t2['立春'] : (k===10 ? t2['小寒'] : t[names[k+1]]);
      if(!s) continue;
      var p=solarToParts(s), np=solarToParts(ns);
      var yg=((year-4)%10+10)%10;
      var mg=(yg*2+2+k)%10;
      var zg=(2+k)%12;
      var gz=STEMS[mg]+BRANCHES[zg];
      arr.push({index:k, branch:BRANCHES[zg], gz:gz, gan:STEMS[mg], zhi:BRANCHES[zg], name:BRANCHES[zg]+'月', short:names[k], start:p, next:np, startText:partsToText(p), nextText:partsToText(np), startYmd:p.y+'-'+pad2(p.m)+'-'+pad2(p.d), nextYmd:np.y+'-'+pad2(np.m)+'-'+pad2(np.d), ganGod:tenGod(dayGan,STEMS[mg]), zhiGod:tenGod(dayGan,HIDDEN[BRANCHES[zg]][0])});
    }
    return arr;
  }
  function getFlowDays(year, monthIdx, dayGan){
    var ms=getFlowMonths(year,dayGan); if(!ms[monthIdx]) return [];
    var st=ms[monthIdx].start, en=ms[monthIdx].next;
    var t0=Date.UTC(st.y,st.m-1,st.d), t1=Date.UTC(en.y,en.m-1,en.d);
    var arr=[]; var n=0;
    for(var t=t0; t<t1; t+=86400000){
      var dt=new Date(t); var yy=dt.getUTCFullYear(), mm=dt.getUTCMonth()+1, dd=dt.getUTCDate();
      var s=global.Solar.fromYmdHms(yy,mm,dd,12,0,0); var lu=s.getLunar();
      var gz=lu.getDayInGanZhiExact2(); var gan=gz.charAt(0);
      arr.push({index:n++, y:yy, m:mm, d:dd, ymd:yy+'-'+pad2(mm)+'-'+pad2(dd), label:mm+'/'+dd, gz:gz, gan:gan, god:tenGod(dayGan,gan), weekday:'日一二三四五六'.charAt(dt.getUTCDay()), week:dt.getUTCDay()});
    }
    return arr;
  }
  var hourNames=['子时','丑时','寅时','卯时','辰时','巳时','午时','未时','申时','酉时','戌时','亥时'];
  function getHourPillars(dayGan){
    var start=(STEMS.indexOf(dayGan)%5)*2; var arr=[];
    for(var i=0;i<12;i++){
      var gi=(start+i)%10; var gz=STEMS[gi]+BRANCHES[i];
      var h1=(23+2*i)%24, h2=(h1+2)%24;
      arr.push({index:i,name:hourNames[i],branch:BRANCHES[i],gz:gz,gan:STEMS[gi],range:pad2(h1)+':00–'+pad2((h2+23)%24)+':59',god:tenGod(dayGan,STEMS[gi]), zhiGod:tenGod(dayGan,HIDDEN[BRANCHES[i]][0])});
    }
    return arr;
  }
  function getCurrentGanzhi(date){
    // for today display
    var s=global.Solar.fromYmdHms(date.getFullYear(),date.getMonth()+1,date.getDate(),12,0,0);
    var ec=s.getLunar().getEightChar();
    return {year:ec.getYear(),month:ec.getMonth(),day:ec.getDay()};
  }

  var api={STEMS:STEMS,BRANCHES:BRANCHES,ELEMS:ELEMS,STEM_EL:STEM_EL,BRANCH_EL:BRANCH_EL,ANIMAL:ANIMAL,HIDDEN:HIDDEN,CS_NAMES:CS_NAMES,JIAZI:JIAZI};
  api.tenGod=tenGod; api.changSheng=changSheng; api.xunKongOf=xunKongOf; api.naYin=naYin;
  api.buildFromSolar=buildFromSolar; api.buildFromLunar=buildFromLunar; api.buildFromPillars=buildFromPillars;
  api.getFlowMonths=getFlowMonths; api.getFlowDays=getFlowDays; api.getHourPillars=getHourPillars;
  api.trueSolarCalc=trueSolarCalc; api.eotMinutes=eotMinutes; api.inferBirthYearFromGZ=inferBirthYearFromGZ;
  api.getCurrentGanzhi=getCurrentGanzhi; api.luckLevel=luckLevel; api.weekdayOf=weekdayOf;
  api.fmtDateTime=fmtDateTime; api.fmtYmdHm=fmtYmdHm;
  global.BaziCore=api;
})(typeof window!=='undefined'?window:globalThis);
