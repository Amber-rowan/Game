const ANIMALS = {
  dog: {
    id: 'dog', name: '狗', emoji: '🐶', color: '#4A90D9',
    levels: [
      { name: '实习狗' },
      { name: '销售狗' },
      { name: '金牌销售狗' },
      { name: '销售经理狗' },
      { name: '销售总监狗' },
      { name: '副总裁狗' },
      { name: 'CEO狗' },
      { name: '董事会狗' },
      { name: '集团狗' },
      { name: '跨国狗' },
      { name: '上市狗' },
      { name: '独角兽狗' },
      { name: '财神狗' },
      { name: '金库狗' },
      { name: '宝石狗' },
      { name: '钻石狗' },
      { name: '星耀狗' },
      { name: '王者狗' },
      { name: '传奇狗' },
      { name: '传说狗' },
      { name: '史诗狗' },
      { name: '神话狗' },
      { name: '星辰狗' },
      { name: '银河狗' },
      { name: '星云狗' },
      { name: '宇宙狗' },
      { name: '次元狗' },
      { name: '时空狗' },
      { name: '因果狗' },
      { name: '法则狗' },
      { name: '秩序狗' },
      { name: '混沌狗' },
      { name: '创世狗' },
      { name: '造物狗' },
      { name: '起源狗' },
      { name: '永恒狗' },
      { name: '无限狗' },
      { name: '无极狗' },
      { name: '太极狗' },
      { name: '两仪狗' },
      { name: '四象狗' },
      { name: '八卦狗' },
      { name: '九宫狗' },
      { name: '十方狗' },
      { name: '百川狗' },
      { name: '千山狗' },
      { name: '万界狗' },
      { name: '亿龙狗' },
      { name: '无量狗' },
      { name: '无边狗' },
      { name: '无尽狗' },
      { name: '不朽狗' },
      { name: '不灭狗' },
      { name: '超脱狗' },
      { name: '道祖狗' },
      { name: '天道狗' },
      { name: '真我狗' }
    ]
  }
};

const ANIMAL_IDS = Object.keys(ANIMALS);

const TILE_COLORS = {};

function lerpHex(c1, c2, t) {
  const r1 = parseInt(c1.slice(1,3), 16), g1 = parseInt(c1.slice(3,5), 16), b1 = parseInt(c1.slice(5,7), 16);
  const r2 = parseInt(c2.slice(1,3), 16), g2 = parseInt(c2.slice(3,5), 16), b2 = parseInt(c2.slice(5,7), 16);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return '#' + [r,g,b].map(x => x.toString(16).padStart(2, '0')).join('');
}

for (const id of ANIMAL_IDS) {
  const base = ['#E6F0F7', '#CCE0F0', '#B3D0E9', '#99C0E2', '#80B0DB', '#66A0D4', '#4A90D9'];
  const n = ANIMALS[id].levels.length;
  const colors = base.slice();
  const dark = '#1B4F7A';
  for (let i = 7; i < n; i++) {
    const t = (i - 7) / Math.max(n - 7 - 1, 1);
    colors.push(lerpHex(base[6], dark, t));
  }
  TILE_COLORS[id] = colors;
}

const FUNNY_TEXTS = {
  'dog_0': '今天卖了0单，积累了宝贵的人脉。',
  'dog_1': '把冰卖给了企鹅，把梳子卖给了和尚。',
  'dog_2': '客户说"再考虑考虑"，这是本月第50次。',
  'dog_3': '业绩翻了三倍，因为招了三个实习生。',
  'dog_4': '销售地狱：本月目标是上个月的10倍。',
  'dog_5': '整个销售团队都在学狗叫提振士气。',
  'dog_6': '公司上市了，但你的工位还是原来那个。',
  'dog_7': '董事会决定再招100个实习狗。',
  'dog_8': '集团旗下子公司开始互相竞争了。',
  'dog_9': '跨国业务受阻，因为狗语翻译器坏了。',
  'dog_10': '上市首日股价涨幅2%，还不如隔壁猫咖。',
  'dog_11': '独角兽估值是吹出来的，但狗是真的。',
  'dog_12': '财神狗来了，但财运好像分叉了。',
  'dog_13': '金库钥匙找不到了，锁匠是只猫。',
  'dog_14': '挖到了宝石矿，但被狗啃了一遍。',
  'dog_15': '钻石恒久远，一颗就破产。',
  'dog_16': '星耀狗的光芒闪瞎了竞争对手。',
  'dog_17': '王者段位，全靠队友带飞。',
  'dog_18': '传奇永不熄，但狗需要午睡。',
  'dog_19': '传说中有一只狗改变了销售格局。',
  'dog_20': '史诗级合同，签字的笔没水了。',
  'dog_21': '神话不是一天建成的，是一天睡成的。',
  'dog_22': '星辰大海的征途，始于一根狗粮。',
  'dog_23': '银河系销售冠军，一个客户都没有。',
  'dog_24': '星云扩张计划，被隔壁二哈打乱了。',
  'dog_25': '宇宙尽头是销售，销售尽头是狗。',
  'dog_26': '穿越了次元壁，客户在异世界。',
  'dog_27': '时空紊乱，昨天的单今天才到。',
  'dog_28': '因果循环，摸鱼导致业绩为负。',
  'dog_29': '掌握销售法则，但客户不按法则出牌。',
  'dog_30': '维持秩序的唯一方法是让狗当保安。',
  'dog_31': '混沌初开，业绩也一片混沌。',
  'dog_32': '创世狗说：要有业绩，于是有了业绩。',
  'dog_33': '造物主也逃不过KPI考核。',
  'dog_34': '万物的起源是卖货。',
  'dog_35': '永恒的生命，永恒的周报。',
  'dog_36': '无限可能，无限加班。',
  'dog_37': '无极之外，还是PPT。',
  'dog_38': '太极生两仪，两仪生四象，四象生八卦，八卦生PPT。',
  'dog_39': '两仪狗：阴间和阳间的业务都做。',
  'dog_40': '四象狗：东南西北的市场全覆盖。',
  'dog_41': '八卦狗：八卦是公司的核心竞争力。',
  'dog_42': '九宫格不够用了，客户太多了。',
  'dog_43': '十方世界都在用这只狗的产品。',
  'dog_44': '海纳百川，有容乃大；狗纳百川，肚子好大。',
  'dog_45': '千山万水，都留下了狗卖货的足迹。',
  'dog_46': '跨界之王，万界之中最会卖狗的狗。',
  'dog_47': '亿级项目，利润五毛。',
  'dog_48': '功德无量，但钱包无粮。',
  'dog_49': '佛法无边，销售无界。',
  'dog_50': '学海无涯，回头是岸——岸上有只狗在卖东西。',
  'dog_51': '不朽的丰碑，不锈的销售技巧。',
  'dog_52': '不灭的意志，不灭的客户拒绝记录。',
  'dog_53': '超脱了凡俗，但还没逃脱早会。',
  'dog_54': '万法归宗，万狗归一。',
  'dog_55': '天道酬勤，狗道酬睡。',
  'dog_56': '真我狗：我就是销售本身。'
};

