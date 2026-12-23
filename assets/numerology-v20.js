/* ============================================================
   数字占断 v20 · 玄机子平
   由 numerology.js 的 render() 在每次重算后调用：
     window.NumerologyV20.render(c)
   全部断语由公历生日、四数（年支数/农历月/农历日尾/时支数）、
   主性格、当天公历年的个人年数推出。
   ============================================================ */
(function(){
  'use strict';
  var D = window.BAZI_DATA || {elements:{}};

  var NUM = {
    1:{name:'子',animal:'鼠',elem:'水',yin:'阳中阳'},
    2:{name:'丑',animal:'牛',elem:'水',yin:'阳中阴'},
    3:{name:'寅',animal:'虎',elem:'土',yin:'阳中阳'},
    4:{name:'卯',animal:'兔',elem:'木',yin:'阳中阴'},
    5:{name:'辰',animal:'龙',elem:'木',yin:'阴中阳'},
    6:{name:'巳',animal:'蛇',elem:'火',yin:'阴中阴'},
    7:{name:'午',animal:'马',elem:'火',yin:'阴中阳'},
    8:{name:'未',animal:'羊',elem:'土',yin:'阴中阴'},
    9:{name:'申',animal:'猴',elem:'土',yin:'阴中阳'},
    10:{name:'酉',animal:'鸡',elem:'金',yin:'阴中阴'},
    11:{name:'戌',animal:'狗',elem:'金',yin:'阳中阳'},
    12:{name:'亥',animal:'猪',elem:'水',yin:'阳中阴'}
  };
  var SHENG={木:'火',火:'土',土:'金',金:'水',水:'木'};
  var KE={木:'土',土:'水',水:'火',火:'金',金:'木'};
  var TERMS=[3,8,9];
  var ELEMWORD={木:'心软念旧',火:'性子急、动作快',土:'稳、慢热',金:'爱说、重面子',水:'心细、想得多'};
  var LIFE={
    1:{pos:'领导、创造、自信、独立',neg:'自我、最佳沉迷者',gist:'天生要强，能带头；肯听人把话说完，路会更宽。'},
    2:{pos:'沟通、温和、有耐性',neg:'犹豫不决、优柔寡断',gist:'会倾听、会配合，也容易委屈自己；安全感别全押在别人身上。'},
    3:{pos:'行动、威信、表达',neg:'坏脾气、不专情、任性',gist:'点子快、表达强；别三分钟热度，脾气上来先停一秒。'},
    4:{pos:'策划、知识、聪明、稳定',neg:'单刀直入、犹疑不定、死板',gist:'稳当、可靠，能把事落地；安全感要从自己心里长出来。'},
    5:{pos:'方向、幽默感、自由自在',neg:'固执、猜疑、冲动',gist:'爱自由、会来事；别把摊子铺太大，先收住一样。'},
    6:{pos:'忠诚、远见、财富',neg:'浪费、挑剔',gist:'会照顾人，也会解决问题；别热心过头，先顾好自己。'},
    7:{pos:'人缘、博学',neg:'不体贴、迟缓、冷淡',gist:'爱追问、爱研究，直觉准；先做好手上的事，别只想不问。'},
    8:{pos:'责任、丰足、权力、亲善',neg:'压力、消极、野心',gist:'扛得住大场面，也能挣钱；最怕为了赢，把自己撑坏。'},
    9:{pos:'机会、正直、智慧、爱冒险、洞察力',neg:'寂寞、无原则、贪心',gist:'心软、有人缘、肯帮忙；学会拒绝和收尾，别什么都接。'}
  };
  var INNER={
    1:'外刚内柔，渴望被理解；别一到没把握就先退。',
    2:'要稳定、要安全感，爱分析；想太多时，先做再说。',
    3:'对人对己要求高，想变强；先接受不完美。',
    4:'内心压力大，想往上走；别在安稳和野心之间来回撕。',
    5:'内心独立、想自己说了算；自由也要有边界。',
    6:'心里急、想表达；话到嘴边先过一遍，别图快。',
    7:'爱玩、爱自由，兴趣广；不喜欢被管，但别只顾自己。',
    8:'愿意信人、照顾别人；别把别人的人生背在自己身上。',
    9:'心肠热、想法多，什么都想要；学会取舍。'
  };
  var DAYDESC={1:'低调、聪明、想得深',2:'稳、慢、心细',3:'直接、能扛、话少',4:'有主意、心软、要面子',5:'会来事、坐不住、嘴快',6:'急、热、讲义气',7:'能干、主见强、嘴硬',8:'稳、顾家、闷',9:'敏感、顾家、心细',10:'现实、会算、嘴利',11:'硬、讲义气、要面子',12:'随和、务实、心不定'};
  var PAIR_DETAIL={
    '生':['早年有人扶，环境顺着你；被照顾多了，容易晚熟。','中年有人帮，家和事能互相成全；别把帮助当应该。','晚景有人靠，子女、晚辈合得来；别把担子全压给孩子。'],
    '克':['早年管得紧，长辈压力大；先学会不被吓住。','中年拉扯多，钱和家容易顶在一起；先定规矩。','晚年为子女、晚辈操心；钱和住处早安排。'],
    '比和':['早年像家里人的翻版，好坏都学；先看清再照抄。','中年多靠自己扛，身边人未必顶用；靠手艺和现金流。','晚景冷暖，多半由早年的安排决定；早留退路。'],
    '冲':['早年搬家、换环境多；亲缘聚少离多。','中年变动大：工作、住处、感情都会换；先留后手。','晚年也闲不住；住处、身体、子女往来多变动。']
  };
  var STAGE_SHORT={'生':['早年有人扶','中年有人帮','晚年有人靠'],'克':['早年管得紧','中年拉扯多','晚年多操心'],'比和':['早年随家人','中年自己扛','晚年靠安排'],'冲':['早年多迁徙','中年多变动','晚年闲不住']};
  var STAGE_NAMES=['少年','中年','晚年'];
  var HOUR_RANGE={子:'23:00–01:00',丑:'01:00–03:00',寅:'03:00–05:00',卯:'05:00–07:00',辰:'07:00–09:00',巳:'09:00–11:00',午:'11:00–13:00',未:'13:00–15:00',申:'15:00–17:00',酉:'17:00–19:00',戌:'19:00–21:00',亥:'21:00–23:00'};
  var MONTH_NAME=['','正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','冬月','腊月'];
  var LIUHE={1:2,2:1,3:12,12:3,4:11,11:4,5:10,10:5,6:9,9:6,7:8,8:7};

  /* ---------- 1–9 号性格：正反各 6 条 ---------- */
  var DIG_PRO = {
    1:['有主见：该拍板的时候不躲，说干就干。','要强：不愿落人后，事情交给你能顶住。','肯开创：从零起盘的事你不怕，反而有劲。','重独立：不喜欢被人管着，自己的事自己扛。','有号召力：你一站出来，旁边的人愿意跟。','讲义气：认下的人会护，不轻易翻脸。'],
    2:['会听话：别人话里的意思你听得出来。','有耐性：肯等、肯磨，不急着翻脸。','会配合：放到哪个位置都能接得上。','心细：细处别人没看到，你先看到。','讲和气：不喜欢硬碰，愿意给人留台阶。','感情重：认定的人会长久记着。'],
    3:['脑子快：新点子来得比谁都快。','会表达：三两句能把事说清楚。','行动力强：想到就去做，不等条件齐。','有感染力：你在的场子不容易冷。','重义气：朋友有难你会站出来。','有天分：学一样东西上手上得快。'],
    4:['稳当：交给你的事能从头跟到尾。','有规划：先算步骤再动手，不胡来。','可靠：答应的事会办到。','有耐性：重复的、枯燥的活你扛得住。','会算账：钱和时间的账你心里清楚。','守规矩：该走的程序一步不落。'],
    5:['会来事：什么人说什么话，你拿捏得住。','有灵气：看一遍就会，学东西快。','敢变动：换个地方、换个活法你不怕。','幽默：有你在不闷，会给人台阶下。','见识广：兴趣多，路子也多。','手脚快：机会来了能抢先一步。'],
    6:['热心：见人有难，你忍不住要搭一把。','会照顾：家里人的吃穿冷暖你记得住。','有远见：想的事比眼前多一步。','能扛责任：家里的事最后常落到你身上。','讲忠诚：认下的人，你会一直站在他那边。','会解决：出问题别人慌，你反而能稳下来。'],
    7:['爱追问：不懂的事你会往根上想。','直觉准：说不清为什么，但常常看对。','人缘好：再难相处的人也能跟你说上话。','钻研：下功夫一样东西，能钻出名堂。','有主意：别人怎么说不容易说动你。','看得开：不轻易被表面热闹带走。'],
    8:['扛得住：大事压下来，你不躲。','会挣：知道力气往哪使才有结果。','有担当：摊到你肩上的事你会认。','有格局：看的是整盘账，不争小利。','重情：对帮过你的人记得住。','肯拼：认准的事能下狠力。'],
    9:['心软：见不得人受苦，肯伸手。','有脑子：看得远，能想到别人想不到的。','爱学：什么都愿意接触，眼界宽。','有人缘：跟谁都能搭得上话。','敢闯：机会来了，你不怕试。','识大体：不斤斤计较。']
  };
  var DIG_CON = {
    1:['太自我：容易只从自己出发，听不进反面意见。','好胜：凡事要赢，赢了面子丢了人缘。','没耐性：新鲜劲一过就烦，受不得慢。','不肯低头：错了也硬撑，服软对你比吃苦难。','独断：习惯自己决定，旁人插不上嘴。','强出头：场合不对也要争，容易得罪人。'],
    2:['拿不定主意：前思后想，机会等没了。','容易委屈自己：明明不愿意，也点头答应。','太在意别人怎么看：一句闲话能想半宿。','依赖心重：总想有个稳的人给自己兜底。','敏感多疑：别人无心的话，你会往深处想。','该争不争：该开口的时候不出声，好位置被人先占。'],
    3:['三分钟热度：开头最起劲，后头常收不住。','脾气急：话说出来自己先痛快，人已被你扎到。','好面子：明知错了也要先争一口气。','任性：谁劝都不听，非自己撞一下才认。','爱表现：场合大了容易说满话。','心散：爱好多、想做的多，一样都难做深。'],
    4:['太死板：认准一条路，不肯拐弯。','想太多：没想周全就不敢动手，容易错过时机。','爱担当到压自己：不该你扛的也扛。','认死理：嘴上不服软，心里明明已经动了。','省过头：该花的钱也会犹豫。','慢热：机会来了，你先看很久。'],
    5:['坐不住：一件事做长了就腻。','摊子铺得大：什么都想做，什么都收不了尾。','冲动：想起一出是一出，话和钱都容易花快。','固执：嘴上说无所谓，心里拧得很。','容易多心：这头信一半，那头也防着。','花销大：手松，挣来的留不住。'],
    6:['热心过头：别人的事你全背，累的是自己。','挑剔：对自己人要求高，话也重。','爱操心：一句话能拐三个弯地担心。','舍不得：付出多了就在心里记账。','花钱两头松：对自己省，对家人一要就给。','太怕麻烦别人：有难处也不开口。'],
    7:['只想不做：计划很多，落地的少。','慢半拍：该表态的时候不出声，机会走了才后悔。','偏冷：对最亲的人反倒懒得多说一句。','多疑：心里护着，嘴上先不信。','光挑刺：看得清别人的短，却少说自己。','爱独处：一不顺就关起门来。'],
    8:['压力大：什么都要做最好，先把自己绷断。','要强过头：不让人帮，也不让人看笑话。','控制欲：不放心别人做，只好自己干。','报喜不报忧：苦都往肚里咽。','有时消极：看不到结果就先泄气。','只认成绩：把赢了当成唯一标准。'],
    9:['心太软：别人开口就难拒绝。','什么都想要：摊子大，样样顾不全。','分不清边界：别人的事你也要管。','容易寂寞：帮的人多，说得上心的少。','没长性：走到一半又被新东西拉走。','太信人：容易让亲近的人占便宜。']
  };

  /* ---------- 五行底色（补足用） ---------- */
  var EL_GOOD={
    木:['心软念旧：对人下不去狠手。','脑子转得快：新东西接得住。','能忍：吃亏不马上翻脸。','念旧：一段情能记很久。'],
    火:['性子直：有话当面讲。','动作快：说干就干。','热得快：对人没架子。','精神足：一有劲头就停不下来。'],
    土:['能扛：遇事不躲。','实在：不玩虚的。','有耐性：肯日复一日地做。','能包容：容得下别人。'],
    金:['重面子：做事有分寸。','嘴利：说得出，写得出。','讲义气：答应的事算数。','做事利落：不留尾巴。'],
    水:['心细：别人没看到的你先看到。','想得多：事情能想在前头。','会转弯：不死脑筋。','学得快：接触新东西容易上手。']
  };
  var EL_BAD={
    木:['想得多：没发生的事你先愁一遍。','拿不定：该断的时候断不了。','容易委屈自己：先顾别人。','闷：心里有事不说。'],
    火:['脾气急：一句话就能点着。','耐性短：三分钟热度。','说话冲：伤了人还不知道。','好面子：错了也争。'],
    土:['闷：心里有事不说。','慢：想动的时候已经错过。','犟：认定了不拐弯。','太稳：不敢试新东西。'],
    金:['好强：不肯让人。','话硬：容易伤人。','死要面子：错了也不认。','挑剔：看人不看己。'],
    水:['多虑：小事也能想成大事。','易累：脑子停不下来。','想得多做得少。','容易多心：别人一句话想三遍。']
  };

  var STUDY={
    1:'适合自己定计划、自学为主；别人推着走你反而没劲。',
    2:'适合有人带、有伴一起学；心细有耐性，适合需要记性的东西。',
    3:'课时要短、要能开口和动手；坐着死记硬背你坐不住。',
    4:'适合一步步打基础、按教材来；慢但扎实，最难的东西反而啃得下。',
    5:'适合新东西、要动手实操；换着花样学才不腻。',
    6:'适合按老师教的、有程式的科目；要人盯一盯才不拖。',
    7:'适合钻难一点、需要考的科目；自己琢磨得进去。',
    8:'适合要结果、要证照的路子；给你目标你会拼。',
    9:'适合宽一点、要联想和表达的东西；死板刷题不行。'
  };
  var JOB={
    1:'适合带队、拍板、自己开张；先在小盘子把流程跑通，再独立。',
    2:'适合配合、对接、客户、行政、服务；做幕后的衔接，比单打独斗稳。',
    3:'适合销售、传播、教学、演出、设计等要开口露脸的行当。',
    4:'适合会计、工程、技术、行政、项目管理这类要细、要稳的活。',
    5:'适合市场、贸易、外勤、旅游、餐饮等要跑动、要换花样的活。',
    6:'适合人事、教育、医护、服务、家装等照顾人、解决问题的行当。',
    7:'适合研究、技术、咨询、写作、策划这类要钻、要独立思考的活。',
    8:'适合管理、金融、商业、工程承包等要扛指标、要结果的活。',
    9:'适合公益、教育、文化、艺术、咨询等要见识、要人缘的活。'
  };

  /* ---------- 个人年 1–9 含义 ---------- */
  var YEAR_THEME={
    1:{name:'起势年',def:'新开头、换跑道、立主意，都放在这一年。',line:'该你开口的时候开口，名字要写在明面上。'},
    2:{name:'结缘年',def:'靠合作、配对、人情；一个人硬干，不如找个搭子。',line:'多听，先把事情说开，再定怎么做。'},
    3:{name:'扬声年',def:'要说、要露脸、要交作品，藏着没人看见。',line:'把想法写出来、做出来、发出去。'},
    4:{name:'打底年',def:'把账、把规矩、把身体底子打牢，少冒进。',line:'先清账，把每月的进出一笔笔写出来。'},
    5:{name:'变动年',def:'换位置、换环境、换做法，但先留退路。',line:'该换的住处、该换的岗位，先去看去问。'},
    6:{name:'照顾年',def:'家里的事、别人的事增多，先顾好自己。',line:'把家里的事安排清，别全揽在自己身上。'},
    7:{name:'沉淀年',def:'想得多、学得进，适合进修和把方向想清。',line:'少应酬，多给自己留安静的时辰。'},
    8:{name:'收获年',def:'能见结果、能拿钱、能扛事，压力也一起上来。',line:'该露脸时露脸，把成绩摆到桌面上。'},
    9:{name:'收尾年',def:'旧账要清，该断的断，别新铺摊子。',line:'把旧账本翻出来，钱和人情都清一清。'}
  };

  var YEAR_CHG={
    1:['好胜心上来了，自己拿主意的时候变多。','爱抢先，别人还没说完你就动手。','听不进劝，认准的事九头牛拉不回。','冲劲足，做事比平时快半拍。','好面子，输一局心里会记很久。','爱挑头，场子里不知不觉就成了带头的。'],
    2:['心变软，不大愿意跟人硬碰。','开始等别人的态度，自己拿不定。','话变多，愿意跟人拉家常。','对小事情敏感，一句闲话会放心里。','做事求稳，宁可慢也不冒进。','想找人搭伙，不想一个人扛。'],
    3:['话多，主意冒得快。','火气来得快，一句不合就要争。','爱显摆，想让别人看见你。','行动快，说走就走。','对新鲜事来劲，老事容易烦。','好胜心强，输不得。'],
    4:['收心，想把手上的事了清。','话少了，规矩看得更重。','开始算长远的账。','有点闷，心事不爱说。','固执起来，别人劝不动。','做事慢，反复检查怕出漏。'],
    5:['心野了，坐不住。','想换个地方、换个活法。','嘴快，话容易说过头。','花钱手松，见什么都想试试。','对旧人旧事容易烦。','玩心大，正事容易分神。'],
    6:['心软，看不得身边的人为难。','爱操心，别人的事也要管。','对家里人耐心多了。','挑剔的毛病上来，嫌这嫌那。','陷在人情里，不好意思拒绝。','顾家，但也容易为家事上火。'],
    7:['想得多，想得比平时还深。','有点冷，话少，不想应酬。','钻起牛角尖，自己跟自己较劲。','灵感多，学东西上手快。','对人对事开始挑毛病。','需要一个人静一静，不想被打扰。'],
    8:['责任感上来，能扛重活。','要强劲头足，想争口气。','对钱的事更上心。','压力大，睡不好还硬撑。','不太肯服软，容易跟人硬碰。','想揽权，什么都要自己拍板。'],
    9:['心变软，容易替人着想。','感慨多，容易怀旧。','想停一停，不想再争。','心散，注意力不容易集中。','收心，想断了旧账。','情绪起伏大，容易累。']
  };
  var YEAR_BODY={
    1:['头面、睡眠：心里一急就头疼、上火，别熬到半夜。','筋骨、四肢：动作快，磕碰拉伤会找上你。','肠胃：忙着开新局，饭常常对付。','嗓子、口气：话说得多，咽喉先干。'],
    2:['脾胃、消化：心里存事，胃口就上不来。','腰腹、肾水：想得多睡不好，腰容易酸。','肩颈：久坐不动，这里先发紧。','皮肤、过敏：换季时容易起疹发痒。'],
    3:['心、小肠、血压：火气一上来，心跳就快。','咽喉、口腔、声带：话说多，嗓子先哑。','肝胆、眼睛：憋着不发作，眼睛容易干涩。','皮肤、小伤口：动作急，小磕小碰多。'],
    4:['脾胃、消化：坐着不动，饭后容易犯困。','腰椎、肩背：久坐的账都记在腰上。','皮肤、脾胃：换季吃得杂，消化就慢。','睡眠：睡前脑子停不下来。'],
    5:['肝胆、眼：心野坐不住，眼睛和睡眠先累。','腰、膝、腿：走动多，旧伤容易犯。','肠胃：吃得太杂太急，容易闹肚子。','头面、皮肤：换季容易过敏。'],
    6:['脾胃：操心多，吃饭不规律，胃先抗议。','心、血压：脾气一急，心跳上来。','睡眠：深夜还在替别人想事。','内分泌、皮肤：累过头，脸上先长东西。'],
    7:['肝、胆、神经：想得多、睡得浅，头晕耳鸣。','胃口：闷着不说，也没胃口。','眼、颈椎：低头看书、看手机久。','呼吸、鼻：一冷一热，鼻子先敏感。'],
    8:['心、血压、睡眠：压力顶上来，血压和睡眠最先动。','肩颈、腰椎：硬扛的人这里最僵。','肝、胃：憋着不发作，胃就痛。','头、眼：用脑过度，头昏眼花。'],
    9:['肺、气短：心里憋事，气就不顺。','心、血压：情绪起伏，心跳跟着快。','睡眠：想太多，翻来覆去。','皮肤、肠胃：心一乱，身上就乱。']
  };
  var YEAR_GOOD={
    1:['敢开口，能把主意摆在桌上。','肯动手，开了头再说。','有劲头，压得住的活能接下。','能带头，旁边的人愿意跟。'],
    2:['听得出别人话里的意思。','拉得下脸，愿意找人帮忙。','有耐性，能等。','会配合，搭档舒服。'],
    3:['点子多，说得清。','敢表现，敢拿出去给人看。','行动快，说干就干。','能活跃气氛。'],
    4:['肯打基础，账目清楚。','守规矩，不容易出岔子。','稳，事能落地。','能忍，肯做细活。'],
    5:['会变通，见风使舵快。','路子多，认识的人多。','脑子活，新东西学得快。','敢试，能抓住新机会。'],
    6:['会照顾人，留得住人心。','有耐心，家里的事能理清。','有远见，肯替以后打算。','能解决问题，靠得住。'],
    7:['想得深，能看出别人看不到的。','学得进，适合啃难的东西。','直觉准，先看人再看事。','沉得住气，不跟风。'],
    8:['能扛事，大场面立得住。','目标清，知道往哪使劲。','能挣能管，钱有规划。','讲信用，说了就算数。'],
    9:['心软，肯帮人。','眼界宽，看得远。','愿意学新东西。','有人缘，跟谁都能说上话。']
  };
  var YEAR_BAD={
    1:['急着出头，容易跟人争。','不听劝，容易独断专行。','冲太快，计划少了后手。','好面子，不肯当场认错。'],
    2:['犹豫，机会溜走。','想太多，心里憋闷。','太照顾别人，自己吃亏。','听风就是雨，容易多疑。'],
    3:['三分钟热度，开头热闹收尾难。','嘴快，容易得罪人。','要面子，错了也争。','分心，正事被新鲜事拉走。'],
    4:['太慢，容易错过时机。','太死板，不肯变通。','算得太细，朋友觉得你计较。','闷，有事不开口。'],
    5:['心散，一样都难做深。','冲动，话说满了收不回。','花钱快，存不住。','三心二意，耽误正事。'],
    6:['操心过头，管得太宽。','挑刺，越亲的人越受气。','心太软，不会拒绝。','付出多了放不下，容易怨。'],
    7:['光想不做，计划落空。','疑心重，别人好意也防。','冷，亲近的人觉得你远。','挑毛病，嘴上不让人。'],
    8:['绷太紧，累出病来。','太要强，不肯听劝。','控制欲重，不肯放手。','只看结果，忽略身边的人。'],
    9:['什么都想接，顾不全。','心太软，替人背了不该背的。','心散，做事难有长性。','太信人，容易被人占便宜。']
  };
  var YEAR_DO={
    1:['该你开口的时候开口，把名字写在明面上。','开一件一直想开的新事。','多见新人，路是走出来的。','先做起来，再边做边改。','谈条件要主动，别等别人给。','亲自出手，别只交给别人。'],
    2:['找搭档，把事分一半出去。','多听，先听完再说。','该答应的慢慢答应，多留退路。','跟人讲和，先把话说开。','按住性子，不急着作决定。','能等就再等一等，别催。'],
    3:['把想法写出来、说出来、发出去。','上台、露面、见人，别缩着。','该做的作品拿出来。','多联系老朋友，情分要走动。','当场就做，不要拖。','笑，先热场子，再谈事。'],
    4:['先盘账，把每月进出一笔笔写出。','把身体、体检、作息管起来。','该签的合同、该收的尾办完。','学一门手艺，把底子打厚。','别乱投，守住手上的钱。','按表办事，把时间管起来。'],
    5:['该换的位置、该换的住处，先去看看。','出门走动，别老待在原地。','多认识人，好的机会从人里来。','给账上留出三个月的余粮。','想跳槽就投简历，先留退路。','说出去的话留一半，别把话说满。'],
    6:['把家里的事安排清，先顾家。','该照顾的人照顾到，但别全揽。','把人情账理清，该还的还。','少替别人拿主意。','该休息就休息，别硬撑。','把家收拾干净，心里也会松。'],
    7:['学东西、进修、考证，今年学得进。','少应酬，多给自己留安静。','想清路线再动，不求快。','该收的账、该断的关系，静下来做。','读一点硬书。','相信直觉，但落笔写下来再验。'],
    8:['该露脸时露脸，把成绩摆到桌上。','该争的争，今年扛得住。','把钱盘一遍，账做细。','揽活按能力来，不接空头承诺。','往上走一步，别怕压力。','找能帮你的人，别一个人死扛。'],
    9:['该清的账清了，该断的断。','把旧账本翻出来，钱和人情都要清。','收尾旧项目，不新开局。','该休整就休整。','送走不合适的，给新来的让位。','说话留余地，别争执。']
  };
  var YEAR_AVOID={
    1:['别硬出头跟人对着干。','别赌气辞职、退群。','别签空头支票。','别等别人替你拿主意。'],
    2:['别在这一年做大的决定。','别把心事全憋着。','别信一面之词。','别一味迁就。'],
    3:['别把话说满。','别三分钟热度换方向。','别在人前吵。','别为了面子硬撑。'],
    4:['别随便抵押、借钱。','别赌气。','别嫌慢，别乱改计划。','别闷出病来。'],
    5:['别一次把家搬空。','别乱交押金定金。','别把手里一个退路也断了。','别冲动说分手。'],
    6:['别替人背债、作保。','别在家里翻旧账。','别累到垮才休息。','别替子女全权做主。'],
    7:['别一个人闷到胡思乱想。','别钻牛角尖。','别把该说的话吞了。','别错过该表态的时候。'],
    8:['别拿身体换钱。','别硬争一时之气。','别把家人排在最后。','别一个人包揽全部。'],
    9:['别开新局、下重注。','别赌气断得一干二净。','别在这时借钱给别人。','别拖着不办该办的事。']
  };

  /* ---------- 小工具 ---------- */
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function sumDigits(n){ return String(n).split('').reduce(function(a,b){return a+Number(b);},0); }
  function dr(n){ n=Number(n); while(n>9) n=sumDigits(n); return n; }
  function uniq(a){ var o=[],m={}; a.forEach(function(x){ if(!m[x]){m[x]=1;o.push(x);} }); return o; }
  function fdigits(l){ return (l.firstDigits||[]).filter(function(d){ return d>=1 && d<=9; }); }
  function elOf(n){ return NUM[n]?NUM[n].elem:''; }
  function tcmOf(e){ return D.elements[e]?D.elements[e].tcm:''; }
  function indOf(e){ return D.elements[e]?D.elements[e].industry:''; }
  function take(pool,seed,k){ var out=[]; if(!pool||!pool.length) return out; for(var i=0;i<Math.min(k,pool.length);i++) out.push(pool[(seed+i)%pool.length]); return out; }

  function relKind(a,b){
    if(a===b) return '比和';
    var e1=elOf(a),e2=elOf(b);
    if(e1===e2) return (TERMS.indexOf(a)>=0&&TERMS.indexOf(b)>=0)?'克':'比和';
    if(SHENG[e1]===e2||SHENG[e2]===e1) return '生';
    if(KE[e1]===e2||KE[e2]===e1) return '克';
    return '比和';
  }
  function pairStuff(four){
    var out=[];
    for(var i=0;i<3;i++){
      var a=four[i],b=four[i+1],kind=relKind(a,b),chong=Math.abs(a-b)===6;
      out.push({i:i,a:a,b:b,kind:kind,chong:chong,k:chong?'冲':kind,text:PAIR_DETAIL[chong?'冲':kind][i]});
    }
    return out;
  }
  function countsOf(four){ var c={木:0,火:0,土:0,金:0,水:0}; four.forEach(function(n){ var e=elOf(n); if(e) c[e]=(c[e]||0)+1; }); return c; }
  function yinCount(four){ var c=0; four.forEach(function(n){ if(NUM[n]&&NUM[n].yin.charAt(0)==='阴') c++; }); return c; }

  function prof(c){
    var four=c.four,l=c.life,cnt=countsOf(four);
    var sorted=['木','火','土','金','水'].sort(function(a,b){return cnt[b]-cnt[a];});
    var zeros=sorted.filter(function(e){return cnt[e]===0;});
    var tops=sorted.filter(function(e){return cnt[e]>=2;});
    if(!tops.length) tops=[sorted[0]];
    var lows=zeros.length?zeros:[sorted[sorted.length-1]];
    return {cnt:cnt,sorted:sorted,tops:tops,zeros:zeros,lows:lows,yc:yinCount(four),ps:pairStuff(four)};
  }
  function relDir(a,b){ var e1=elOf(a),e2=elOf(b); if(SHENG[e1]===e2) return '生'; if(KE[e1]===e2) return '克'; if(e1===e2) return '比和'; return ''; }
  function relWord(a,b){
    var ea=elOf(a),eb=elOf(b);
    if(ea===eb) return '同气';
    if(SHENG[ea]===eb) return '相生（'+ea+'生'+eb+'，外面来托你）';
    if(SHENG[eb]===ea) return '反生（'+eb+'生'+ea+'，你付出去的多）';
    if(KE[ea]===eb) return '相克（'+ea+'克'+eb+'，外面压你）';
    if(KE[eb]===ea) return '反克（'+eb+'克'+ea+'，你管得住，累但能拿）';
    return '同气';
  }
  function relAdvice(s){
    if(s.indexOf('同气')>=0) return '同类相加，劲往一处使。';
    if(s.indexOf('反生')>=0) return '外面来生你，有人托底。';
    if(s.indexOf('相生')>=0) return '你往外给的力多，先看回报再投。';
    if(s.indexOf('反克')>=0) return '你压得住场面，累但能拿。';
    return '外面压你，先缩一寸再动。';
  }
  function pairPlain(a,b){
    var ea=elOf(a),eb=elOf(b);
    if(ea===eb) return {k:'same',txt:ea+'与'+eb+'同气'};
    if(SHENG[ea]===eb) return {k:'h2o',txt:ea+'生'+eb};
    if(SHENG[eb]===ea) return {k:'o2h',txt:eb+'生'+ea};
    if(KE[ea]===eb) return {k:'hk',txt:ea+'克'+eb};
    if(KE[eb]===ea) return {k:'ok',txt:eb+'克'+ea};
    return {k:'same',txt:ea+'与'+eb+'同气'};
  }
  function hourAdviceText(r){
    if(r.k==='o2h') return '外面来生时柱：子女、晚景这一头有人托。';
    if(r.k==='h2o') return '时柱生外：你为子女、晚景付出多，先留自己的底。';
    if(r.k==='ok') return '外面克时柱：子女、晚景的事宜守。';
    if(r.k==='hk') return '时柱克外：你压得住晚辈和场面，累但能拿。';
    return '同气相叠：子女、晚景的事同一步调。';
  }
  function nowY(){ return new Date().getFullYear(); }
  function pyOf(c,y){ return dr(c.life.monthRoot + c.life.dayRoot + dr(y)); }
  function gzOf(y){ try{ return Solar.fromYmd(y,6,1).getLunar().getYearInGanZhi(); }catch(e){ return ''; } }
  function collectYears(c,nums,from,span,limit){
    var out=[],start=from||nowY();
    for(var y=start; y<start+span; y++){ if(nums.indexOf(pyOf(c,y))>=0) out.push(y); if(out.length>=limit) break; }
    return out;
  }
  function ylist(a){ return a.length?a.join('、'):'—'; }

  /* 数字/数组 -> 说明文字 */
  function seedDigits(c){
    var l=c.life,out=[],seen={};
    function add(d,src){ if(d>=1&&d<=9&&!seen[d]){ seen[d]=1; out.push({d:d,src:src}); } }
    add(l.root,'主性格 ');
    if(l.firstDigits) l.firstDigits.forEach(function(d){ add(d,'天赋 '); });
    add(l.dayRoot,'内心码 '); add(l.monthRoot,'外心码 ');
    add(dr(c.yearNum),'年数根 '); add(dr(c.monthNum),'月数根 ');
    add(dr(c.dayEff),'日数根 '); add(dr(c.hourNum),'时数根 ');
    return out;
  }
  function collectTraits(c,kind){
    var seeds=seedDigits(c),out=[],seen={},pools=kind==='g'?DIG_PRO:DIG_CON;
    seeds.forEach(function(s){
      pools[s.d].forEach(function(t){
        if(!seen[t]){ seen[t]=1; out.push('<span class="n20-src">'+s.src+s.d+'</span>'+esc(t)); }
      });
    });
    if(out.length<15){
      var ek=['木','火','土','金','水'],ep=kind==='g'?EL_GOOD:EL_BAD;
      for(var i=0;i<3&&out.length<15;i++){
        ek.forEach(function(e){
          ep[e].forEach(function(t){ if(out.length<15&&!seen[t]){ seen[t]=1; out.push('<span class="n20-src">五行 '+e+'</span>'+esc(t)); } });
        });
      }
    }
    return out;
  }

  /* ---------- HTML 零件 ---------- */
  function secV(t){ return '<div class="sec-verdict"><span class="vmark">断</span><p>'+esc(t)+'</p></div>'; }
  function facts(arr){ return '<ul class="plain-list detail-facts">'+arr.map(function(x){ return '<li><b>'+esc(x[0])+'：</b>'+x[1]+'</li>'; }).join('')+'</ul>'; }
  function fact(k,v){ return [k,v]; }
  function ol(arr,cls,raw){ return '<ol class="detail-ol '+(cls||'detail-traits')+'">'+arr.map(function(t){ return '<li>'+(raw?t:esc(t))+'</li>'; }).join('')+'</ol>'; }
  function ul(arr,cls,raw){ return '<ul class="plain-list '+(cls||'detail-health')+'">'+arr.map(function(t){ return '<li>'+(raw?t:esc(t))+'</li>'; }).join('')+'</ul>'; }
  function h4(t){ return '<h4>'+t+'</h4>'; }
  function h5(t){ return '<h5>'+t+'</h5>'; }

  /* ============================================================
     首屏：直断 + 数字速读
     ============================================================ */
  function leadHTML(c){
    var l=c.life,p=prof(c),y=nowY(),py=pyOf(c,y),th=YEAR_THEME[py];
    var t1=LIFE[l.root].gist;
    var fd=fdigits(l);
    var t2='主性格 '+l.root+(fd.length?'，天赋 '+fd.join('·'):'')+'；四数 '+c.four.join('·')+'，'+p.tops.join('、')+'偏旺'+(p.zeros.length?'，缺 '+p.zeros.join('、'):'')+'。';
    var t3='今年 '+y+' 年，个人年 '+py+'（'+th.name+'）：'+th.def;
    return '<section class="paper book-lead" aria-label="数字直断"><div class="book-lead-head"><span class="book-lead-tag">直断</span><span class="book-lead-view">主性格 '+l.root+(fd.length?' · 天赋 '+fd.join('·'):'')+'</span></div>'
      +'<p class="book-lead-text"><span class="lead-line">'+esc(t1)+'</span>'+esc(t2)+esc(t3)+'</p>'
      +'<p class="book-lead-hour"><span class="book-lead-hour-k">生时</span>'+esc(hourLine(c))+'</p></section>';
  }

  function hourLine(c){
    var h=c.hourNum,de=c.dayEff,eh=elOf(h),ed=elOf(de),rel;
    if(SHENG[eh]===ed) rel='时数生日数：孩子愿意帮衬，晚景有人靠。';
    else if(SHENG[ed]===eh) rel='日数生时数：你疼孩子，孩子分你的心。';
    else if(KE[eh]===ed) rel='时数克日数：孩子难管，晚景别替他做主。';
    else if(KE[ed]===eh) rel='日数克时数：你对孩子要求严，晚景要主动放手。';
    else rel='时数与日数同气：孩子像你，脾气也像。';
    return NUM[h].name+'时（'+HOUR_RANGE[NUM[h].name]+'）· 时数 '+h+'（'+NUM[h].name+'·'+eh+'）：'+rel+'这一层看子女，也看晚景。';
  }

  function quickHTML(c,parts){
    var l=c.life,p=prof(c),y=nowY(),py=pyOf(c,y),th=YEAR_THEME[py],cb=currentRun(c);
    var cards=[
      {k:'总断',t:'主性格 '+l.root+' · '+LIFE[l.root].gist,to:'num-self'},
      {k:'事业·钱',t:parts.workV,to:'num-work'},
      {k:'婚姻',t:parts.marriageV,to:'num-marriage'},
      {k:'身体',t:parts.healthV,to:'num-health'},
      {k:'大运',t:cb.ageTxt+' · 行 '+cb.num+' 数（'+th.name+'）',to:'num-dayun'},
      {k:'流年',t:y+' · 个人年 '+py+' · '+th.name,to:'num-annual'},
      {k:'生时',t:NUM[c.hourNum].name+'时 · 时数 '+c.hourNum+'（'+elOf(c.hourNum)+'） ',to:'num-children'}
    ];
    return '<section class="paper book-glance num-glance" aria-label="数字速读"><div class="glance-head"><div><div class="eyebrow small">一页速读</div><h2>先看这 '+cards.length+' 句</h2></div><p>点一条，直接跳到那章。</p></div><div class="glance-grid">'+cards.map(function(x){
      return '<a class="glance-card" href="#'+x.to+'" data-target="'+x.to+'"><span class="glance-k">'+esc(x.k)+'<i>→</i></span><b>'+esc(x.t)+'</b></a>';
    }).join('')+'</div></section>';
  }

  /* ============================================================
     一、数字结果：在原卡片下面补“底盘”
     ============================================================ */
  function resultExtra(c){
    var l=c.life,p=prof(c);
    var digits=String(c.y)+String(c.m).replace(/^(\d)$/,'0$1')+String(c.d).replace(/^(\d)$/,'0$1');
    var parts=digits.split('');
    var fourItems=[
      ['年数 '+c.yearNum,'生年地支序数 '+c.yearNum+'（'+NUM[c.yearNum].name+'·'+NUM[c.yearNum].animal+'·'+elOf(c.yearNum)+'），看父母这一支与早年。'],
      ['月数 '+c.monthNum,'农历 '+c.monthNum+' 月（'+NUM[c.monthNum].name+'·'+NUM[c.monthNum].animal+'·'+elOf(c.monthNum)+'），看母亲这一支与家里。'],
      ['日数 '+c.dayNum+(c.dayNum>12?' → 取尾 '+c.dayEff:''),'农历 '+c.dayNum+' 日'+(c.dayNum>12?'（大于 12，取尾数 '+c.dayEff+'）':'')+'（'+NUM[c.dayEff].name+'·'+NUM[c.dayEff].animal+'·'+elOf(c.dayEff)+'），看自己与婚姻。'],
      ['时数 '+c.hourNum,'出生时辰'+NUM[c.hourNum].name+'（'+HOUR_RANGE[NUM[c.hourNum].name]+'）的序数 '+c.hourNum+'（'+NUM[c.hourNum].name+'·'+NUM[c.hourNum].animal+'·'+elOf(c.hourNum)+'），看子女与晚年。']
    ];
    var items=[];
    items.push(fact('数字来处', parts.join('+')+'＝'+l.chain[0]+(l.chain.length>1?'；'+l.chain[0]+' → '+l.root:'')+'，主性格 '+l.root+'。'));
    fourItems.forEach(function(x){ items.push(fact(x[0], x[1])); });
    items.push(fact('五行配比', '木 '+p.cnt['木']+'、火 '+p.cnt['火']+'、土 '+p.cnt['土']+'、金 '+p.cnt['金']+'、水 '+p.cnt['水']+'；'+p.tops.join('、')+'最旺'+(p.zeros.length?'，缺 '+p.zeros.join('、'):'')+'。'));
    items.push(fact('阴阳', yinCount(c.four)===4?'四数全阴：偏静、慢热、想得多，心事不爱全说。':yinCount(c.four)===0?'四数全阳：直、快、主动，先做后想。':'阴阳都有：能收能放，合计 '+yinCount(c.four)+' 阴 '+ (4-yinCount(c.four))+' 阳。'));
    items.push(fact('相邻三组', p.ps.map(function(q){ return ['年少—青年','青年—中年','中年—晚年'][q.i]+'：'+(q.chong?'六冲（差六位）':q.kind); }).join('；')+'。'));
    return h4('底盘') + facts(items);
  }

  /* ============================================================
     二、性格
     ============================================================ */
  function buildSelf(c){
    var l=c.life,p=prof(c),good=collectTraits(c,'g'),bad=collectTraits(c,'b');
    var yc=p.yc,cnt=p.cnt;
    var items=[];
    items.push(fact('主性格 '+l.root, esc(LIFE[l.root].gist)));
    items.push(fact('长处', esc(LIFE[l.root].pos)+'。'));
    items.push(fact('短处', esc(LIFE[l.root].neg)+'。'));
    var fd=fdigits(l);
    if(fd.length) items.push(fact('天赋数 '+fd.join('·'), fd.map(function(d){ return d+' 号：'+esc(LIFE[d].pos)+'。'; }).join('')));
    items.push(fact('内心码 '+l.dayRoot, esc(INNER[l.dayRoot])));
    items.push(fact('外心码 '+l.monthRoot, esc(LIFE[l.monthRoot].gist)));
    items.push(fact('阴阳', yc===4?'四数全阴：偏静、慢热、想得多，心事不爱全说。':yc===0?'四数全阳：直、快、主动；容易急，先说后想。':'阴阳都有：能收能放，'+yc+' 个阴数、'+(4-yc)+' 个阳数。'));
    var arr='木 '+cnt['木']+'、火 '+cnt['火']+'、土 '+cnt['土']+'、金 '+cnt['金']+'、水 '+cnt['水'];
    var dom=''; Object.keys(cnt).forEach(function(e){ if(cnt[e]>=2) dom+=(dom?'；':'')+e+'多'+ELEMWORD[e]; });
    items.push(fact('五行性子', arr+(dom?'；'+dom:'')+'。'));
    items.push(fact('做事方式', (yc>=3?'先想后做；不爱出风头。':'先做再说；不怕摊开讲。')+(l.root===1||l.root===8?'要强，爱自己拿主意。':'')+(l.root===3||l.root===5?'脑子快，嘴也快。':'')+(l.root===4?'凡事要个准数才安心。':'')));
    items.push(fact('生时这一层', hourLine(c)));
    var v='主性格 '+l.root+'：'+LIFE[l.root].gist;
    var h=secV(v)+facts(items);
    h+='<div class="trait-pair"><div class="trait-col"><h4>优点 · '+good.length+' 条</h4>'+ol(good,'detail-traits detail-good',true)+'</div>'
      +'<div class="trait-col"><h4>缺点 · '+bad.length+' 条</h4>'+ol(bad,'detail-traits detail-bad',true)+'</div></div>';
    return {v:v,html:h};
  }

  /* ============================================================
     三、家里与早年
     ============================================================ */
  function buildFamily(c){
    var l=c.life,p=prof(c),ps=p.ps,yc=p.yc,f=c.four;
    var fy=dr(c.yearNum),my=dr(c.monthNum),fe=elOf(c.yearNum),me=elOf(c.monthNum);
    var items=[];
    items.push(fact('父母这两支', '年数 '+c.yearNum+'（'+NUM[c.yearNum].name+'·'+fe+'）看父亲这一支；月数 '+c.monthNum+'（'+NUM[c.monthNum].name+'·'+me+'）看母亲这一支。'));
    items.push(fact('父亲底色', '年数 '+c.yearNum+' 属'+fe+'：'+ELEMWORD[fe]+'。'+esc(DIG_PRO[fy][0])));
    items.push(fact('母亲底色', '月数 '+c.monthNum+' 属'+me+'：'+ELEMWORD[me]+'。'+esc(DIG_PRO[my][0])));
    var up=relDir(c.monthNum,c.yearNum);
    if(up==='生') items.push(fact('父母助力', '月数生年数：上辈是你的助力，有事可找长辈。'));
    else if(up==='克') items.push(fact('父母助力', '月数克年数：上辈管得紧，路要自己熬。'));
    else items.push(fact('父母助力', '月年同气：亲缘近，像一家人，帮忙和管束一起来。'));
    items.push(fact('父母相处', p.ps[0].text));
    if(yc>=3) items.push(fact('家庭气氛', '阴多：家里话少，事容易藏在心里。'));
    else if(yc===0) items.push(fact('家底气氛', '阳多：家里说话直、办事快，火气也来得快。'));
    else items.push(fact('家庭气氛', '阴阳都有：家里有说有管，气氛不算闷。'));
    items.push(fact('成长轨迹', ps.map(function(q){ return STAGE_NAMES[q.i]+'：'+STAGE_SHORT[q.k][q.i]; }).join('；')+'。'));
    items.push(fact('早年的印记', ps[0].text));
    var hn=c.hourNum;
    items.push(fact('时柱这一层', '时数 '+hn+'（'+NUM[hn].name+'·'+elOf(hn)+'）对年数 '+c.yearNum+'：'+pairPlain(hn,c.yearNum).txt+'；对月数 '+c.monthNum+'：'+pairPlain(hn,c.monthNum).txt+'。父母那一头，晚年怎么走，从这里看。'));
    var h=secV('父母两支：父亲属'+fe+'，母亲属'+me+'；'+(up==='生'?'月生年，上辈有助力。':up==='克'?'月克年，上辈管得紧。':'月年同气，亲缘近，忙也帮。'));
    h+='<div class="trait-pair parent-trait-pair"><div class="trait-col"><h4>父亲 · 优点 5 条</h4>'+ol(DIG_PRO[fy].slice(0,5),'detail-traits detail-good')+'<h4>父亲 · 缺点 5 条</h4>'+ol(DIG_CON[fy].slice(0,5),'detail-traits detail-bad')+'</div>'
      +'<div class="trait-col"><h4>母亲 · 优点 5 条</h4>'+ol(DIG_PRO[my].slice(0,5),'detail-traits detail-good')+'<h4>母亲 · 缺点 5 条</h4>'+ol(DIG_CON[my].slice(0,5),'detail-traits detail-bad')+'</div></div>';
    h+=facts(items);
    return {v:'年数 '+c.yearNum+'（'+fe+'）看父，月数 '+c.monthNum+'（'+me+'）看母；'+(up==='生'?'上辈有助力。':up==='克'?'上辈管得紧。':'亲缘近，忙也帮。'),html:h};
  }

  /* ============================================================
     四、学业·事业·财运
     ============================================================ */
  function moneyInfo(c,p){
    var n=c.four,outer=[n[0],n[3]],inner=[n[1],n[2]],shengIn=false,keOut=false;
    outer.forEach(function(o){ inner.forEach(function(ii){ if(SHENG[elOf(o)]===elOf(ii)) shengIn=true; }); });
    inner.forEach(function(ii){ outer.forEach(function(o){ if(KE[elOf(ii)]===elOf(o)) keOut=true; }); });
    var name,tone;
    if(shengIn&&keOut){ name='中上'; tone='外生内 + 内克外：有人送机会，你也有本事接，钱路活。'; }
    else if(shengIn){ name='中上'; tone='外生内：有贵人和平台送机会，靠你自己接住。'; }
    else if(keOut){ name='中等'; tone='内克外：靠硬本事和手艺挣辛苦钱。'; }
    else { name='中等偏稳'; tone='靠稳定工资和正业收入，不押投机。'; }
    return {shengIn:shengIn,keOut:keOut,name:name,tone:tone};
  }

  function buildWork(c){
    var l=c.life,p=prof(c),n=c.four,now=nowY(),ps=p.ps;
    var mi=moneyInfo(c,p);
    var wq=uniq(n.filter(function(x){ return x===1||x===2||x===12; }));
    var wq2=uniq(n.filter(function(x){ return x===6||x===7||x===8; }));
    var sc=ps.filter(function(q){return q.kind==='生';}).length,kc=ps.filter(function(q){return q.kind==='克';}).length;
    var items=[];
    if(wq.length) items.push(fact('学业星', '四数见 '+wq.join('、')+'：有学业星，记性好，适合读书、考证、走专业路线。'));
    else if(wq2.length) items.push(fact('学业星', '四数见 '+wq2.join('、')+'：后天文曲水，脑子活、学得进，适合靠一门专业吃饭。'));
    else items.push(fact('学业星', '学业星不显：靠动手、实务和作品更出彩，死读书反而吃亏。'));
    items.push(fact('读书方式', STUDY[l.root]||''));
    var fdw=fdigits(l);
    items.push(fact('天赋数', (fdw.length?fdw.map(function(d){return d+' 号 '+LIFE[d].pos;}).join('；'):'无独立天赋数，按主性格看')+'。'));
    var inds=[]; p.tops.forEach(function(e){ if(D.elements[e]) D.elements[e].industry.split('、').forEach(function(x){ if(inds.indexOf(x)<0) inds.push(x); }); });
    if(p.lows.length) p.lows.forEach(function(e){ if(D.elements[e]) D.elements[e].industry.split('、').slice(0,2).forEach(function(x){ if(inds.indexOf(x)<0) inds.push(x); }); });
    items.push(fact('适合的行业', (p.tops.join('、')+'旺：')+(inds.slice(0,10).join('、')||'靠一门实打实的本事')+'。'));
    items.push(fact('岗位路子', JOB[l.root]||''));
    var hn=c.hourNum,he=elOf(hn),hd=D.elements[he]||{};
    items.push(fact('时数看晚景', '时数 '+hn+'（'+NUM[hn].name+'·'+he+'）：晚年落到'+((hd.industry||'').split('、').slice(0,3).join('、')||'实打实的手艺')+'这一路；'+esc(DIG_PRO[dr(hn)][0])));
    items.push(fact('打工还是自己干', (sc>=2?'相生组多：有平台带、有搭档帮，先靠平台把本事练硬，再谈单干。':kc>=2?'相克组多：合作容易顶，先在大平台学流程，别急着跟人合伙。':'有生有克：先打工学全套，再小的单干。')));
    items.push(fact('财富层次', mi.name+'。'+mi.tone));
    items.push(fact('正财 / 偏财', (mi.shengIn?'有外路财，偏财靠项目、客户与副业；':mi.keOut?'靠本事挣硬钱、手艺钱；':'正财为主，工资和稳收入最靠得住；')+(mi.keOut?'正财是底，偏财是加菜，别倒过来。':'偏财别押重注，稳字当头。')));
    items.push(fact('钱留不留得住', (l.root===5||l.root===3||l.root===9?'手松：收入起来就要先划走三成，别等花剩了才存。':l.root===4||l.root===8?'会算账的人；大额投出前，先睡一晚再看。':'钱花在家人、朋友身上多；替人垫钱要先说清。')));
    items.push(fact('升职 / 起势年', ylist(collectYears(c,[1,8],now,20,5))+'（个人年 1、8 的年里，开口要位子、拿项目最顺）。'));
    items.push(fact('转行 / 换环境年', ylist(collectYears(c,[5],now,20,4))+'（个人年 5 是变动年，想跳槽、换城市可在这几年动）。'));
    items.push(fact('考试 / 进修年', ylist(collectYears(c,[3,4],now,20,5))+'（个人年 3、4 的年里学得进、考得出）。'));
    items.push(fact('贵人 / 合作年', ylist(collectYears(c,[2,6],now,20,5))+'（个人年 2、6 的年里，有人愿意搭把手）。'));
    items.push(fact('收尾 / 守成年', ylist(collectYears(c,[7,9],now,20,4))+'（个人年 7、9，不新开局，清旧账、收尾）。'));
    if(kc>=2) items.push(fact('口舌', '相克组 '+kc+' 组：口头承诺少答应，账先写下来；跟人闹翻多半在钱上。'));
    else if(sc>=2) items.push(fact('贵人', '相生组 '+sc+' 组：人愿意帮你，前提是你先开口。'));
    var v='学业：'+(wq.length?'有学业星，适合考证、走专业。':wq2.length?'后天文曲水，靠专业吃饭。':'靠手艺与作品。')+'事业：'+(JOB[l.root]||'')+' 财富：'+mi.name+'。';
    return {v:'财富'+mi.name+'：'+mi.tone+' 行业看'+p.tops.join('、')+'。',html:secV(v)+facts(items)};
  }

  /* ============================================================
     五、婚姻
     ============================================================ */
  function taohuaMonths(c){
    var de=c.dayEff,ed=elOf(de),out=[];
    for(var m=1;m<=12;m++){ if(LIUHE[m]===de||SHENG[elOf(m)]===ed) out.push(m); }
    return out;
  }
  function badMonths(c){
    var de=c.dayEff,ed=elOf(de),out=[];
    for(var m=1;m<=12;m++){ if(m!==de&&KE[elOf(m)]===ed) out.push(m); }
    return out;
  }
  function mlist(a){ return a.map(function(m){return MONTH_NAME[m];}).join('、'); }

  function buildMarriage(c){
    var l=c.life,p=prof(c),ps=p.ps,p1=ps[1],n=c.four,yc=p.yc,now=nowY();
    var kindtxt=p1.kind==='生'?'能互相成全':p1.kind==='克'?'容易为钱、家事拉扯':p1.chong?'聚少离多或硬碰硬':'同频，也都要强';
    var tmonths=taohuaMonths(c),bm=badMonths(c);
    var ty=collectYears(c,[2,6],now,20,6),by=collectYears(c,[5,7],now,20,6);
    var nowpy=pyOf(c,now);
    var items=[];
    items.push(fact('婚恋走势', kindtxt+'。'+(p1.kind==='克'?'先定规矩，再讲情分。':p1.kind==='生'?'别把帮忙当应该。':'谁也别想压谁一头。')));
    items.push(fact('配偶性子', '日数 '+c.dayEff+'（'+NUM[c.dayEff].name+'·'+elOf(c.dayEff)+'）：'+DAYDESC[c.dayEff]+'。'+esc(DIG_PRO[dr(c.dayEff)][0])+' '+esc(DIG_PRO[dr(c.dayEff)][1])));
    if(yc===4) items.push(fact('阴阳配', '四数全阴：慢热、被动，想得多；宜找阳数多、能主动的人。'));
    else if(yc===0) items.push(fact('阴阳配', '四数全阳：直、快、主动；宜找阴数多、能接住你脾气的人。'));
    else if(yc>=3) items.push(fact('阴阳配', '阴多阳少：偏静、想得多；对方要多给一点确定感。'));
    else items.push(fact('阴阳配', '阳多阴少：主动、敢说；别把“我是为你好”挂在嘴上。'));
    if(p1.chong) items.push(fact('六冲', '月—日 六冲：意见容易对撞、聚少离多；少硬碰，多商量。'));
    if(p1.kind==='克') items.push(fact('相处关键', '这一组相克：钱和家容易顶在一起；先谈权责，再谈感情。'));
    items.push(fact('适婚倾向', yc>=3?'适合成熟、稳定、能拿主意的人；别被一时热闹带走。':'适合直来直去、能一起做事的人；拖久了反而冷。'));
    var hn=c.hourNum,hr=pairPlain(hn,c.dayEff);
    var ha=hr.k==='same'?'脾气相近，晚来互相照应。':hr.k==='o2h'?'日数生时数：对方照顾你多，晚年你享他的福。':hr.k==='h2o'?'时数生日数：你照顾对方多，晚年你更像主心骨。':hr.k==='hk'?'时数克日数：你管着对方，晚年要把话放软。':'日数克时数：对方管着你，晚年多让一步。';
    items.push(fact('婚后晚景', '时数 '+hn+'（'+NUM[hn].name+'·'+elOf(hn)+'）对日数 '+c.dayEff+'：'+hr.txt+'。'+ha));
    items.push(fact('今年感情位', now+' 年个人年 '+nowpy+'（'+YEAR_THEME[nowpy].name+'）：'+(nowpy===2||nowpy===6?'有花有缘，先把人看清。':nowpy===9?'旧账收尾年：该断的断、该定的定。':'不是桃花年，先把自己的事办好。')));
    items.push(fact('桃花年', ylist(ty)+'（个人年 2、6 的年：最容易遇到人、有人介绍）。'));
    if(ty.length){
      var lines=ty.slice(0,4).map(function(y){ return y+'（个人年 '+pyOf(c,y)+'）：农历 '+mlist(tmonths); }).join('；');
      items.push(fact('每年桃花旺月', lines+'。月数生日数或六合的月份，人缘最热。'));
    } else items.push(fact('每年桃花旺月', '未来二十年没有强的桃花年，把重心放在自己身上。'));
    items.push(fact('烂桃花年', ylist(by)+'（个人年 5、7：认识的人多而杂，或是自己想得多；慢一点看清楚）。'));
    if(bm.length) items.push(fact('烂桃花月', '农历 '+mlist(bm)+'（月数克日数）：这些月份传来的热闹，先别急着信。'));
    if(ty.length) items.push(fact('先看后定', ty.slice(0,2).map(function(y){ return y+' 年最旺的月份在农历 '+mlist(tmonths); }).join('；')+'；定了再看合不合，不急着把话说满。'));
    var v=p1.kind==='克'?'月数克日数：钱和家事容易顶在一起；先立规矩，再谈情分。':p1.kind==='生'?'月数生日数：能互相成全，别把帮忙当应该。':p1.chong?'月日六冲：聚少离多，别硬碰。':'月日同气：同频，也都要强。';
    return {v:v,html:secV(v)+facts(items)};
  }

  /* ============================================================
     六、子女
     ============================================================ */
  function buildChildren(c){
    var n=c.four,h=n[3],de=n[2],eh=elOf(h),ed=elOf(de);
    var rel,relShort;
    if(KE[eh]===ed){ rel='时克日：孩子难管，容易顶嘴；少压，多讲理。'; relShort='孩子难管，少压。'; }
    else if(KE[ed]===eh){ rel='日克时：孩子怕你、听你的；别管太严。'; relShort='孩子听你的，别管太严。'; }
    else if(SHENG[eh]===ed){ rel='时生日：孩子孝顺，愿意帮你。'; relShort='孩子孝顺，愿帮你。'; }
    else if(SHENG[ed]===eh){ rel='日生时：你疼孩子，孩子有出息。'; relShort='你疼孩子，孩子有出息。'; }
    else if(h===de){ rel='日时同数：孩子像你，脾气一个样。'; relShort='孩子像你，脾气一个样。'; }
    else { rel='日时同气：孩子跟你合得来。'; relShort='孩子跟你合得来。'; }
    var hd=D.elements[eh]||{};
    var items=[];
    items.push(fact('子女缘', rel));
    items.push(fact('子女几个', (relShort.indexOf('难管')>=0?'1–2 个：管得费心，缘不浅。':h===de?'1–2 个：缘分厚，脾气像你。':'1–2 个：贵精不贵多，晚来能帮上忙。')));
    items.push(fact('子女性情', '时数 '+h+'（'+NUM[h].name+'·'+eh+'）：'+DAYDESC[h]+'。'+esc(DIG_PRO[dr(h)][0])+' '+esc(DIG_PRO[dr(h)][1])));
    items.push(fact('子女身体', '时数属'+eh+'：'+(hd.tcm||'—')+'要多留意；换季、作息乱时先看小信号，别乱补。'));
    items.push(fact('孩子的出路', '时数属'+eh+'：'+((hd.industry||'').split('、').slice(0,4).join('、')||'靠一门实打实的本事')+'。'+esc((hd.note||'').split('；')[0])+'。'));
    items.push(fact('你和孩子', (KE[ed]===eh||KE[eh]===ed?'容易顶：你一句他一句。先把话听完，再定规矩。':'能说上话：你肯听，他肯讲；别替他做主。')));
    if(Math.abs(h-de)===6) items.push(fact('聚散', '日—时 六冲：孩子容易往外走、离你远；长大了放手。'));
    items.push(fact('添丁 / 关键年', ylist(collectYears(c,[6,3],nowY(),18,5))+'（个人年 6、3 的年，子女的事多、添丁添口的机会大）。'));
    var v=relShort;
    return {v:v,html:secV(v)+facts(items)};
  }

  /* ============================================================
     七、身体
     ============================================================ */
  var H_GOOD={木:'肝胆清爽、筋骨有劲，累了恢复得快。',火:'心气足、手脚暖，人看着有精神。',土:'脾胃能纳、扛饿扛累，底子厚。',金:'肺气顺、皮肤有油光，说话有底气。',水:'肾气足、耐熬，脑子转得清楚。'};
  var H_OVER={木:'肝火旺：眼干、头胀、筋骨僵，睡不踏实。',火:'心火旺：心浮气躁、血压上来、夜里睡不实。',土:'土太重：吃得杂、脾胃发沉，人容易发懒。',金:'金太硬：说话冲、喉咙干、皮肤起燥。',水:'水太多：想得深、睡不沉，腰膝发凉。'};
  var H_LOW={木:'肝、筋、眼先累：熬夜就显出来。',火:'手脚凉、心气不足：一动就乏。',土:'胃口差、消化慢：吃一点就胀。',金:'咳嗽、鼻子、皮肤先过敏。',水:'腰酸、耳鸣、睡不沉：精力续不上。'};

  function buildHealth(c){
    var l=c.life,p=prof(c),cnt=p.cnt,ps=p.ps,n=c.four;
    var tops=p.tops,lows=p.zeros.length?p.zeros:p.lows;
    var sg=[],sb=[],fg=[],fb=[],mg=[],mb=[];
    tops.forEach(function(e){ sg.push(H_GOOD[e]); });
    if(p.yc===4) sg.push('阴多静：心思细、坐得住，静养的路子对你更管用。');
    if(p.yc===0) sg.push('阳多动：底子热、循环快，动一动反而睡得好。');
    lows.forEach(function(e){ sb.push('缺'+e+'：'+H_LOW[e]); });
    tops.forEach(function(e){ sb.push(e+'过旺：'+H_OVER[e]); });
    var ke=ps.filter(function(q){return q.kind==='克';});
    if(ke.length) sb.push('相克处：'+ke.map(function(q){ var qa=elOf(q.a),qb=elOf(q.b); return STAGE_NAMES[q.i]+' '+(qa===qb?qa+'遇'+qb+'（同气带刑）':qa+'克'+qb); }).join('；')+'；受克的那一块最容易累。');
    if(n.indexOf(3)>=0||n.indexOf(8)>=0||n.indexOf(11)>=0) sb.push('外伤留意：四数见 3／8／11，按书属手术、外伤标志；运动、开车、动刀多留神。');
    if(cnt['火']>=2) sb.push('火多：急、容易上火，睡眠和血压要多看。');
    if(cnt['水']>=2) sb.push('水多：想得多、易累，腰肾、睡眠要多看。');
    if(cnt['木']>=2) sb.push('木多：心软、思虑多，肝、眼、筋、神经要多看。');
    if(cnt['土']>=2) sb.push('土多：能扛也爱闷，脾胃、消化要多看。');
    if(cnt['金']>=2) sb.push('金多：说话直、要强，肺、鼻、皮肤要多看。');
    var fe=elOf(c.yearNum),me=elOf(c.monthNum);
    var hn=c.hourNum,he=elOf(hn);
    function parentSet(num,el,tag,g,b){
      if(lows.indexOf(el)>=0){ b.push(tag+' '+num+' 属'+el+'（偏弱）：'+H_LOW[el]); return; }
      g.push(tag+' '+num+' 属'+el+'：'+H_GOOD[el]);
      b.push(tag+' '+num+' 属'+el+(tops.indexOf(el)>=0?'（偏旺）：':'（过头时）：')+H_OVER[el]);
    }
    parentSet(c.yearNum,fe,'年数',fg,fb);
    parentSet(c.monthNum,me,'月数',mg,mb);
    // 同一句不重复说；去掉来源前缀后一样就算重复
    function uniqTxt(a){
      var seen={},o=[];
      a.forEach(function(s){ var k=String(s).replace(/^[^：]{1,26}：/,''); if(!seen[k]){seen[k]=1;o.push(s);} });
      return o;
    }
    sg=uniqTxt(sg); sb=uniqTxt(sb); fg=uniqTxt(fg); fb=uniqTxt(fb); mg=uniqTxt(mg); mb=uniqTxt(mb);
    var heTop=tops.indexOf(he)>=0, heLow=lows.indexOf(he)>=0;
    var hourTip=heTop?'这一头底子厚，'+tcmOf(he)+'要省着用。':heLow?'这一头偏弱，'+tcmOf(he)+'最先累，晚运少硬扛。':'不旺不弱，'+tcmOf(he)+'靠平时养。';
    var hourLine='时数 '+hn+'（'+NUM[hn].name+'·'+he+'）看晚运：'+hourTip;
    if(heLow) sb.push(hourLine); else sg.push(hourLine);
    var h=secV('偏旺 '+tops.join('、')+(lows.length?'；偏弱 '+lows.join('、'):'')+'。'+(tops.length&&lows.length?tcmOf(tops[0]).split('、').slice(0,2).join('、')+'最先绷，'+tcmOf(lows[0]).split('、').slice(0,2).join('、')+'先受累。':''));
    h+=facts([['五行配比','木 '+cnt['木']+'、火 '+cnt['火']+'、土 '+cnt['土']+'、金 '+cnt['金']+'、水 '+cnt['水']+'。'],['自查年',ylist(collectYears(c,[4,7],nowY(),18,5))+'（个人年 4、7：打底、沉淀，最容易把身体透支）。']]);
    h+=h4('自己 · 好 '+sg.length+' 条')+ul(sg,'detail-health');
    h+=h4('自己 · 坏 '+sb.length+' 条')+ul(sb,'detail-health');
    h+=h4('父亲 · 好 '+fg.length+' 条')+ul(fg,'detail-health')+h4('父亲 · 坏 '+fb.length+' 条')+ul(fb,'detail-health');
    h+=h4('母亲 · 好 '+mg.length+' 条')+ul(mg,'detail-health')+h4('母亲 · 坏 '+mb.length+' 条')+ul(mb,'detail-health');
    h+='<p class="n20-foot">以上是按四数五行取象的传统说法，不是医学判断；有症状先看医生。</p>';
    var v='偏旺 '+tops.join('、')+(lows.length?'；偏弱 '+lows.join('、'):'')+'。'+tcmOf(tops[0]).split('、').slice(0,2).join('、')+'要防过劳。';
    return {v:v,html:h};
  }

  /* ============================================================
     八、四邻与人缘
     ============================================================ */
  function buildNeighbor(c){
    var p=prof(c),ps=p.ps,sc=ps.filter(function(q){return q.kind==='生';}).length,kc=ps.filter(function(q){return q.kind==='克';}).length;
    var l=c.life,low=p.lows[0],top=p.tops[0];
    var items=[];
    items.push(fact('人缘', sc>=2?'相生组多：有人帮，也容易遇到贵人。':kc>=2?'相克组多：相处多磨合，别把话说死。':'有生有克：看人，也看你怎么相处。'));
    ps.forEach(function(q){ items.push(fact(STAGE_NAMES[q.i]+'四邻', q.text)); });
    if(ps.some(function(q){return q.chong;})) items.push(fact('冲位', '四数里有差六位的相冲：一处不合，牵一串；话说三分，留七分。'));
    items.push(fact('同辈', '年—月这一组'+ps[0].kind+'：同辈之间，'+(ps[0].kind==='生'?'有人带：别忘了回礼。':ps[0].kind==='克'?'容易争：先把数算清。':'有来有往。')));
    items.push(fact('上司与长辈', '月—日这一组'+ps[1].kind+'：'+(ps[1].kind==='生'?'遇事可找长辈撑一把。':ps[1].kind==='克'?'别硬顶，先把事做好。':'各走各的，面子上过得去。')));
    items.push(fact('下辈与搭子', '日—时这一组'+ps[2].kind+'：'+(ps[2].kind==='生'?'你带人，人也记你的好。':ps[2].kind==='克'?'你对晚辈要求高，别太严。':'合得来，平处。')));
    items.push(fact('该多来往的', '多跟五行属'+low+'的人来往；多往'+ (D.elements[low]?D.elements[low].dir:'')+'走动，穿'+ (D.elements[low]?D.elements[low].colorName:'')+'。'));
    items.push(fact('要少凑的近', '土重＋'+top+'旺的人容易跟你顶；不是不能处，先说规矩。'));
    items.push(fact('开口的分寸', p.yc>=3?'话少的人：心里有数，先想好再说。':'话直的人：好意也易伤人，先停一秒。'));
    var hn=c.hourNum;
    items.push(fact('时柱晚景', '时数 '+hn+'（'+NUM[hn].name+'·'+elOf(hn)+'）对年数 '+c.yearNum+'：'+pairPlain(hn,c.yearNum).txt+'；对月数 '+c.monthNum+'：'+pairPlain(hn,c.monthNum).txt+'；对日数 '+c.dayEff+'：'+pairPlain(hn,c.dayEff).txt+'。晚年与谁近，从这里看。'));
    var v=sc>=2?'身边能借到力。':kc>=2?'人缘要经营，别硬碰。':'有帮有磨，正常。';
    return {v:v,html:secV(v)+facts(items)};
  }

  /* ============================================================
     九、大运（九年一换）
     ============================================================ */
  function runList(c){
    var out=[],nowA=nowY()-c.y+1;
    for(var i=0;i<12;i++){
      var s=i*9+1,e=Math.min(i*9+9,100);
      if(s>100) break;
      out.push({i:i,s:s,e:e,sy:c.y+s-1,ey:c.y+e-1,num:(i%9)+1,cur:(nowA>=s&&nowA<=e)});
    }
    return out;
  }
  function currentRun(c){
    var rl=runList(c),cur=null;
    rl.forEach(function(r){ if(r.cur) cur=r; });
    if(!cur) cur=rl[rl.length-1];
    return {run:cur,ageTxt:cur.s===cur.e?(cur.s+'岁'):(cur.s+'–'+cur.e+'岁'),num:cur.num};
  }

  function buildDayun(c){
    var rl=runList(c),l=c.life,root=l.root;
    var h='<div class="d19-legend">数字大运：九年一换，从虚岁 1 岁起行 1 数，顺行走满九九八十一数，再接 1–9。每一步单写：行运数、性格变化 3 条、身体情况 2 条、行动与思维优劣（每人 6 条）、宜什么忌什么（最多 5 条）。</div>';
    rl.forEach(function(r){
      var num=r.num,th=YEAR_THEME[num];
      var chg=take(YEAR_CHG[num],r.i+root,3);
      var body=take(YEAR_BODY[num],r.i+root,2);
      var good=take(YEAR_GOOD[num],r.i+root,3),bad=take(YEAR_BAD[num],r.i+root,3);
      var dos=take(YEAR_DO[num],r.i+root,3),av=take(YEAR_AVOID[num],r.i+root,2);
      var rel=relWord(num,root);
      var hrel=pairPlain(c.hourNum,num);
      var lede=r.s+'–'+r.e+'岁（'+r.sy+'–'+r.ey+'），第 '+(r.i+1)+' 步，行 '+num+' 数（'+th.name+'）：'+th.def+' 行运数 '+num+'（'+elOf(num)+'）对主性格 '+root+'（'+elOf(root)+'）：'+rel+'。时数 '+c.hourNum+'（'+elOf(c.hourNum)+'）对行运数 '+num+'：'+hrel.txt+'。'+hourAdviceText(hrel);
      var hh='';
      hh+='<details class="detail-run d19-run n20-run"'+(r.cur?' open':'')+' data-run="'+(r.i+1)+'">';
      hh+='<summary><span class="dr-age">'+r.s+'–'+r.e+'岁 <i class="dr-yrs">'+r.sy+'–'+r.ey+'</i></span><span class="dr-gz">行 '+num+' 数</span><span class="dr-god">第 '+(r.i+1)+' 步 · '+th.name+'</span></summary>';
      hh+='<div class="detail-runbody d19-body">';
      hh+='<p class="d19-lede">'+esc(lede)+'</p>';
      hh+='<div class="d19-pair"><div class="d19-col">'+h5('性格变化 · '+chg.length+' 条')+ol(chg,'detail-traits detail-change')+'</div>';
      hh+='<div class="d19-col">'+h5('身体情况 · '+body.length+' 条')+ul(body,'detail-health')+'</div></div>';
      hh+='<div class="detail-adv-block">'+h5('行动与思维优劣')+'<ul class="plain-list detail-adv">';
      good.forEach(function(t){ hh+='<li><b>优</b> '+esc(t)+'</li>'; });
      bad.forEach(function(t){ hh+='<li><b>劣</b> '+esc(t)+'</li>'; });
      hh+='</ul></div>';
      hh+='<div class="detail-adv-block">'+h5('适宜与忌讳')+'<ul class="plain-list detail-adv">';
      dos.forEach(function(t){ hh+='<li><b>宜</b> '+esc(t)+'</li>'; });
      av.forEach(function(t){ hh+='<li><b>忌</b> '+esc(t)+'</li>'; });
      hh+='</ul></div></div></details>';
      h+=hh;
    });
    var cb=currentRun(c);
    var v='当前 '+cb.ageTxt+'：行 '+cb.num+' 数（'+YEAR_THEME[cb.num].name+'）。'+ (cb.num===1?'起势':cb.num===2?'结缘':cb.num===3?'扬声':cb.num===4?'打底':cb.num===5?'变动':cb.num===6?'照顾':cb.num===7?'沉淀':cb.num===8?'收获':'收尾') +'年，'+YEAR_THEME[cb.num].def;
    return {v:v,html:secV(v)+h};
  }

  /* ============================================================
     十、流年（100 年逐年）
     ============================================================ */
  function buildAnnual(c){
    var rl=runList(c),now=nowY(),l=c.life,root=l.root;
    var h='<div class="d19-legend">从出生到 100 岁，共 100 年逐岁单排。个人年数 = 生日月根 + 日根 + 当年年份数字根，加到一位；1–9 每年一轮。每一年：个人年数、年龄、性格变化 3 条、身体情况 2 条、行动与思维优劣 6 条、宜忌 5 条。点开年份看全文。</div>';
    rl.forEach(function(r){
      var block='<details class="detail-run detail-yeargroup d19-yeargroup"'+(r.cur?' open':'')+'><summary><span class="dr-age">'+r.s+'–'+r.e+'岁 <i class="dr-yrs">'+r.sy+'–'+r.ey+'</i></span><span class="dr-god">行 '+r.num+' 数 · '+YEAR_THEME[r.num].name+'</span></summary><div class="detail-runbody d19-years">';
      for(var y=r.sy;y<=r.ey;y++){
        var py=pyOf(c,y),th=YEAR_THEME[py],age=y-c.y+1;
        var gz=gzOf(y);
        var chg=take(YEAR_CHG[py],y,3),body=take(YEAR_BODY[py],y,2);
        var good=take(YEAR_GOOD[py],y,3),bad=take(YEAR_BAD[py],y,3);
        var dos=take(YEAR_DO[py],y,3),av=take(YEAR_AVOID[py],y,2);
        var rel=relWord(py,root);
        var hrel=pairPlain(c.hourNum,py);
        var lede=y+(gz?' '+gz:'')+'，'+(age)+'岁，个人年 '+py+'（'+th.name+'）：'+th.def+' 与主性格 '+root+'：'+rel+'。时数 '+c.hourNum+'（'+elOf(c.hourNum)+'）对个人年 '+py+'：'+hrel.txt+'。'+hourAdviceText(hrel);
        block+='<details class="detail-year d19-year n20-year" data-year="'+y+'"'+(y===now?' open':'')+'>';
        block+='<summary><span class="dy-year">'+y+'</span><span class="dy-gz">'+(gz||'')+'</span><span class="dy-god">个人年 '+py+' · '+th.name+'</span>'+(y===now?'<span class="dy-now">今年</span>':'')+'</summary>';
        block+='<div class="detail-yearbody d19-yearbody">';
        block+='<p class="d19-lede">'+esc(lede)+'</p>';
        block+=h5('性格变化 · '+chg.length+' 条')+ol(chg,'detail-traits detail-change');
        block+=h5('身体情况 · '+body.length+' 条')+ul(body,'detail-health');
        block+='<div class="detail-adv-block">'+h5('行动与思维优劣')+'<ul class="plain-list detail-adv">';
        good.forEach(function(t){ block+='<li><b>优</b> '+esc(t)+'</li>'; });
        bad.forEach(function(t){ block+='<li><b>劣</b> '+esc(t)+'</li>'; });
        block+='</ul></div>';
        block+='<div class="detail-adv-block">'+h5('适宜与忌讳')+'<ul class="plain-list detail-adv">';
        dos.forEach(function(t){ block+='<li><b>宜</b> '+esc(t)+'</li>'; });
        av.forEach(function(t){ block+='<li><b>忌</b> '+esc(t)+'</li>'; });
        block+='</ul></div></div></details>';
      }
      block+='</div></details>';
      h+=block;
    });
    var np=pyOf(c,now);
    var v=now+' 年个人年 '+np+'（'+YEAR_THEME[np].name+'）：'+YEAR_THEME[np].line;
    return {v:v,html:secV(v)+h};
  }

  /* ============================================================
     十一、未来三年与做法
     ============================================================ */
  function buildAction(c){
    var p=prof(c),l=c.life,now=nowY(),cnt=p.cnt;
    var h='';
    var v='未来三年：'+(function(){ var a=[]; for(var i=0;i<3;i++){ var y=now+i,py=pyOf(c,y); a.push(y+' 个人年 '+py+'（'+YEAR_THEME[py].name+'）'); } return a.join('→'); })()+'。';
    h+=secV(v);
    var cards='';
    for(var i=0;i<3;i++){
      var y=now+i,py=pyOf(c,y),th=YEAR_THEME[py];
      var dos=take(YEAR_DO[py],y,3),av=take(YEAR_AVOID[py],y,2);
      cards+='<div class="n20-next3-card"><h4>'+y+' · 个人年 '+py+' · '+th.name+'</h4><p class="n20-next3-p">'+esc(th.def)+'</p><ul class="plain-list detail-health">';
      dos.forEach(function(t){ cards+='<li><b>宜</b> '+esc(t)+'</li>'; });
      av.forEach(function(t){ cards+='<li><b>忌</b> '+esc(t)+'</li>'; });
      cards+='</ul></div>';
    }
    h+='<div class="n20-next3">'+cards+'</div>';
    var colors=[],dirs=[];
    p.lows.forEach(function(e){ if(D.elements[e]){ colors.push(D.elements[e].colorName); dirs.push(D.elements[e].dir); } });
    var items=[];
    items.push(fact('该补的五行', (p.lows.length?p.lows.join('、'):'—')+'：多往 '+(dirs.join('、')||'—')+' 走，多穿 '+(colors.join('、')||'—')+'。'));
    items.push(fact('最该防的', topsToWord(p)+'过旺，别把自己往这一头再加。'));
    items.push(fact('三笔账', '钱的账：每月先存三成再看花；人的账：谁能帮你，逢年过节走动；身的账：睡够、按时吃饭，比补品管用。'));
    items.push(fact('一句话做法', '把劲使在'+p.tops.join('、')+'的长处上，用'+p.lows.join('、')+'补短；顺着个人年走，不要逆着来。'));
    items.push(fact('要停的事', l.root===3?'赌气的话、冲口而出的决定。':l.root===5?'三个同时开的摊子。':l.root===8?'拿命换钱、死扛到底。':l.root===4?'想太久，动手太晚。':'想得太多，做得太少。'));
    items.push(fact('时柱这一层', hourLine(c)));
    h+=facts(items);
    h+='<p class="n20-foot">本页为传统数字命理推断，不是科学结论；不能替代医疗、法律、投资等专业意见。</p>';
    return {v:v,html:h};
  }
  function topsToWord(p){ return p.tops.join('、'); }

  /* ============================================================
     总入口
     ============================================================ */
  function render(c){
    try{
      var p=prof(c);
      var self=buildSelf(c),fam=buildFamily(c),work=buildWork(c),mar=buildMarriage(c),chd=buildChildren(c),hea=buildHealth(c),nei=buildNeighbor(c),dy=buildDayun(c),an=buildAnnual(c),ac=buildAction(c);
      var vLead=leadHTML(c);
      var quick=quickHTML(c,{workV:work.v,marriageV:mar.v,healthV:hea.v});
      // 全部算好再一次性写入
      $('numLead').innerHTML=vLead;
      $('numQuick').innerHTML=quick;
      $('selfBody').innerHTML=self.html;
      $('familyBody').innerHTML=fam.html;
      $('workBody').innerHTML=work.html;
      $('marriageBody').innerHTML=mar.html;
      $('childrenBody').innerHTML=chd.html;
      $('healthBody').innerHTML=hea.html;
      $('neighborBody').innerHTML=nei.html;
      $('dayunBody').innerHTML=dy.html;
      $('annualBody').innerHTML=an.html;
      $('actionBody').innerHTML=ac.html;
      if($('resultBody')) $('resultBody').innerHTML += resultExtra(c);
      var note=document.getElementById('autoNote');
      if(note && !note.hidden && note.textContent.indexOf('还没有八字排盘记录')>=0) note.textContent='还没有保存八字排盘记录；当前按上面填的生日与时间算。';
    }catch(e){
      if(window.console&&console.error) console.error('NumerologyV20 error',e);
    }
  }

  window.NumerologyV20={render:render};
})();
