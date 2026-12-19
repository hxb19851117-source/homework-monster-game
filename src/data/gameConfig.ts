import type {
  GemType,
  MonsterId,
  MonsterStage,
  RealReward,
  SeasonId,
  TemplatesConfig,
  VirtualItem,
} from '../types';

export interface GemMeta {
  type: GemType;
  name: string;
  coins: number;
  color: string;
  bgSoft: string;
  borderColor: string;
  rarityLabel: string;
}

export const GEM_CONFIG: Record<GemType, GemMeta> = {
  green: {
    type: 'green',
    name: '绿宝石',
    coins: 1,
    color: '#22C55E',
    bgSoft: '#DCFCE7',
    borderColor: '#15803D',
    rarityLabel: '常见',
  },
  blue: {
    type: 'blue',
    name: '蓝宝石',
    coins: 3,
    color: '#3B82F6',
    bgSoft: '#DBEAFE',
    borderColor: '#1D4ED8',
    rarityLabel: '精良',
  },
  red: {
    type: 'red',
    name: '红宝石',
    coins: 5,
    color: '#EF4444',
    bgSoft: '#FEE2E2',
    borderColor: '#B91C1C',
    rarityLabel: '稀有',
  },
  pink: {
    type: 'pink',
    name: '粉宝石',
    coins: 10,
    color: '#EC4899',
    bgSoft: '#FCE7F3',
    borderColor: '#BE185D',
    rarityLabel: '传说',
  },
};

export const GEM_ORDER: GemType[] = ['pink', 'red', 'blue', 'green'];

// ============ 4 大主题赛季轮换配置 ============

export interface SeasonMeta {
  id: SeasonId;
  name: string;
  badge: string;
  tagline: string;
  accentBg: string;
  monsterNames: Record<MonsterId, string>;
  bodyTint: Record<MonsterId, string>;
}

export const SEASONS: Record<SeasonId, SeasonMeta> = {
  classic: {
    id: 'classic',
    name: '经典书斋季',
    badge: '📚 经典季',
    tagline: '元老级毛毛团怪兽出没，打败它们拿宝石！',
    accentBg: '#FFF0EB',
    monsterNames: {
      chinese: '墨汁毛毛怪',
      math: '算术毛毛怪',
      english: '字母毛毛怪',
      reading: '书海巨毛龙',
    },
    bodyTint: {
      chinese: '#FF7A59',
      math: '#5BA4FF',
      english: '#4ADE80',
      reading: '#A78BFA',
    },
  },
  dino: {
    id: 'dino',
    name: '恐龙毛毛季',
    badge: '🦖 恐龙季',
    tagline: '史前毛绒小恐龙来袭，快用作业驯服它们！',
    accentBg: '#ECFCCB',
    monsterNames: {
      chinese: '霸王墨龙',
      math: '三角尺剑龙',
      english: '字母翼毛龙',
      reading: '书海巨霸龙',
    },
    bodyTint: {
      chinese: '#F97316',
      math: '#0EA5E9',
      english: '#84CC16',
      reading: '#9333EA',
    },
  },
  ocean: {
    id: 'ocean',
    name: '深海毛毛季',
    badge: '🐙 深海季',
    tagline: '潜入海底王国，击败吐泡泡的海底毛毛怪！',
    accentBg: '#E0F2FE',
    monsterNames: {
      chinese: '章鱼墨毛怪',
      math: '珊瑚算术怪',
      english: '海星字母怪',
      reading: '深海书鲸BOSS',
    },
    bodyTint: {
      chinese: '#FB7185',
      math: '#38BDF8',
      english: '#2DD4BF',
      reading: '#6366F1',
    },
  },
  dessert: {
    id: 'dessert',
    name: '甜品捣蛋季',
    badge: '🧁 甜品季',
    tagline: '香喷喷的奶油毛毛怪来捣乱啦，一口气清光！',
    accentBg: '#FCE7F3',
    monsterNames: {
      chinese: '草莓奶油毛怪',
      math: '蓝莓华夫毛怪',
      english: '抹茶糖果毛怪',
      reading: '巨型书本蛋糕BOSS',
    },
    bodyTint: {
      chinese: '#F472B6',
      math: '#60A5FA',
      english: '#34D399',
      reading: '#C084FC',
    },
  },
};

export const SEASON_ORDER: SeasonId[] = ['classic', 'dino', 'ocean', 'dessert'];