const COMPANY_LEVELS = [
  { name: '🐶 小狗工作室', minMerges: 0 },
  { name: '🐶 宠物创业公司', minMerges: 5 },
  { name: '🐶 名犬科技公司', minMerges: 15 },
  { name: '🐶 猛犬集团', minMerges: 30 },
  { name: '🐶 万狗帝国', minMerges: 50 }
];

const GAME_EVENTS = [
  {
    title: '竞品公司挖人',
    desc: '你的金牌销售狗收到高薪邀请！',
    choices: [
      { text: '加薪留住（-30金币）', coins: -30, result: '销售狗感动得汪汪叫，加班三天。' },
      { text: '让他走', coins: 0, result: '对手多了个优秀员工，你多了个教训。' }
    ]
  },
  {
    title: '老板宣布996',
    desc: '为了冲刺上市，老板要求全员996。',
    choices: [
      { text: '支持（+20金币）', coins: 20, result: '收入暴涨，但销售狗开始偷吃狗粮解压。' },
      { text: '拒绝（-10金币）', coins: -10, result: '员工感动，但业绩下滑了。' }
    ]
  },
  {
    title: '办公室出现蟑螂',
    desc: '一只巨大的蟑螂出现在茶水间，销售狗们很恐慌。',
    choices: [
      { text: '请消杀（-10金币）', coins: -10, result: '蟑螂没了，但大家担心化学残留。' },
      { text: '让销售狗处理', coins: 0, result: '销售狗追着蟑螂跑，打翻了三个饮水机。' }
    ]
  },
  {
    title: '投资人来考察',
    desc: '投资人突然要来参观办公室。',
    choices: [
      { text: '紧急大扫除（-10金币）', coins: -10, result: '办公室焕然一新，投资人以为走错了。' },
      { text: '用PPT糊弄', coins: 0, result: '你展示了50页PPT，投资人睡得很香。' }
    ]
  },
  {
    title: '员工要求涨薪',
    desc: '全体销售狗联名要求涨薪。',
    choices: [
      { text: '同意（-25金币）', coins: -25, result: '大家欢呼雀跃，效率提升了5分钟。' },
      { text: '画大饼', coins: 0, result: '你说"上市后大家都有股份"，它们竟然信了。' }
    ]
  },
  {
    title: '送狗去培训',
    desc: '公司有个销售培训课程，费用不低。',
    choices: [
      { text: '送他去（-20金币）', coins: -20, result: '销售狗学会了新话术，业绩提升！' },
      { text: '没必要', coins: 0, result: '销售狗继续用老话术："再考虑考虑"。' }
    ]
  },
  {
    title: '狗粮涨价了',
    desc: '公司茶水间的狗粮成本上升。',
    choices: [
      { text: '换便宜牌子（-5金币）', coins: -5, result: '销售狗们有点不高兴，但不影响工作。' },
      { text: '让员工自带', coins: 0, result: '销售狗们开始自己带零食，气氛融洽。' }
    ]
  }
];

const GAME_OVER_FAILURES = [
  '销售狗太多了，办公室狗毛满天飞。',
  '竞争公司用两箱狗粮挖走了所有人。',
  '全员出去跑业务，没人看店。',
  '销售狗们集体去追邮递员了。',
  '公司利润全买了狗粮和玩具。',
  '办公室太吵，邻居投诉了100次。',
  '销售话术太老套，客户都学会了。',
  'CEO狗把公司改名成了"狗狗乐园"。'
];

const COINS_PER_MERGE = [];
for (let i = 0; i < ANIMALS.dog.levels.length; i++) {
  COINS_PER_MERGE.push(Math.min(Math.pow(2, i), 50000));
}

const GRID_SIZE = 4;
