(function(){
  'use strict';
  var C = window.BaziCore, D = window.BAZI_DATA, R = window.BaziReading;
  var $ = function(id){ return document.getElementById(id); };
  var state = { view:'input', mode:'solar', gender:'male', chart:null, sel:null, input:null };
  var recent = [];
  var CN_MONTHS = ['正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','冬月','腊月'];
  var CN_NUM = ['零','一','二','三','四','五','六','七','八','九','十'];
  var EL_CLASS = {'木':'el-mu','火':'el-huo','土':'el-tu','金':'el-jin','水':'el-shui'};
  var toastTimer = null;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function pad2(n){ n=Number(n); return (n<10?'0':'')+n; }
  function mdShort(ymd){ var a=(ymd||'').split('-'); return a.length===3?((+a[1])+'月'+(+a[2])+'日'):(ymd||''); }
  function todayParts(){ var d=new Date(); return {y:d.getFullYear(),m:d.getMonth()+1,d:d.getDate(),h:d.getHours(),min:d.getMinutes()}; }
  function todayYmd(){ var t=todayParts(); return t.y+'-'+pad2(t.m)+'-'+pad2(t.d); }
  function fmtMin(n){ n=Number(n); return (n>=0?'+':'−')+Math.abs(n).toFixed(1)+'分'; }
  function elClass(e){ return EL_CLASS[e]||''; }
  function roleOfElement(el, dayEl){ var E=C.ELEMS; var i=E.indexOf(dayEl), j=E.indexOf(el); if(j<0) return ''; if(j===i) return '比劫'; if(j===(i+4)%5) return '印星'; if(j===(i+1)%5) return '食伤'; if(j===(i+2)%5) return '财星'; return '官杀'; }
  function join(arr,sep){ return (arr||[]).join(sep||'、'); }
  function cnDayLabel(n){
    if(n===10) return '初十'; if(n===20) return '二十'; if(n===30) return '三十';
    if(n<10) return '初'+CN_NUM[n];
    if(n<20) return '十'+CN_NUM[n-10];
    if(n<30) return '廿'+CN_NUM[n-20];
    return '三十';
  }
  function toast(msg){
    var t=$('toast'); if(!t) return; t.textContent=msg; t.classList.add('show');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){ t.classList.remove('show'); },2600);
  }
  function showError(msg){
    var el=$('formError'); if(!el) return; el.textContent=msg; el.hidden=!msg;
  }
  function fillSelect(el, items, value){
    if(!el) return;
    var s=''; for(var i=0;i<items.length;i++){ s+='<option value="'+esc(items[i][0])+'">'+esc(items[i][1])+'</option>'; }
    el.innerHTML=s; if(value!==undefined && value!==null) el.value=String(value);
  }
  function yearsArr(){ var a=[]; for(var y=1900;y<=2100;y++) a.push([y,String(y)+'年']); return a; }
  function hoursArr(){ var a=[]; for(var h=0;h<24;h++) a.push([h,pad2(h)+'时']); return a; }
  function minutesArr(){ var a=[]; for(var m=0;m<60;m++) a.push([m,pad2(m)+'分']); return a; }
  function gzArr(){ var a=[]; for(var i=0;i<60;i++) a.push([C.JIAZI[i],C.JIAZI[i]]); return a; }

  function buildOptions(){
    var yArr=yearsArr(), hArr=hoursArr(), mArr=minutesArr(), gz=gzArr();
    fillSelect($('solarYear'), yArr); fillSelect($('lunarYear'), yArr);
    fillSelect($('solarHour'), hArr); fillSelect($('lunarHour'), hArr);
    fillSelect($('solarMinute'), mArr); fillSelect($('lunarMinute'), mArr);
    var mm=[]; for(var i=1;i<=12;i++) mm.push([i,CN_MONTHS[i-1]]);
    fillSelect($('lunarMonth'), mm);
    fillSelect($('pillarYear'), gz); fillSelect($('pillarMonth'), gz); fillSelect($('pillarDay'), gz); fillSelect($('pillarTime'), gz);
    var cityOpts='<option value="">不指定（按标准时）</option>';
    var cityGroups=(window.BAZI_CITY_GROUPS&&window.BAZI_CITY_GROUPS.length)?window.BAZI_CITY_GROUPS:null;
    if(cityGroups){
      cityGroups.forEach(function(g){
        cityOpts+='<optgroup label="'+esc(g.name)+'">';
        g.items.forEach(function(c){
          cityOpts+='<option value="'+esc(c[0])+'" data-lng="'+c[1]+'" data-lat="'+c[2]+'">'+esc(c[0])+'</option>';
        });
        cityOpts+='</optgroup>';
      });
    }else{
      D.cityList.forEach(function(c){ cityOpts+='<option value="'+esc(c[0])+'" data-lng="'+c[1]+'" data-lat="'+c[2]+'">'+esc(c[0])+'</option>'; });
    }
    $('citySelect').innerHTML=cityOpts;
    if($('cityCount')) $('cityCount').textContent='共 '+D.cityList.length+' 城';
    // solar months
    var sm=[]; for(var j=1;j<=12;j++) sm.push([j,j+'月']); fillSelect($('solarMonth'), sm);
  }

  function daysInMonth(y,m){ return new Date(y,m,0).getDate(); }
  function updateSolarDays(){
    var y=+$('solarYear').value||1990, m=+$('solarMonth').value||1;
    var max=daysInMonth(y,m); var cur=+$('solarDay').value||1; if(cur>max) cur=max;
    var a=[]; for(var d=1;d<=max;d++) a.push([d,d+'日']);
    fillSelect($('solarDay'), a, cur);
  }
  function leapMonthOf(y){ try{ return globalThis.LunarYear.fromYear(y).getLeapMonth(); }catch(e){ return 0; } }
  function updateLunarMeta(){
    var y=+$('lunarYear').value||1990, m=+$('lunarMonth').value||1;
    var lp=leapMonthOf(y);
    var cb=$('lunarLeap');
    if(cb.checked && (!lp || lp!==m)){ cb.checked=false; }
    cb.disabled = (lp===0);
    var hint=$('lunarHint');
    if(!lp) hint.textContent='此年无闰月。';
    else hint.textContent='此年闰'+CN_MONTHS[lp-1]+'。勾选“闰月”即取闰'+CN_MONTHS[lp-1]+'。';
    updateLunarDays();
  }
  function updateLunarDays(){
    var y=+$('lunarYear').value||1990, m=+$('lunarMonth').value||1, leap=$('lunarLeap').checked;
    var count=30;
    try{ count=globalThis.LunarMonth.fromYm(y,leap?-m:m).getDayCount(); }catch(e){ count=30; }
    var cur=+$('lunarDay').value||1; if(cur>count) cur=count;
    var a=[]; for(var d=1;d<=count;d++) a.push([d,cnDayLabel(d)]);
    fillSelect($('lunarDay'), a, cur);
  }

  function setGender(g){
    state.gender = g;
    var btns=document.querySelectorAll('#genderSeg [data-gender]');
    for(var i=0;i<btns.length;i++) btns[i].classList.toggle('is-active', btns[i].getAttribute('data-gender')===g);
  }
  function setMode(mode){
    state.mode=mode;
    var btns=document.querySelectorAll('#modeTabs [data-mode]');
    for(var i=0;i<btns.length;i++) btns[i].classList.toggle('is-active', btns[i].getAttribute('data-mode')===mode);
    ['solar','lunar','pillars'].forEach(function(m){
      var p=$('mode'+m.charAt(0).toUpperCase()+m.slice(1));
      if(p) p.classList.toggle('is-active', m===mode);
    });
    updateCalPreview();
  }

  function setDefaults(){
    // 公历 1990-06-15 14:30 北京
    $('solarYear').value='1990'; $('solarMonth').value='6'; updateSolarDays(); $('solarDay').value='15';
    $('solarHour').value='14'; $('solarMinute').value='30';
    // 农历 1990 五月廿三 14:30
    $('lunarYear').value='1990'; $('lunarMonth').value='5'; updateLunarMeta(); $('lunarDay').value='23';
    $('lunarHour').value='14'; $('lunarMinute').value='30';
    // 四柱 庚午 壬午 辛亥 乙未
    $('pillarYear').value='庚午'; $('pillarMonth').value='壬午'; $('pillarDay').value='辛亥'; $('pillarTime').value='乙未';
    $('startAge').value='8'; $('directBirthYear').value='1990';
    // 北京
    $('citySelect').value='北京';
    $('lngInput').value='116.41'; $('latInput').value='39.90'; $('tzSelect').value='8';
    $('useTrueSw').checked=true;
    setGender('male'); setMode('solar'); updateCalPreview();
  }

  function applyCityFromSelect(){
    var name=$('citySelect').value;
    if(!name) return;
    var sel=$('citySelect');
    var opt=sel.options[sel.selectedIndex];
    if(opt && opt.dataset && opt.dataset.lng!==undefined && opt.dataset.lng!==''){
      $('lngInput').value=opt.dataset.lng; $('latInput').value=opt.dataset.lat; $('tzSelect').value='8';
      return;
    }
    for(var i=0;i<D.cityList.length;i++){ if(D.cityList[i][0]===name){ $('lngInput').value=D.cityList[i][1]; $('latInput').value=D.cityList[i][2]; $('tzSelect').value='8'; break; } }
  }

  function getSolarFieldsForPreview(){
    if(state.mode==='solar'){
      return {y:+$('solarYear').value,m:+$('solarMonth').value,d:+$('solarDay').value,h:+$('solarHour').value,min:+$('solarMinute').value};
    }
    if(state.mode==='lunar'){
      try{
        var y=+$('lunarYear').value, m=+$('lunarMonth').value, d=+$('lunarDay').value, h=+$('lunarHour').value, min=+$('lunarMinute').value;
        var lu=globalThis.Lunar.fromYmdHms(y, $('lunarLeap').checked?-m:m, d, h, min, 0);
        var so=lu.getSolar(); return {y:so.getYear(),m:so.getMonth(),d:so.getDay(),h:so.getHour(),min:so.getMinute()};
      }catch(e){ return null; }
    }
    return null;
  }

  function updateCalPreview(){
    var box=$('calPreview'); if(!box) return;
    if(state.mode==='pillars'){ box.innerHTML='<span class="cal-muted">四柱直排不涉出生时刻，无需真太阳时校正。</span>'; return; }
    var sf=getSolarFieldsForPreview();
    if(!sf){ box.innerHTML='<span class="cal-muted">当前日期无效，暂无法预览真太阳时。</span>'; return; }
    var use=$('useTrueSw').checked;
    var lngStr=$('lngInput').value.trim();
    if(!use){ box.innerHTML='<span class="cal-muted">已关闭真太阳时校正，按标准时（UTC+'+esc($('tzSelect').value)+'）排盘。</span>'; return; }
    if(lngStr===''){ box.innerHTML='<span class="cal-warn">已开启真太阳时，但未填写经度。请选择城市或填经度；否则将按标准时排盘。</span>'; return; }
    var lng=Number(lngStr), latStr=$('latInput').value.trim(), tz=Number($('tzSelect').value);
    if(isNaN(lng)){ box.innerHTML='<span class="cal-warn">经度格式有误。</span>'; return; }
    try{
      var r=C.trueSolarCalc(sf.y,sf.m,sf.d,sf.h,sf.min,lng,tz);
      var afterPad=pad2(r.hour)+':'+pad2(r.minute);
      var dateShift=(r.year!==sf.y||r.month!==sf.m||r.day!==sf.d)?'（跨日）':'';
      box.innerHTML='<span class="cal-dot"></span><span>北京时间 '+sf.y+'-'+pad2(sf.m)+'-'+pad2(sf.d)+' '+pad2(sf.h)+':'+pad2(sf.min)+'  →  <b>真太阳时 '+r.year+'-'+pad2(r.month)+'-'+pad2(r.day)+' '+afterPad+'</b>'+dateShift+'</span><span class="cal-detail">经度差 '+fmtMin(r.longCorr)+' · 均时差 '+fmtMin(r.eot)+' · 时区 UTC'+(tz>=0?'+':'')+tz+(latStr?(' · 纬度 '+esc(latStr)+'°N'):'')+'</span>';
    }catch(e){ box.innerHTML='<span class="cal-warn">真太阳时计算失败，请检查经纬度。</span>'; }
  }


  // ---------- input -> chart ----------
  function readFormInput(){
    var name=$('nameInput').value.trim().slice(0,20);
    var input={mode:state.mode,gender:state.gender,name:name, city:$('citySelect').value, tz:Number($('tzSelect').value), useTrue:$('useTrueSw').checked};
    var lngStr=$('lngInput').value.trim(), latStr=$('latInput').value.trim();
    input.lng = lngStr==='' ? null : Number(lngStr);
    input.lat = latStr==='' ? null : Number(latStr);
    if(input.lng!==null && isNaN(input.lng)) throw new Error('经度格式不正确，请检查。');
    if(input.lat!==null && isNaN(input.lat)) throw new Error('纬度格式不正确，请检查。');
    if(state.mode==='solar'){
      var sy=+$('solarYear').value, sm=+$('solarMonth').value, sd=+$('solarDay').value, sh=+$('solarHour').value, smin=+$('solarMinute').value;
      var dtest=new Date(sy,sm-1,sd);
      if(dtest.getFullYear()!==sy||dtest.getMonth()!==sm-1||dtest.getDate()!==sd) throw new Error('公历日期无效，请重新选择。');
      if(sh<0||sh>23||smin<0||smin>59) throw new Error('时刻无效：请填写 0–23 时、0–59 分。');
      if(sy<1900||sy>2100) throw new Error('公历年份请在 1900–2100 之间。');
      input.solar={y:sy,m:sm,d:sd,h:sh,min:smin};
    } else if(state.mode==='lunar'){
      var ly=+$('lunarYear').value, lm=+$('lunarMonth').value, ld=+$('lunarDay').value, lh=+$('lunarHour').value, lmin=+$('lunarMinute').value;
      var leap=$('lunarLeap').checked; var lp=leapMonthOf(ly);
      if(leap && lp!==lm) throw new Error('农历 '+ly+' 年没有'+(lp?('闰'+CN_MONTHS[lp-1]+'月'):'闰月')+'。请取消“闰月”，或改选正确月份。');
      var cnt=30; try{ cnt=globalThis.LunarMonth.fromYm(ly, leap?-lm:lm).getDayCount(); }catch(e){ throw new Error('农历日期无效，请检查年月日。'); }
      if(ld<1||ld>cnt) throw new Error('农历'+ly+'年'+CN_MONTHS[lm-1]+'只有 '+cnt+' 天，请改日。');
      input.lunar={y:ly,m:lm,d:ld,h:lh,min:lmin,leap:leap};
    } else {
      var gzs=[$('pillarYear').value,$('pillarMonth').value,$('pillarDay').value,$('pillarTime').value];
      for(var i=0;i<4;i++) if(C.JIAZI.indexOf(gzs[i])<0) throw new Error('四柱中有无效的干支，请重新选择。');
      var sa=parseInt($('startAge').value,10), by=$('directBirthYear').value.trim();
      if(isNaN(sa)||sa<1||sa>20) throw new Error('起运虚岁请在 1–20 之间。');
      var birthYear=null; if(by!==''){ birthYear=parseInt(by,10); if(isNaN(birthYear)||birthYear<1900||birthYear>2100) throw new Error('出生公历年请在 1900–2100 之间，或留空。'); }
      input.pillars={gzs:gzs,startAge:sa,birthYear:birthYear};
      input.useTrue=false;
    }
    if(input.useTrue && state.mode!=='pillars' && input.lng===null) throw new Error('已勾选真太阳时校准，请填写经度（或选择城市）；不需要请关闭“按经纬度校正”。');
    return input;
  }

  function chartFromInput(input){
    if(input.mode==='solar'){
      return C.buildFromSolar({y:input.solar.y,m:input.solar.m,d:input.solar.d,h:input.solar.h,min:input.solar.min,gender:input.gender,name:input.name,city:input.city,lng:input.lng,lat:input.lat,tz:input.tz,useTrue:input.useTrue});
    }
    if(input.mode==='lunar'){
      return C.buildFromLunar({y:input.lunar.y,m:input.lunar.m,d:input.lunar.d,h:input.lunar.h,min:input.lunar.min,isLeap:input.lunar.leap,gender:input.gender,name:input.name,city:input.city,lng:input.lng,lat:input.lat,tz:input.tz,useTrue:input.useTrue});
    }
    return C.buildFromPillars({gzs:input.pillars.gzs,gender:input.gender,name:input.name,startAge:input.pillars.startAge,birthYear:input.pillars.birthYear});
  }

  function findDayun(chart,index){
    var d=null; chart.yun.dayuns.forEach(function(x){ if(x.index===index) d=x; });
    return d || chart.yun.dayuns[0];
  }
  function findDayunByYear(chart,year){
    var hit=null; chart.yun.dayuns.forEach(function(d){ if(d.startYear && year>=d.startYear && year<=d.endYear) hit=d; });
    return hit;
  }
  function makeSelForYear(chart,year){
    var now=todayParts(), nowY=now.y, todayStr=todayYmd();
    var dy=findDayunByYear(chart,year);
    var months=[];
    try{ months=C.getFlowMonths(year,chart.dayGan); }catch(e){ months=[]; }
    var mi=0;
    if(year===nowY){ for(var i=0;i<months.length;i++){ if(todayStr>=months[i].startYmd && todayStr<months[i].nextYmd){ mi=i; break; } } }
    var days=[]; try{ days=C.getFlowDays(year,mi,chart.dayGan); }catch(e){ days=[]; }
    var di=0;
    if(year===nowY){ for(var k=0;k<days.length;k++){ if(days[k].ymd===todayStr){ di=k; break; } } }
    var hi=0;
    if(days[di] && days[di].ymd===todayStr) hi=Math.floor(((now.h+1)%24)/2);
    return {dayunIndex: dy?dy.index:(chart.yun.dayuns[0]?chart.yun.dayuns[0].index:1), year:year, monthIndex:mi, dayIndex:di, hourIndex:hi};
  }
  function selForDayun(chart,index,preferToday){
    var d=findDayun(chart,index); var nowY=todayParts().y;
    var year;
    if(preferToday && d.startYear && nowY>=d.startYear && nowY<=d.endYear) year=nowY;
    else if(d.startYear) year=d.startYear;
    else year=nowY;
    var s=makeSelForYear(chart,year); s.dayunIndex=d.index; return s;
  }
  function defaultSelection(chart){
    var ds=chart.yun.dayuns; var nowY=todayParts().y; var idx=0;
    for(var i=0;i<ds.length;i++){ if(ds[i].startYear && nowY>=ds[i].startYear && nowY<=ds[i].endYear){ idx=i; break; } }
    if(ds.length && !(ds[idx].startYear && nowY>=ds[idx].startYear && nowY<=ds[idx].endYear)){
      if(ds[0].startYear && nowY<ds[0].startYear) idx=0; else idx=ds.length-1;
    }
    if(!ds.length) return {dayunIndex:1,year:nowY,monthIndex:0,dayIndex:0,hourIndex:0};
    return selForDayun(chart,ds[idx].index,true);
  }

  // ---------- storage ----------
  var LAST_KEY='xuanji.last.v1', RECENT_KEY='xuanji.recent.v1';
  function loadRecent(){ try{ recent=JSON.parse(localStorage.getItem(RECENT_KEY)||'[]'); if(!Array.isArray(recent)) recent=[]; }catch(e){ recent=[]; } }
  function saveRecent(label,input){
    recent=recent.filter(function(r){ return !(r.input && JSON.stringify(r.input)===JSON.stringify(input)); });
    recent.unshift({label:label,input:input});
    recent=recent.slice(0,5);
    try{ localStorage.setItem(RECENT_KEY,JSON.stringify(recent)); }catch(e){}
    renderRecent();
  }
  function renderRecent(){
    var el=$('recentList'); if(!el) return;
    if(!recent.length){ el.innerHTML='<p class="empty-note">还没有排过盘。</p>'; return; }
    var h='';
    recent.forEach(function(r,i){ h+='<button type="button" class="recent-item" data-recent="'+i+'"><span>'+esc(r.label)+'</span><i>→</i></button>'; });
    el.innerHTML=h;
  }
  function clearRecent(){ recent=[]; try{ localStorage.removeItem(RECENT_KEY); }catch(e){} renderRecent(); }

  function applyInputToForm(input){
    if(!input || !input.mode) return;
    $('nameInput').value=input.name||'';
    setGender(input.gender||'male');
    if(input.mode==='solar' && input.solar){
      $('solarYear').value=input.solar.y; $('solarMonth').value=input.solar.m; updateSolarDays(); $('solarDay').value=input.solar.d;
      $('solarHour').value=input.solar.h; $('solarMinute').value=input.solar.min;
    }
    if(input.mode==='lunar' && input.lunar){
      $('lunarYear').value=input.lunar.y; $('lunarMonth').value=input.lunar.m;
      $('lunarLeap').checked=!!input.lunar.leap; updateLunarMeta();
      if($('lunarLeap').checked===!!input.lunar.leap) { $('lunarDay').value=input.lunar.d; }
      $('lunarHour').value=input.lunar.h; $('lunarMinute').value=input.lunar.min;
    }
    if(input.mode==='pillars' && input.pillars){
      $('pillarYear').value=input.pillars.gzs[0]; $('pillarMonth').value=input.pillars.gzs[1]; $('pillarDay').value=input.pillars.gzs[2]; $('pillarTime').value=input.pillars.gzs[3];
      if(input.pillars.startAge) $('startAge').value=input.pillars.startAge;
      $('directBirthYear').value=input.pillars.birthYear||'';
    }
    if(input.city!==undefined){ $('citySelect').value=input.city||''; }
    if(input.lng!==undefined && input.lng!==null) $('lngInput').value=input.lng; else $('lngInput').value='';
    if(input.lat!==undefined && input.lat!==null) $('latInput').value=input.lat; else $('latInput').value='';
    if(input.tz!==undefined) $('tzSelect').value=String(input.tz);
    $('useTrueSw').checked = !!input.useTrue;
    setMode(input.mode);
    updateCalPreview();
  }

  function chartLabel(chart){
    var nm=chart.name||'无名';
    return nm+' · '+(chart.isMale?'乾造':'坤造')+' · '+chart.pillars.map(function(p){return p.gan+p.zhi;}).join(' ');
  }

  function setChart(chart, input, viewAfter){
    state.chart=chart; state.input=input||null; state.sel=defaultSelection(chart);
    if(input){
      try{ localStorage.setItem(LAST_KEY,JSON.stringify(input)); }catch(e){}
      saveRecent(chartLabel(chart), input);
    }
    renderChart();
    if(viewAfter) showView(viewAfter); else showView('chart');
    scheduleReading();
  }

  function updateTodayPill(){
    try{
      var g=C.getCurrentGanzhi(new Date());
      var el=$('todayPill'); if(el) el.textContent='今日 · '+g.year+'年 '+g.month+'月 '+g.day+'日';
    }catch(e){}
  }

  function updateNavState(view){
    var btns=document.querySelectorAll('.step-btn');
    for(var i=0;i<btns.length;i++) btns[i].classList.toggle('is-active', btns[i].getAttribute('data-nav')===view);
  }

  // v28: 切换视图不重复生成同一份 DOM；命书先用空闲时间预算，再按需显示。
  var _chartDone=null,_chartSig='',_readingDone=null,_readingSig='',_readingToken=0;
  function viewSig(){
    var s=state.sel||{};
    return [s.dayunIndex,s.year,s.monthIndex,s.dayIndex,s.hourIndex].join('|');
  }
  function scheduleReading(){
    var token=++_readingToken;
    var run=function(){
      if(token!==_readingToken) return;
      if(!state.chart || state.view==='reading') return;
      renderReading();
    };
    if(window.requestIdleCallback) window.requestIdleCallback(run,{timeout:1800});
    else setTimeout(run,320);
  }

  function showView(view, opts){
    if((view==='chart'||view==='reading') && !state.chart){ toast('请先起盘。'); view='input'; }
    state.view=view;
    ['input','chart','reading'].forEach(function(v){ var el=$('view-'+v); if(el) el.classList.toggle('is-active',v===view); });
    updateNavState(view);
    var sig=viewSig();
    if(view==='chart' && !(_chartDone===state.chart && _chartSig===sig)) renderChart();
    if(view==='reading' && !(_readingDone===state.chart && _readingSig===sig)) renderReading();
    document.title = view==='reading' ? '命书 · 玄机子平' : view==='chart' ? '命盘 · 玄机子平' : '玄机子平 · 八字命盘';
    try{ sessionStorage.setItem('xuanji.view',view); }catch(e){}
    if(!opts || !opts.noScroll){
      var se=document.documentElement, sb=se.style.scrollBehavior;
      se.style.scrollBehavior='auto'; window.scrollTo(0,0); se.style.scrollBehavior=sb;
    }
    if(view==='reading') setTimeout(setupReadingSpy, 120);
  }


  // ---------- selected flow data ----------
  function currentSelData(){
    var ch=state.chart; if(!ch) return null;
    if(!state.sel) state.sel=defaultSelection(ch);
    var sel=state.sel, ds=ch.yun.dayuns;
    if(!ds.length) return {ch:ch,sel:sel,dayun:null,months:[],days:[],hours:[],mi:0,di:0,hi:0,yearGZ:''};
    var d=findDayun(ch,sel.dayunIndex)||ds[0];
    if(d.index!==sel.dayunIndex) sel.dayunIndex=d.index;
    var year=sel.year||todayParts().y;
    if(d.startYear && (year<d.startYear||year>d.endYear)){ year=d.startYear; sel.year=year; sel.monthIndex=0; sel.dayIndex=0; sel.hourIndex=0; }
    var months=[]; try{ months=C.getFlowMonths(year,ch.dayGan); }catch(e){ months=[]; }
    if(months.length===0) return {ch:ch,sel:sel,dayun:d,months:[],days:[],hours:[],mi:0,di:0,hi:0,yearGZ:''};
    var mi=sel.monthIndex||0; if(mi<0||mi>=months.length) mi=0;
    var days=[]; try{ days=C.getFlowDays(year,mi,ch.dayGan); }catch(e){ days=[]; }
    var di=sel.dayIndex||0; if(di<0||di>=days.length) di=0;
    var hours=days.length?C.getHourPillars(days[di].gan):[];
    var hi=sel.hourIndex||0; if(hi<0||hi>=12) hi=0;
    sel.monthIndex=mi; sel.dayIndex=di; sel.hourIndex=hi;
    var yearGZ=C.JIAZI[((year-4)%60+60)%60];
    return {ch:ch,sel:sel,dayun:d,months:months,days:days,hours:hours,mi:mi,di:di,hi:hi,yearGZ:yearGZ,month:months[mi],day:days[di],hour:hours[hi]||null};
  }

  function chartTopHTML(ch){
    var m=ch.meta||{}; var E=ch.analysis.energy;
    var isPillars=ch.mode==='pillars';
    var meta='';
    if(isPillars){
      meta += '<span class="meta-strong">四柱直排　'+esc(ch.pillars.map(function(p){return p.gan+p.zhi;}).join('　'))+'</span>';
      meta += '<span>大运'+(ch.yun.forward?'顺行':'逆行')+'</span>';
      meta += '<span>起运虚岁 '+ch.yun.startAge+' 岁</span>';
      if(ch.birthYear) meta += '<span>参考公历年 '+ch.birthYear+'</span>';
    } else {
      var cal=m.calibration&&m.calibration.enabled;
      if(cal) meta += '<span class="meta-strong">公历 '+esc(m.originalText||m.solarText)+' → 真太阳时 '+esc(m.solarText)+'</span>';
      else meta += '<span class="meta-strong">公历 '+esc(m.solarText)+'</span>';
      meta += '<span>'+esc(m.lunarText)+'</span>';
      if(m.weekday) meta += '<span>'+esc(m.weekday)+'</span>';
      if(m.city) meta += '<span>'+esc(m.city)+(m.lng!==null&&m.lng!==undefined?' · 东经'+m.lng+'° 北纬'+m.lat+'°':'')+'</span>';
    }
    var age=''; if(ch.birthYear){ age='<span class="meta-age">虚岁 '+(todayParts().y-ch.birthYear+1)+'</span>'; }
    var tags='';
    if(m.zodiac) tags+='<span class="mini-tag">生肖 · '+esc(m.zodiac)+'</span>';
    if(!isPillars && m.calibration && m.calibration.enabled) tags+='<span class="mini-tag gold">真太阳时已校正</span>';
    if(isPillars) tags+='<span class="mini-tag gold">四柱直排</span>';
    var h=[];
    h.push('<section class="paper chart-hero book-hero">');
    h.push('  <div class="chart-id">');
    h.push('    <div class="eyebrow small">命盘 · 四柱总览</div>');
    h.push('    <h1 class="chart-name">'+esc(ch.name||'无名氏')+' <span class="sex-badge">'+(ch.isMale?'乾造':'坤造')+'</span></h1>');
    h.push('    <div class="chart-meta">'+meta+age+'</div>');
    h.push('    <div class="chart-tags">'+tags+'</div>');
    h.push('  </div>');
    h.push('  <div class="chart-dm">');
    h.push('    <span class="dm-label">日主</span><span class="dm-char '+elClass(ch.dayElement)+'">'+ch.dayGan+'</span>');
    h.push('    <span class="dm-sub">'+ch.dayElement+' · '+E.label+'</span>');
    h.push('  </div>');
    h.push('  <div class="chart-actions">');
    h.push('    <button type="button" class="btn btn-primary" data-act="toReading">读命书 →</button>');
    h.push('    <button type="button" class="btn btn-outline" data-act="toInput">重新起盘</button>');
    h.push('    <button type="button" class="btn btn-outline" data-act="print">打印命盘</button>');
    h.push('  </div>');
    h.push('</section>');
    return h.join('');
  }

  function pillarMobileHTML(P){
    var h=['<div class="pillar-mobile">'];
    P.forEach(function(p){
      var sha=p.shenSha.length? p.shenSha.map(function(x){ var tip=esc(D.shensha[x]||''); return '<span class="sha" tabindex="0" title="'+tip+'" data-tip="'+tip+'">'+esc(x)+'</span>'; }).join('') : '<span class="muted">—</span>';
      var hh=p.hidden.map(function(x){ return '<span class="hid"><b class="'+elClass(C.STEM_EL[x.gan])+'">'+x.gan+'</b><i>'+x.god+'</i></span>'; }).join('');
      h.push('<article class="pm-card'+(p.index===2?' pm-day':'')+'">');
      h.push('<div class="pm-top"><span class="pm-title">'+p.title+'</span><span class="pm-god">'+(p.index===2?'日主':p.ganGod)+'</span></div>');
      h.push('<div class="pm-chars"><span class="pm-char '+elClass(C.STEM_EL[p.gan])+'">'+p.gan+'</span><span class="pm-char '+elClass(C.BRANCH_EL[p.zhi])+'">'+p.zhi+'</span></div>');
      h.push('<div class="pm-line"><span class="pm-k">藏干</span><span class="pm-v">'+hh+'</span></div>');
      h.push('<div class="pm-grid">');
      h.push('<div class="pm-cell"><span>星运</span><b>'+p.diShi+'</b></div>');
      h.push('<div class="pm-cell"><span>自坐</span><b>'+p.ziZuo+'</b></div>');
      h.push('<div class="pm-cell"><span>空亡</span><b>'+p.xunKong+'</b></div>');
      h.push('<div class="pm-cell"><span>纳音</span><b>'+p.naYin+'</b></div>');
      h.push('</div>');
      h.push('<div class="pm-line pm-sha"><span class="pm-k">神煞</span><span class="pm-v">'+sha+'</span></div>');
      h.push('</article>');
    });
    h.push('</div>');
    return h.join('');
  }

  function pillarsHTML(ch){
    var P=ch.pillars, h=[];
    h.push('<section class="paper block" id="block-pillars">');
    h.push('<div class="block-head"><div><div class="eyebrow small">基本排盘</div><h2>四柱命盘</h2></div><div class="block-hint">藏干 · 十神 · 星运 · 自坐 · 空亡 · 纳音 · 神煞</div></div>');
    h.push('<div class="table-scroll pillar-desktop"><table class="pillar-table"><thead><tr><th class="rowhead"></th>');
    P.forEach(function(p){ h.push('<th>'+p.title+'</th>'); });
    h.push('</tr></thead><tbody>');
    // 主星
    h.push('<tr class="row-god"><th>主星</th>');
    P.forEach(function(p){ h.push('<td>'+(p.index===2?'<span class="day-master-tag">日主</span>':'<span class="ten-god">'+p.ganGod+'</span>')+'</td>'); });
    h.push('</tr>');
    // 天干
    h.push('<tr class="row-chars"><th>天干</th>');
    P.forEach(function(p){ h.push('<td><span class="big-char '+elClass(C.STEM_EL[p.gan])+'">'+p.gan+'</span></td>'); });
    h.push('</tr>');
    // 地支
    h.push('<tr class="row-chars"><th>地支</th>');
    P.forEach(function(p){ h.push('<td><span class="big-char '+elClass(C.BRANCH_EL[p.zhi])+'">'+p.zhi+'</span></td>'); });
    h.push('</tr>');
    // 藏干
    h.push('<tr class="row-hid"><th>藏干</th>');
    P.forEach(function(p){
      var s=''; p.hidden.forEach(function(x){ s+='<span class="hid"><b class="'+elClass(C.STEM_EL[x.gan])+'">'+x.gan+'</b><i>'+x.god+'</i></span>'; });
      h.push('<td>'+s+'</td>');
    });
    h.push('</tr>');
    // 星运
    h.push('<tr><th>星运</th>'); P.forEach(function(p){ h.push('<td>'+p.diShi+'</td>'); }); h.push('</tr>');
    // 自坐
    h.push('<tr><th>自坐</th>'); P.forEach(function(p){ h.push('<td>'+p.ziZuo+'</td>'); }); h.push('</tr>');
    // 空亡
    h.push('<tr><th>空亡</th>'); P.forEach(function(p){ h.push('<td class="dim">'+p.xunKong+'</td>'); }); h.push('</tr>');
    // 纳音
    h.push('<tr><th>纳音</th>'); P.forEach(function(p){ h.push('<td>'+p.naYin+'</td>'); }); h.push('</tr>');
    // 神煞
    h.push('<tr class="row-sha"><th>神煞</th>');
    P.forEach(function(p){
      if(!p.shenSha.length){ h.push('<td class="muted">—</td>'); return; }
      var s=p.shenSha.map(function(x){ return '<span class="sha" tabindex="0" data-tip="'+esc(D.shensha[x]||'')+'">'+esc(x)+'</span>'; }).join('');
      h.push('<td>'+s+'</td>');
    });
    h.push('</tr>');
    h.push('</tbody></table></div>');
    h.push(pillarMobileHTML(P));
    var foot=[];
    if(ch.taiYuan) foot.push('<span><b>胎元</b>'+esc(ch.taiYuan)+'</span>');
    if(ch.mingGong) foot.push('<span><b>命宫</b>'+esc(ch.mingGong)+'</span>');
    if(ch.shenGong) foot.push('<span><b>身宫</b>'+esc(ch.shenGong)+'</span>');
    foot.push('<span><b>日空</b>'+esc(ch.xunKongDay)+'</span>');
    foot.push('<span><b>格局</b>'+esc(ch.analysis.pattern.name)+'</span>');
    h.push('<div class="pillar-foot">'+foot.join('')+'</div>');
    h.push('<p class="tiny-note">神煞以日干、年支、日支为主查；鼠标悬停或点按词条可看释义。神煞只作参考，不作主断。</p>');
    if(ch.mode==='pillars' && ch.directCandidates && ch.directCandidates.length){
      h.push('<div class="candidate-box"><div class="candidate-title">四柱反推 · 1900年以来相合的公历日期</div><div class="candidate-list">'+ch.directCandidates.map(function(x){return '<span class="cand-item">'+esc(x.solarText)+'</span>';}).join('')+'</div><p class="candidate-note">若与您的生日相符，可改用公历起盘，起运与交运时刻会更精确。</p></div>');
    }
    h.push('</section>');
    return h.join('');
  }

  function energyHTML(ch){
    var E=ch.analysis.energy, A=ch.analysis, pat=A.pattern;
    var p=E.samePct;
    var bars='';
    C.ELEMS.forEach(function(el){
      var pc=E.pct[el];
      var col=D.elements[el].color;
      bars+='<div class="ebar-row"><span class="ebar-name" style="color:'+col+'">'+el+'</span><div class="ebar-track"><i style="width:'+pc+'%;background:'+col+'"></i></div><span class="ebar-val">'+pc+'%</span></div>';
    });
    var favHtml=A.fav.fav.length?A.fav.fav.map(function(e){ return '<span class="el-chip" style="color:'+D.elements[e].color+';border-color:'+D.elements[e].color+'55">'+e+' · '+roleOfElement(e,ch.dayElement)+'</span>'; }).join(''):'<span class="muted">随运取用</span>';
    var unfavHtml=A.fav.unfav.length?A.fav.unfav.map(function(e){ return '<span class="el-chip muted-chip">'+e+'</span>'; }).join(''):'<span class="muted">—</span>';
    var dl=(E.monthState==='旺'||E.monthState==='相');
    var pills=[
      {t:dl?'得令':'失令',on:dl},{t:E.hasRoots?'得地':'根浅',on:E.hasRoots},{t:E.samePct>=50?'得势':'势薄',on:E.samePct>=50},{t:E.hasHelpStem?'得助':'少助',on:E.hasHelpStem}
    ].map(function(x){ return '<span class="qi-pill '+(x.on?'on':'')+'">'+x.t+'</span>'; }).join('');
    var godText=A.topGods.slice(0,4).map(function(g){ return '<span class="god-pill">'+g+'</span>'; }).join('');
    var h=[];
    h.push('<section class="paper block" id="block-energy">');
    h.push('<div class="block-head"><div><div class="eyebrow small">气势 · 喜忌</div><h2>五行气象</h2></div><div class="block-hint">以天干、藏干、月令旺相加权估算，仅供对照</div></div>');
    h.push('<div class="energy-grid">');
    h.push('  <div class="ebars">'+bars+'</div>');
    h.push('  <div class="edonut-wrap"><div class="donut" style="background:conic-gradient(#9c3b2e 0 '+p+'%, #dfd2bc '+p+'% 100%)"><div class="donut-in"><span>同党</span><strong>'+p+'%</strong></div></div><div class="donut-legend"><span><i style="background:#9c3b2e"></i>同党 · 生我、同我</span><span><i style="background:#dfd2bc"></i>异党 · 我生、我克、克我</span></div></div>');
    h.push('  <div class="estate">');
    h.push('    <div class="estate-title"><span class="estate-label">日主</span><span class="estate-name">'+ch.dayGan+ch.dayElement+'</span><span class="estate-label">'+E.label+'</span></div>');
    h.push('    <div class="qi-pills">'+pills+'</div>');
    h.push('    <p class="estate-p">月令'+ch.pillars[1].zhi+'，日主处“'+E.monthState+'”地；同党'+E.samePct+'%，异党'+(100-E.samePct).toFixed(1)+'%。</p>');
    h.push('  </div>');
    h.push('</div>');
    h.push('<div class="energy-notes">');
    h.push('  <div class="en-row"><span class="en-k">喜用</span><span class="en-v">'+favHtml+'</span></div>');
    h.push('  <div class="en-row"><span class="en-k">所忌</span><span class="en-v">'+unfavHtml+'</span></div>');
    h.push('  <div class="en-row"><span class="en-k">格局</span><span class="en-v"><b class="pat-name">'+esc(pat.name)+'</b><span class="pat-note">'+(pat.transparent?'格神透干':'格神藏蓄')+' · 月令'+pat.mainGan+'为'+pat.mainGod+'</span></span></div>');
    h.push('  <div class="en-row"><span class="en-k">十神</span><span class="en-v">'+godText+'</span></div>');
    h.push('  <div class="en-row"><span class="en-k">调候</span><span class="en-v en-climate">'+esc(D.climate[ch.pillars[1].zhi])+'</span></div>');
    h.push('</div>');
    h.push('</section>');
    return h.join('');
  }

  function relationsHTML(ch){
    var h=[];
    h.push('<section class="paper block" id="block-relations">');
    h.push('<div class="block-head"><div><div class="eyebrow small">刑冲合会</div><h2>命局关系</h2></div><div class="block-hint">合 · 冲 · 刑 · 害 · 破 · 伏吟</div></div>');
    if(!ch.relations.length){ h.push('<p class="muted">四柱之间没有明显的刑冲合会，原局较为安静。</p>'); }
    else{
      h.push('<div class="rel-list">');
      ch.relations.forEach(function(r){ h.push('<span class="rel-item rel-'+esc(r.type)+'">'+esc(r.label)+'</span>'); });
      h.push('</div>');
    }
    h.push('<p class="tiny-note">合冲刑害只是“关系”，吉凶要看喜忌：合可解冲、冲可开库、合处逢冲常为应期。不要见冲就断凶。</p>');
    h.push('</section>');
    return h.join('');
  }

  function dayunFlowHTML(ch, data){
    if(!data || !data.dayun) return '';
    var E=ch.analysis.energy, fav=ch.analysis.fav.fav;
    var nowY=todayParts().y;
    var yun=ch.yun, h=[];
    h.push('<section class="paper block" id="block-flow">');
    h.push('<div class="block-head"><div><div class="eyebrow small">大运 · 流年 · 流月 · 流日</div><h2>岁运推演</h2></div><div class="block-hint">点选大运、流年、流月、流日，逐层细看</div></div>');
    if(yun.direct===true){
      h.push('<p class="period-note">四柱直排：大运按年干阴阳与性别顺逆排，起运虚岁按所填 '+yun.startAge+' 岁；出生公历年为参考。若知准确生日，请改用公历/农历起盘以得精确起运。</p>');
    } else {
      var st=(yun.startSolar||'').slice(0,10);
      h.push('<p class="period-note">起运：出生后 '+yun.startYear+' 年 '+yun.startMonth+' 个月 '+yun.startDay+' 天（约 '+st+' 交运）· 虚岁 '+yun.startAge+' 岁起运 · 大运'+(yun.forward?'顺行':'逆行')+'。</p>');
    }
    // dayun cards
    h.push('<div class="dayun-scroll">');
    yun.dayuns.forEach(function(d){
      var active=(d.index===data.dayun.index);
      var isNow=(d.startYear&&nowY>=d.startYear&&nowY<=d.endYear);
      var lvlClass=d.level==='吉'?'good':d.level==='慎'?'bad':'mid';
      h.push('<button type="button" class="dy-card'+(active?' is-active':'')+'" data-act="dayun" data-index="'+d.index+'">');
      if(isNow) h.push('<span class="dy-now">今</span>');
      h.push('<span class="dy-age">'+d.startAge+'–'+d.endAge+'岁</span>');
      h.push('<span class="dy-gz">'+d.ganzhi+'</span>');
      h.push('<span class="dy-god">'+d.ganGod+' · '+d.zhiGod+'</span>');
      h.push('<span class="dy-year">'+(d.startYear?d.startYear+'–'+d.endYear:'—')+'</span>');
      h.push('<span class="dy-lvl '+lvlClass+'">'+d.level+'</span>');
      h.push('</button>');
    });
    h.push('</div>');
    // selection strip
    h.push('<div class="sel-strip">');
    h.push('<span class="sel-strip-k">所看</span>');
    h.push('<span class="sel-chip"><b>'+data.dayun.ganzhi+'</b>大运</span>');
    h.push('<span class="sel-chip"><b>'+data.sel.year+'</b> '+data.yearGZ+' 流年</span>');
    if(data.month) h.push('<span class="sel-chip"><b>'+data.month.name+'</b> '+data.month.gz+'</span>');
    if(data.day) h.push('<span class="sel-chip"><b>'+data.day.label+'</b> '+data.day.gz+'</span>');
    if(data.hour) h.push('<span class="sel-chip"><b>'+data.hour.name+'</b> '+data.hour.gz+'</span>');
    h.push('<button type="button" class="mini-btn" data-act="today">回到今日</button>');
    h.push('</div>');
    // year grid
    h.push('<div class="flow-block">');
    h.push('<div class="flow-title"><span class="fl-no">流年</span><span class="fl-sub">'+data.dayun.ganzhi+'大运 · '+data.dayun.startAge+'–'+data.dayun.endAge+'岁'+(data.dayun.startYear?' · '+data.dayun.startYear+'–'+data.dayun.endYear:'')+'</span></div>');
    h.push('<div class="year-grid">');
    var startY=data.dayun.startYear||data.sel.year;
    for(var k=0;k<10;k++){
      var yy=startY+k; var gz=C.JIAZI[((yy-4)%60+60)%60]; var ganGod=C.tenGod(ch.dayGan,gz.charAt(0));
      var sel=yy===data.sel.year; var isNow=yy===nowY;
      var lvl=C.luckLevel(gz.charAt(0),gz.charAt(1),fav);
      h.push('<button type="button" class="yr-card'+(sel?' is-active':'')+(isNow?' is-now':'')+'" data-act="year" data-year="'+yy+'"><span class="yr-top">'+yy+(isNow?' · 今':'')+'</span><span class="yr-gz">'+gz+'</span><span class="yr-god">'+ganGod+'</span><span class="yr-lvl '+lvl+'">'+(lvl==='吉'?'顺':lvl==='慎'?'慎':'平')+'</span></button>');
    }
    h.push('</div></div>');
    // month grid
    h.push('<div class="flow-block">');
    h.push('<div class="flow-title"><span class="fl-no">流月</span><span class="fl-sub">'+data.sel.year+' '+data.yearGZ+'年 · 节气定月</span></div>');
    h.push('<div class="month-grid">');
    data.months.forEach(function(m,i){
      var sel=(i===data.mi);
      h.push('<button type="button" class="mo-card'+(sel?' is-active':'')+'" data-act="month" data-index="'+i+'"><span class="mo-name">'+m.name+'</span><span class="mo-gz">'+m.gz+'</span><span class="mo-date">'+m.startText.slice(5)+' 起</span><span class="mo-god">'+m.ganGod+' / '+m.zhiGod+'</span></button>');
    });
    h.push('</div></div>');
    // day grid
    if(data.days.length){
      h.push('<div class="flow-block">');
      h.push('<div class="flow-title"><span class="fl-no">流日</span><span class="fl-sub">'+data.month.name+' '+data.month.gz+' · '+data.month.startYmd+' 至 '+data.month.nextYmd+' 前</span></div>');
      h.push('<div class="day-cal">');
      var weekHead='<div class="day-head">'; ['日','一','二','三','四','五','六'].forEach(function(w){ weekHead+='<span>'+w+'</span>'; }); weekHead+='</div>';
      h.push(weekHead);
      h.push('<div class="day-grid">');
      var first=data.days[0];
      for(var z=0;z<first.week;z++) h.push('<span class="day-blank"></span>');
      data.days.forEach(function(d,i){
        var sel=(i===data.di); var td=(d.ymd===todayYmd());
        h.push('<button type="button" class="day-card'+(sel?' is-active':'')+(td?' is-today':'')+'" data-act="day" data-index="'+i+'" title="'+d.ymd+' 星期'+d.weekday+'"><span class="d-label">'+d.label+'</span><span class="d-gz">'+d.gz+'</span><span class="d-god">'+d.god+'</span></button>');
      });
      h.push('</div>'); h.push('</div>'); h.push('</div>');
    }
    // hour grid
    if(data.hours.length){
      h.push('<div class="flow-block">');
      h.push('<div class="flow-title"><span class="fl-no">流时</span><span class="fl-sub">'+data.day.ymd+' · '+data.day.gz+'日 · 十二时辰</span></div>');
      h.push('<div class="hour-grid">');
      data.hours.forEach(function(hr,i){
        var sel=(i===data.hi);
        h.push('<button type="button" class="hr-card'+(sel?' is-active':'')+'" data-act="hour" data-index="'+i+'" title="'+hr.range+'"><span class="hr-name">'+hr.name.replace('时','')+'</span><span class="hr-gz">'+hr.gz+'</span><span class="hr-god">'+hr.god+'</span></button>');
      });
      h.push('</div></div>');
    }
    h.push('<p class="tiny-note">大运十年一步；流年一年一换；流月按节气换；流日按天干走。点击切换时，命书会同步更新。</p>');
    h.push('</section>');
    return h.join('');
  }

  function chartQuickNavHTML(){
    return '<nav class="chart-quick" aria-label="命盘分区">'+
      '<span class="cq-label">转到</span>'+
      '<button type="button" class="cq-btn" data-act="scroll" data-target="block-pillars">四柱</button>'+
      '<button type="button" class="cq-btn" data-act="scroll" data-target="block-energy">五行</button>'+
      '<button type="button" class="cq-btn" data-act="scroll" data-target="block-relations">关系</button>'+
      '<button type="button" class="cq-btn" data-act="scroll" data-target="block-flow">十年</button>'+
      '<button type="button" class="cq-btn cq-cta" data-act="toReading">读命书 →</button>'+
    '</nav>';
  }

  function renderChart(){
    var ch=state.chart; if(!ch) return;
    var data=currentSelData(); if(!data) return;
    $('chartTop').innerHTML=chartTopHTML(ch);
    $('chartContent').innerHTML=chartQuickNavHTML()+pillarsHTML(ch)+energyHTML(ch)+relationsHTML(ch)+dayunFlowHTML(ch,data);
    _chartDone=state.chart; _chartSig=viewSig();
  }


  // ---------- reading ----------
  var readingObserver=null;
  var BOOK_CN=['一','二','三','四','五','六','七','八','九','十','十一','十二','十三'];

  function readingHeaderHTML(ch,r,data){
    var top=chartTopHTML(ch);
    top=top.replace('命盘 · 四柱总览','命书 · 四柱总览');
    top=top.replace('<section class="paper chart-hero">','<section class="paper chart-hero book-hero">');
    var acts='<div class="chart-actions book-actions"><button type="button" class="btn btn-primary" data-act="toChart">← 回命盘</button><button type="button" class="btn btn-outline" data-act="toInput">重新起盘</button><button type="button" class="btn btn-outline" data-act="print">打印命书</button></div>';
    top=top.replace(/<div class="chart-actions">[\s\S]*?<\/div>\s*<\/section>/,acts+'</section>');
    var selLine='';
    if(data && data.dayun){
      var bits=[];
      if(data.dayun.startYear) bits.push(data.dayun.startYear+'–'+data.dayun.endYear+'年');
      if(data.sel) bits.push(data.sel.year+'年');
      if(data.month) bits.push(mdShort(data.month.startYmd)+'起');
      if(data.day) bits.push(mdShort(data.day.ymd));
      selLine='<span class="book-lead-view">当前查看：'+esc(bits.join(' · '))+'</span>';
    }
    var leadHtml=(r.lead||'').split('。').filter(function(x){return x;}).map(function(x){ return '<span class="lead-line">'+esc(x)+'。</span>'; }).join('');
    var h=[];
    h.push('<section class="paper book-lead" aria-label="直断">');
    h.push('  <div class="book-lead-head"><span class="book-lead-tag">直断</span>'+selLine+'</div>');
    h.push('  <p class="book-lead-text">'+leadHtml+'</p>');
    if(r.hourGlance) h.push('  <p class="book-lead-hour"><span class="book-lead-hour-k">生时</span>'+esc(r.hourGlance)+'</p>');
    h.push('</section>');
    return top+h.join('');
  }

  function quickItemsFrom(r){
    var by={}; (r.sections||[]).forEach(function(s){by[s.id]=s;});
    var out=[];
    function add(id,label,target,fallback){
      var s=by[id]; var text=(s&&s.verdict)||fallback||'';
      if(text) out.push({label:label,text:text,target:target});
    }
    add('overall','总断','overall');
    add('work','事业·钱','work');
    add('family','婚姻·家','marriage');
    add('health','身体','health');
    add('flow','运程','annual');
    add('classics','古法','classics','旺则抑之，弱则扶之。');
    return out;
  }

  function quickHTML(items){
    if(!items||!items.length) return '';
    var cards=items.map(function(x){
      return '<a class="glance-card'+(x.hour?' glance-hour':'')+'" href="#read-'+x.target+'" data-target="'+x.target+'"><span class="glance-k">'+esc(x.label)+'<i>→</i></span><b>'+esc(x.text)+'</b></a>';
    }).join('');
    return '<section class="paper book-glance" aria-label="速览"><div class="glance-head"><div><div class="eyebrow small">一页速读</div><h2>先看这 '+items.length+' 句</h2></div><p>点一条，直接跳到那章。</p></div><div class="glance-grid">'+cards+'</div></section>';
  }

  function buildUnifiedReading(r,ch){
    var old={}; (r.sections||[]).forEach(function(s){old[s.id]=s;});
    var full=null;
    try{ if(window.BaziDetail&&window.BaziDetail.buildDetail) full=window.BaziDetail.buildDetail(ch); }catch(e){ if(window.console) console.error(e); }
    if(!full||!full.sections||!full.sections.length) return {sections:r.sections,quick:quickItemsFrom(r),hourGlance:''};
    var by={}; full.sections.forEach(function(s){by[s.id]=s;});
    var order=['basics','character','home','marriage','children','health','course','work','dayun','annual','action'];
    var all=[];
    if(old.overall) all.push(old.overall);
    order.forEach(function(id){ if(by[id]) all.push(by[id]); });
    full.sections.forEach(function(s){ if(order.indexOf(s.id)<0) all.push(s); });
    if(old.classics) all.push(old.classics);
    all.forEach(function(s,i){ s.no=BOOK_CN[i]||String(i+1); });
    var qby={}; all.forEach(function(s){qby[s.id]=s;});
    var quick=[];
    var tot=(old.overall&&old.overall.verdict)||'';
    if(!full.v21 && by.basics&&by.basics.verdict) tot=(tot?tot+' ':'')+by.basics.verdict;
    if(tot) quick.push({label:'总断',text:tot,target:'overall'});
    [['work','事业·钱'],['marriage','婚姻'],['health','身体'],['annual','流年']].forEach(function(x){
      var q=qby[x[0]]; if(q&&q.verdict) quick.push({label:x[1],text:q.verdict,target:x[0]});
    });
    if(old.classics) quick.push({label:'古法',text:old.classics.verdict||'旺则抑之，弱则扶之。',target:'classics'});
    var hg=full.hourGlance||'';
    if(hg) quick.push({label:'生时',text:hg,target:'basics',hour:true});
    return {sections:all,quick:quick,hourGlance:hg};
  }

  function readingNavHTML(sections){
    var by={}; sections.forEach(function(s){by[s.id]=s;});
    var groups=[['自己',['overall','basics','character']],['家里',['home','marriage','children','health']],['前程',['course','work','dayun','annual']],['落点',['action','classics']]];
    var h='<div class="rn-title">命书目录</div>';
    groups.forEach(function(g){
      var links=[];
      g[1].forEach(function(id){ var s=by[id]; if(s) links.push('<a class="rn-link" href="#read-'+s.id+'" data-target="'+s.id+'"><span class="rn-no">'+s.no+'</span><span>'+esc(s.title)+'</span></a>'); });
      if(links.length) h+='<div class="rn-group-title">'+g[0]+'</div>'+links.join('');
    });
    return h;
  }

  function renderReading(){
    var ch=state.chart; if(!ch) return;
    var data=currentSelData();
    _readingDone=null;
    var r;
    try{ r=R.buildReading(ch,state.sel); }
    catch(err){
      $('readingHeader').innerHTML='';
      $('readingNav').innerHTML='';
      $('readingBody').innerHTML='<div class="paper block"><p>命书生成出错：'+esc(err.message||'')+'</p></div>';
      if(window.console) console.error(err);
      return;
    }
    var merged=buildUnifiedReading(r,ch);
    r.sections=merged.sections; r.hourGlance=merged.hourGlance||'';
    $('readingHeader').innerHTML=readingHeaderHTML(ch,r,data)+quickHTML(merged.quick);
    $('readingNav').innerHTML=readingNavHTML(r.sections);
    var book='<article class="reading-book"><p class="v19-note">本页为传统命理推断，不是科学结论，也不能替代医疗、法律、投资等专业意见。</p>';
    r.sections.forEach(function(s){
      var v=s.verdict? '<div class="sec-verdict"><span class="vmark">断</span><p>'+esc(s.verdict)+'</p></div>' : '';
      book+='<section class="reading-sec" id="read-'+s.id+'"><div class="sec-head"><span class="sec-no">'+s.no+'</span><h2>'+esc(s.title)+'</h2></div><div class="sec-body">'+v+s.html+'</div></section>';
    });
    book+='<div class="book-end"><span></span><b>玄机子平 · 命书</b><span></span></div></article>';
    $('readingBody').innerHTML=book;
    setupReadingSpy();
    _readingDone=state.chart; _readingSig=viewSig();
  }

  function setupReadingSpy(){
    var links=document.querySelectorAll('#readingNav .rn-link');
    if(!links.length) return;
    for(var i=0;i<links.length;i++){
      (function(a){ a.onclick=function(e){ e.preventDefault(); var id=a.getAttribute('data-target'); var t=document.getElementById('read-'+id); if(t){ t.scrollIntoView({behavior:'smooth',block:'start'}); history.replaceState(null,'','#read-'+id); } }; })(links[i]);
    }
    var gl=document.querySelectorAll('.book-glance .glance-card');
    for(var q=0;q<gl.length;q++){
      (function(a){ a.onclick=function(e){ e.preventDefault(); var id=a.getAttribute('data-target'); var t=document.getElementById('read-'+id); if(t){ t.scrollIntoView({behavior:'smooth',block:'start'}); history.replaceState(null,'','#read-'+id); } }; })(gl[q]);
    }
    if(readingObserver){ readingObserver.disconnect(); readingObserver=null; }
    if(typeof IntersectionObserver==='undefined') return;
    readingObserver=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){
          var id=en.target.id.replace('read-','');
          for(var j=0;j<links.length;j++) links[j].classList.toggle('is-active', links[j].getAttribute('data-target')===id);
        }
      });
    },{rootMargin:'-12% 0px -80% 0px',threshold:0});
    var secs=document.querySelectorAll('.reading-sec');
    for(var k=0;k<secs.length;k++) readingObserver.observe(secs[k]);
  }

  // ---------- actions ----------
  function pickMonthForYear(ch,year,preferToday){
    var now=todayParts(), todayStr=todayYmd();
    var months=C.getFlowMonths(year,ch.dayGan);
    var mi=0;
    if(preferToday && year===now.y){ for(var i=0;i<months.length;i++){ if(todayStr>=months[i].startYmd && todayStr<months[i].nextYmd){ mi=i; break; } } }
    return mi;
  }
  function pickDayForMonth(ch,year,mi,preferToday){
    var days=C.getFlowDays(year,mi,ch.dayGan);
    var di=0;
    if(preferToday && year===todayParts().y){ var t=todayYmd(); for(var i=0;i<days.length;i++){ if(days[i].ymd===t){ di=i; break; } } }
    return di;
  }

  function actionYear(ch, year){
    state.sel=makeSelForYear(ch,year);
  }
  function actionMonth(ch, mi){
    state.sel.monthIndex=mi;
    var prefer=(state.sel.year===todayParts().y);
    state.sel.dayIndex=pickDayForMonth(ch,state.sel.year,mi,prefer);
    if(prefer && state.sel.dayIndex>=0){ var days=C.getFlowDays(state.sel.year,mi,ch.dayGan); var t=todayYmd(); if(days[state.sel.dayIndex] && days[state.sel.dayIndex].ymd===t){ state.sel.hourIndex=Math.floor(((todayParts().h+1)%24)/2); } else state.sel.hourIndex=0; } else state.sel.hourIndex=0;
  }
  function actionDay(ch, di){
    state.sel.dayIndex=di;
    var days=C.getFlowDays(state.sel.year,state.sel.monthIndex,ch.dayGan);
    var d=days[di];
    if(d && d.ymd===todayYmd()) state.sel.hourIndex=Math.floor(((todayParts().h+1)%24)/2); else state.sel.hourIndex=0;
  }
  function actionToday(){
    state.sel=defaultSelection(state.chart);
  }

  function onChartClick(e){
    var el=e.target.closest? e.target.closest('[data-act]'):null;
    if(!el) return;
    var act=el.getAttribute('data-act');
    var ch=state.chart; if(!ch) return;
    if(act==='toReading'){ showView('reading'); return; }
    if(act==='toInput'){ showView('input'); return; }
    if(act==='print'){ window.print(); return; }
    if(act==='scroll'){ var tt=document.getElementById(el.getAttribute('data-target')); if(tt) tt.scrollIntoView({behavior:'smooth',block:'start'}); return; }
    if(act==='today'){ actionToday(); renderChart(); return; }
    if(act==='dayun'){ state.sel=selForDayun(ch,+el.getAttribute('data-index'),true); renderChart(); return; }
    if(act==='year'){ actionYear(ch,+el.getAttribute('data-year')); renderChart(); return; }
    if(act==='month'){ actionMonth(ch,+el.getAttribute('data-index')); renderChart(); return; }
    if(act==='day'){ actionDay(ch,+el.getAttribute('data-index')); renderChart(); return; }
    if(act==='hour'){ state.sel.hourIndex=+el.getAttribute('data-index'); renderChart(); return; }
  }

  function onReadingClick(e){
    var el=e.target.closest? e.target.closest('[data-act]'):null;
    if(!el) return;
    var act=el.getAttribute('data-act');
    if(act==='toChart'){ showView('chart'); }
    else if(act==='toInput'){ showView('input'); }
    else if(act==='print'){ window.print(); }
  }

  // ---------- form submit / init ----------
  function generateFromInput(input){
    var chart=chartFromInput(input);
    state.chart=chart; state.sel=defaultSelection(chart); state.input=input;
    try{ localStorage.setItem(LAST_KEY,JSON.stringify(input)); }catch(e){}
    saveRecent(chartLabel(chart), input);
    renderChart();
    showView('chart');
    scheduleReading();
  }

  function handleSubmit(e){
    if(e) e.preventDefault();
    showError('');
    try{
      var input=readFormInput();
      generateFromInput(input);
    }catch(err){
      showError(err.message||'排盘失败，请检查输入。');
      toast(err.message||'请检查输入');
    }
  }

  function bindStatic(){
    var navs=document.querySelectorAll('[data-nav]');
    for(var i=0;i<navs.length;i++){
      navs[i].addEventListener('click',function(e){ e.preventDefault(); showView(this.getAttribute('data-nav')); });
    }
    $('restartBtn').addEventListener('click',function(){ showView('input'); });
    var gbtns=document.querySelectorAll('#genderSeg [data-gender]');
    for(var j=0;j<gbtns.length;j++){ gbtns[j].addEventListener('click',function(){ setGender(this.getAttribute('data-gender')); }); }
    var mtabs=document.querySelectorAll('#modeTabs [data-mode]');
    for(var k=0;k<mtabs.length;k++){ mtabs[k].addEventListener('click',function(){ setMode(this.getAttribute('data-mode')); }); }

    $('solarYear').addEventListener('change',function(){ updateSolarDays(); updateCalPreview(); });
    $('solarMonth').addEventListener('change',function(){ updateSolarDays(); updateCalPreview(); });
    ['solarDay','solarHour','solarMinute'].forEach(function(id){ $(id).addEventListener('change',updateCalPreview); });
    $('lunarYear').addEventListener('change',function(){ updateLunarMeta(); updateCalPreview(); });
    $('lunarMonth').addEventListener('change',function(){ updateLunarMeta(); updateCalPreview(); });
    $('lunarDay').addEventListener('change',updateCalPreview);
    $('lunarHour').addEventListener('change',updateCalPreview);
    $('lunarMinute').addEventListener('change',updateCalPreview);
    $('lunarLeap').addEventListener('change',function(){ if(this.checked){ var lp=leapMonthOf(+$('lunarYear').value); if(lp) $('lunarMonth').value=lp; } updateLunarMeta(); updateCalPreview(); });
    $('citySelect').addEventListener('change',function(){ if(this.value){ applyCityFromSelect(); } updateCalPreview(); });
    ['lngInput','latInput','tzSelect'].forEach(function(id){ $(id).addEventListener('change',updateCalPreview); $(id).addEventListener('input',updateCalPreview); });
    $('useTrueSw').addEventListener('change',updateCalPreview);
    $('chartForm').addEventListener('submit',handleSubmit);
    $('sampleBtn').addEventListener('click',function(){ setDefaults(); showError(''); try{ generateFromInput(readFormInput()); }catch(err){ showError(err.message); } });
    $('recentList').addEventListener('click',function(e){
      var b=e.target.closest? e.target.closest('[data-recent]'):null; if(!b) return;
      var r=recent[+b.getAttribute('data-recent')]; if(!r) return;
      try{ applyInputToForm(r.input); state.chart=chartFromInput(r.input); state.input=r.input; state.sel=defaultSelection(state.chart); renderChart(); showView('chart'); scheduleReading(); }
      catch(err){ toast('这条记录载入失败：'+(err.message||'')); }
    });
    $('view-chart').addEventListener('click',onChartClick);
    $('view-reading').addEventListener('click',onReadingClick);
  }

  function restoreLast(){
    try{
      var raw=localStorage.getItem(LAST_KEY); if(!raw) return;
      var input=JSON.parse(raw); if(!input||!input.mode) return;
      var chart=chartFromInput(input);
      applyInputToForm(input);
      state.chart=chart; state.input=input; state.sel=defaultSelection(chart);
      renderChart();
      var view=''; try{ view=sessionStorage.getItem('xuanji.view')||''; }catch(e){}
      if(view==='chart'||view==='reading') showView(view,{noScroll:true});
      if(view!=='reading') scheduleReading();
    }catch(err){ if(window.console) console.warn('restore last failed',err); }
  }

  function init(){
    buildOptions();
    setDefaults();
    loadRecent(); renderRecent();
    updateTodayPill();
    bindStatic();
    restoreLast();
    if(state.view==='input') showView('input',{noScroll:true});
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