/** 按自然周自动轮换当前赛季 */
export function getAutoSeasonForDate(dateStr: string): SeasonId {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const weekNum = Math.floor(dt.getTime() / (7 * 24 * 60 * 60 * 1000));
  return SEASON_ORDER[Math.abs(weekNum) % SEASON_ORDER.length];
}

export interface MonsterMeta {
  id: MonsterId;
  factionLabel: string;
  name: string;
  subtitle: string;
  themeColor: string;
  softBg: string;
  bodyColor: string;
  bodyDark: string;
  cheekColor: string;
  lore: string;
  quotes: Record<MonsterStage, string[]>;
}

export const MONSTER_META: Record<MonsterId, MonsterMeta> = {
  chinese: {
    id: 'chinese',
    factionLabel: '语文阵营',
    name: '墨汁毛毛怪',
    subtitle: '爱把生字藏进毛发里的调皮墨团',
    themeColor: '#FF6B4A',
    softBg: '#FFF0EB',
    bodyColor: '#FF7A59',
    bodyDark: '#D94B2B',
    cheekColor: '#FFB3A1',
    lore: '平时最爱挥舞头顶的大毛笔炫耀，可一旦你认认真真写完生字和背诵，它就会吓得直掉墨点！',
    quotes: {
      fierce: ['哼！今天的语文作业你绝对写不完！', '嘎哈哈，生字宝宝全被我藏起来啦！'],
      alert: ['哎哟！居然开始写了？不过我才不怕！', '切，这才写了一点点嘛！'],
      scared: ['糟、糟糕…你怎么写得这么工整呀！', '冷汗直流…别再写啦！'],
      begging: ['呜呜呜饶命啊，我快变成墨水团啦！', '举小白旗！语文大侠手下留情！'],
      defeated: ['我还会再回来的…（灵魂飘走）', '变成乖乖毛毛团了…'],
    },
  },
  math: {
    id: 'math',
    factionLabel: '数学阵营',
    name: '算术毛毛怪',
    subtitle: '戴着三角尺小帽的计算捣蛋鬼',
    themeColor: '#3B82F6',
    softBg: '#ECF4FF',
    bodyColor: '#5BA4FF',
    bodyDark: '#2563EB',
    cheekColor: '#BAE6FD',
    lore: '最喜欢把加减乘除搅成一团毛线，但只要你动动小脑筋算出正确答案，它瞬间就会晕头转向！',
    quotes: {
      fierce: ['接招吧！超难口算和应用题来啦！', '算不出来了吧？哈哈哈！'],
      alert: ['咦？居然全算对了？有点厉害嘛！', '等等，我再检查一下题！'],
      scared: ['天哪，你的计算速度也太快了吧！', '我的三角尺都在发抖了…'],
      begging: ['别算啦别算啦，我头顶冒烟啦！', '求求你放过我这个小毛团吧！'],
      defeated: ['1 + 1 = 灵魂出窍…', '彻底服气啦，数学小天才！'],
    },
  },
  english: {
    id: 'english',
    factionLabel: '英语阵营',
    name: '字母毛毛怪',
    subtitle: '长着 ABC 小触角的叽里呱啦怪',
    themeColor: '#22C55E',
    softBg: '#EAFBF0',
    bodyColor: '#4ADE80',
    bodyDark: '#16A34A',
    cheekColor: '#BBF7D0',
    lore: '整天哼着走调的字母歌到处跑，听到你大声朗读流利的英语，它的 ABC 触角就会吓得打结！',
    quotes: {
      fierce: ['Hello! 这些单词你肯定记不住！', 'A-B-C，快来挑战我呀！'],
      alert: ['Oops! 你的发音怎么这么标准？', 'Wait a second! 别这么快！'],
      scared: ['Oh no! 我的字母触角在发抖啦！', 'Help! 这位小勇士太强了！'],
      begging: ['Please! 举白旗投降了呜呜！', 'I give up! 快要撑不住啦！'],
      defeated: ['Bye-bye…（灵魂飘走中）', 'Good job! 我彻底倒地啦…'],
    },
  },
  reading: {
    id: 'reading',
    factionLabel: '每日大 BOSS',
    name: '书海巨毛龙',
    subtitle: '守护粉宝石与红宝石的终极毛绒大魔王',
    themeColor: '#8B5CF6',
    softBg: '#F3EEFF',
    bodyColor: '#A78BFA',
    bodyDark: '#6D28D9',
    cheekColor: '#F5D0FE',
    lore: '每日最强大的终极大 BOSS！身上藏着闪耀的红宝石与传说粉宝石。只有静心阅读并击退三阵营小怪，才能破除它的魔法护盾，释放终极一击！',
    quotes: {
      fierce: ['吼呜！我是每日大BOSS，敢来挑战书海吗？', '想要我体内的粉宝石？先过阅读这关！'],
      alert: ['嗯？居然在认真看书？护盾有点晃动了！', '书香之力正在削弱我的魔法！'],
      scared: ['不、不可能！你的阅读专注力太强了！', '我的大魔王威严正在瓦解…'],
      begging: ['呜哇！护盾快碎啦，粉宝石快藏不住了！', '大侠饶命，别放终极一击呀！'],
      defeated: ['轰隆——大魔王变成软绵绵毛毛团啦！', '灵魂升天…粉宝石归你啦！'],
    },
  },
};

export function getSeasonalMonsterName(monsterId: MonsterId, seasonId: SeasonId): string {
  return SEASONS[seasonId]?.monsterNames[monsterId] || MONSTER_META[monsterId].name;
}

export function getMonsterStage(progressPercent: number, isDefeated: boolean): MonsterStage {
  if (isDefeated || progressPercent >= 100) return 'defeated';
  if (progressPercent <= 0) return 'fierce';
  if (progressPercent <= 33) return 'alert';
  if (progressPercent <= 66) return 'scared';
  return 'begging';
}

export function getStageLabel(stage: MonsterStage): string {
  switch (stage) {
    case 'fierce':
      return '凶神恶煞';
    case 'alert':
      return '警觉吃惊';
    case 'scared':
      return '冒汗发抖';
    case 'begging':
      return '非常害怕求饶';
    case 'defeated':
      return '倒地灵魂出窍';
  }
}

export function getExpForNextLevel(level: number): number {
  return 100 + (level - 1) * 80;
}

export interface HeroTitle {
  minLevel: number;
  title: string;
  badge: string;
}

export const HERO_TITLES: HeroTitle[] = [
  { minLevel: 1, title: '见习小勇士', badge: '🌱' },
  { minLevel: 3, title: '作业克星', badge: '⚡' },
  { minLevel: 5, title: '斩怪小大侠', badge: '⚔️' },
  { minLevel: 8, title: '宝石猎人', badge: '💎' },
  { minLevel: 12, title: '书海屠龙者', badge: '🐉' },
  { minLevel: 18, title: '传说大魔导师', badge: '🧙' },
  { minLevel: 25, title: '星际作业守护神', badge: '👑' },
];

export function getHeroTitle(level: number): HeroTitle {
  let current = HERO_TITLES[0];
  for (const item of HERO_TITLES) {
    if (level >= item.minLevel) current = item;
  }
  return current;
}

export const HERO_AVATARS = [
  { id: 'hero_knight', name: '小骑士', emoji: '🛡️', bg: '#FFEDD5' },
  { id: 'hero_mage', name: '小法师', emoji: '🧙', bg: '#EDE9FE' },
  { id: 'hero_astro', name: '小宇航员', emoji: '👩‍🚀', bg: '#DBEAFE' },
  { id: 'hero_cat', name: '喵喵勇者', emoji: '🐱', bg: '#FCE7F3' },
];

export function rollMonsterGems(monsterId: MonsterId, streakDays: number): GemType[] {
  const r = Math.random();
  if (monsterId === 'reading') {
    const pinkChance = streakDays >= 6 ? 1.0 : streakDays >= 2 ? 0.7 : 0.4;
    const primary: GemType = r < pinkChance ? 'pink' : 'red';
    const bonusRoll = Math.random();
    const bonus: GemType = bonusRoll < 0.35 ? 'red' : bonusRoll < 0.75 ? 'blue' : 'green';
    return [primary, bonus];
  }
  if (r < 0.45) return ['green'];
  if (r < 0.85) return ['blue'];
  return ['red'];
}

export const DEFAULT_TEMPLATES: TemplatesConfig = {
  weekday: {
    chinese: ['生字词抄写', '朗读或背诵课文', '语文练习册'],
    math: ['口算题一页', '数学同步练习'],
    english: ['跟读课文10分钟', '单词认读与抄写'],
    reading: ['专注阅读课外书并分享一个有趣情节'],
  },
  weekend: {
    chinese: ['周末日记/看图写话', '古诗背诵复习'],
    math: ['周末综合练习卷', '思维趣味题'],
    english: ['英语绘本跟读', '复习本周单词'],
    reading: ['周末深度阅读课外书'],
  },
};

export const DEFAULT_REAL_REWARDS: RealReward[] = [
  { id: 'rw_story', title: '睡前多听一个故事', cost: 10, emoji: '📖', description: '爸爸妈妈加讲一个精彩睡前故事' },
  { id: 'rw_cartoon', title: '看 20 分钟动画片', cost: 15, emoji: '📺', description: '自由挑选一集喜欢的动画片' },
  { id: 'rw_snack', title: '自选一款小零食/冰淇淋', cost: 20, emoji: '🍦', description: '逛超市或便利店挑选一样美味零食' },
  { id: 'rw_park', title: '周末游乐场/公园畅玩', cost: 80, emoji: '🎡', description: '周末安排一次户外游乐场冒险' },
  { id: 'rw_toy', title: '心仪的大玩具或绘本套装', cost: 200, emoji: '🎁', description: '攒够金币实现超级大心愿！' },
];

export const VIRTUAL_SHOP_ITEMS: VirtualItem[] = [
  {
    id: 'wood_sword',
    name: '勇者小木剑',
    category: 'weapon',
    cost: 0,
    minLevel: 1,
    emoji: '🗡️',
    description: '初始冒险武器，挥舞起来很有干劲！',
    attackEffectLabel: '啪！木剑敲击',
    color: '#D97706',
  },
  {
    id: 'glow_stick',
    name: '星光荧光棒',
    category: 'weapon',
    cost: 8,
    minLevel: 1,
    emoji: '✨',
    description: '闪闪发光的应援棒，把毛毛怪晃晕！',
    attackEffectLabel: '✨ 闪耀星击',
    color: '#F59E0B',
  },
  {
    id: 'magic_wand',
    name: '彩虹魔法星杖',
    category: 'weapon',
    cost: 18,
    minLevel: 2,
    emoji: '🪄',
    description: '发射彩色魔法星星，攻击特效超炫酷！',
    attackEffectLabel: '🌈 彩虹星爆',
    color: '#EC4899',
  },
  {
    id: 'laser_cannon',
    name: '超级激光泡泡炮',
    category: 'weapon',
    cost: 35,
    minLevel: 4,
    emoji: '🔫',
    description: 'biu biu biu！发射巨型泡泡困住怪兽！',
    attackEffectLabel: '🫧 超级泡泡轰炸',
    color: '#3B82F6',
  },
  {
    id: 'holy_blade',
    name: '传说圣光大宝剑',
    category: 'weapon',
    cost: 60,
    minLevel: 6,
    emoji: '⚔️',
    description: '书海屠龙者专属神兵，一剑破防！',
    attackEffectLabel: '⚡ 圣光终极斩',
    color: '#8B5CF6',
  },
  {
    id: 'skin_default',
    name: '初心冒险服',
    category: 'skin',
    cost: 0,
    minLevel: 1,
    emoji: '👕',
    description: '轻便舒适的日常打怪装扮。',
  },
  {
    id: 'skin_cape',
    name: '红披风小超人',
    category: 'skin',
    cost: 12,
    minLevel: 1,
    emoji: '🦸',
    description: '披上威风凛凛的红披风！',
  },
  {
    id: 'skin_dino',
    name: '小恐龙连体衣',
    category: 'skin',
    cost: 25,
    minLevel: 3,
    emoji: '🦖',
    description: '嗷呜！比毛毛怪还要霸气可爱！',
  },
  {
    id: 'skin_crown',
    name: '黄金小王冠',
    category: 'skin',
    cost: 45,
    minLevel: 5,
    emoji: '👑',
    description: '闪闪发光的作业王者皇冠。',
  },
  {
    id: 'pet_none',
    name: '暂不带宠物',
    category: 'pet',
    cost: 0,
    minLevel: 1,
    emoji: '🐾',
    description: '独自闯关也很潇洒。',
  },
  {
    id: 'pet_shiba',
    name: '元气小柴犬',
    category: 'pet',
    cost: 15,
    minLevel: 1,
    emoji: '🐕',
    description: '汪汪！喂食小饼干可进化成闪电神犬！',
  },
  {
    id: 'pet_cat',
    name: '棉花糖小猫',
    category: 'pet',
    cost: 22,
    minLevel: 2,
    emoji: '🐈',
    description: '喵呜~ 进化后化身星辰魔法猫助阵！',
  },
  {
    id: 'pet_dragon',
    name: '喷火小飞龙',
    category: 'pet',
    cost: 40,
    minLevel: 4,
    emoji: '🐲',
    description: '终极伙伴！可进化为传说黄金巨龙！',
  },
];

// ============ 宠物 3 阶进化体系 ============

export interface PetEvoStage {
  level: 1 | 2 | 3;
  name: string;
  emoji: string;
  assistText: string;
  needExpToNext: number;
}

export const PET_EVOLUTIONS: Record<string, Record<1 | 2 | 3, PetEvoStage>> = {
  pet_shiba: {
    1: { level: 1, name: '幼崽小柴犬', emoji: '🐶', assistText: '🐶 小柴犬汪汪助威！', needExpToNext: 30 },
    2: { level: 2, name: '疾风柴犬侠', emoji: '🐕', assistText: '🐕 疾风柴犬闪电补刀！', needExpToNext: 60 },
    3: { level: 3, name: '黄金雷霆神犬', emoji: '🦮✨', assistText: '⚡ 雷霆神犬超级连击！', needExpToNext: 999 },
  },
  pet_cat: {
    1: { level: 1, name: '奶团小奶猫', emoji: '🐱', assistText: '🐱 小奶猫肉垫拍击！', needExpToNext: 30 },
    2: { level: 2, name: '棉花糖剑客猫', emoji: '🐈', assistText: '🐈 剑客猫喵喵旋风斩！', needExpToNext: 60 },
    3: { level: 3, name: '星辰魔法猫王', emoji: '🐈‍⬛✨', assistText: '🌟 魔法猫王星光制裁！', needExpToNext: 999 },
  },
  pet_dragon: {
    1: { level: 1, name: '蛋壳小火龙', emoji: '🦎', assistText: '🦎 小火龙喷出小火星！', needExpToNext: 30 },
    2: { level: 2, name: '烈焰飞天龙', emoji: '🐲', assistText: '🐲 飞天龙烈焰吐息！', needExpToNext: 60 },
    3: { level: 3, name: '传说圣光巨龙', emoji: '🐉✨', assistText: '🔥 圣光巨龙终极龙息！', needExpToNext: 999 },
  },
};

export const STREAK_SHIELD_COST = 12;
export const PET_SNACK_COST = 5;

export interface QualityBonusDef {
  id: 'neat' | 'perfect' | 'focused';
  label: string;
  emoji: string;
  gem: GemType;
  exp: number;
  desc: string;
}

export const QUALITY_BONUSES: QualityBonusDef[] = [
  { id: 'neat', label: '字迹工整奖', emoji: '✍️', gem: 'blue', exp: 20, desc: '+1 蓝宝石 (3币) & +20 EXP' },
  { id: 'perfect', label: '全对无错题暴击', emoji: '💯', gem: 'red', exp: 40, desc: '+1 红宝石 (5币) & +40 EXP' },
  { id: 'focused', label: '专注高效完成', emoji: '⚡', gem: 'green', exp: 15, desc: '+1 绿宝石 (1币) & +15 EXP' },
];

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_defeat', title: '初次灵魂出窍', description: '第一次把毛毛团怪兽打到倒地灵魂出窍', emoji: '👻' },
  { id: 'first_boss', title: '屠龙初体验', description: '第一次释放终极一击斩杀阅读大 BOSS', emoji: '🐉' },
  { id: 'pink_gem', title: '欧皇粉宝石', description: '首次从怪兽体内爆出传说粉宝石', emoji: '💖' },
  { id: 'coin_100', title: '小小富翁', description: '累计通过宝石兑换获得 100 金币', emoji: '💰' },
  { id: 'streak_3', title: '三日连胜勇士', description: '连续 3 天完成全部作业并斩杀大 BOSS', emoji: '🔥' },
  { id: 'streak_7', title: '一周满勤传说', description: '连续 7 天满勤打卡，自律之星！', emoji: '🏆' },
  { id: 'pet_evo', title: '王牌驯兽师', description: '通过喂食小饼干让助战小宠物成功进化', emoji: '🐾' },
  { id: 'quality_star', title: '作业质量之星', description: '获得爸爸妈妈颁发的作业质量暴击奖励', emoji: '🌟' },
];
