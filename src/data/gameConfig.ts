import type {
  FactionId,
  GemType,
  MonsterId,
  MonsterSpeciesId,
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
    tagline: '16 种升级毛毛团怪兽随机现身，每做完 1 项作业击败 1 只！',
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
    tagline: '史前毛绒小恐龙全员出动，快用作业驯服它们！',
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

export function getAutoSeasonForDate(dateStr: string): SeasonId {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const weekNum = Math.floor(dt.getTime() / (7 * 24 * 60 * 60 * 1000));
  return SEASON_ORDER[Math.abs(weekNum) % SEASON_ORDER.length];
}

// ============ 16 种毛毛团怪兽物种图鉴定义 ============

export interface MonsterSpeciesMeta {
  id: MonsterSpeciesId;
  name: string;
  rarity: '常见' | '精良' | '稀有' | 'BOSS';
  bodyColor: string;
  bodyHighlight: string;
  bodyShadow: string;
  cheekColor: string;
  homeFaction?: FactionId | 'reading';
  isOriginal?: boolean;
  lore: string;
  quotes: Record<MonsterStage, string[]>;
}

export const MONSTER_SPECIES: Record<MonsterSpeciesId, MonsterSpeciesMeta> = {
  ink_fluff: {
    id: 'ink_fluff',
    name: '墨汁毛毛怪',
    rarity: '常见',
    bodyColor: '#FF7A59',
    bodyHighlight: '#FFA78D',
    bodyShadow: '#D94B2B',
    cheekColor: '#FFB3A1',
    homeFaction: 'chinese',
    isOriginal: true,
    lore: '升级版元老毛毛怪！头顶蘸满墨汁的大毛笔，平时最爱调皮溅墨点。',
    quotes: {
      fierce: ['哼！这题生字我全藏起来啦！', '墨汁炸弹准备好了吗？'],
      alert: ['哎哟！被你敲了一下！'],
      scared: ['糟糕…别再写了！'],
      begging: ['呜呜饶命，我要化成墨团啦！'],
      defeated: ['变成乖乖墨毛团…（灵魂飘走）'],
    },
  },
  math_fluff: {
    id: 'math_fluff',
    name: '算术毛毛怪',
    rarity: '常见',
    bodyColor: '#5BA4FF',
    bodyHighlight: '#93C5FD',
    bodyShadow: '#2563EB',
    cheekColor: '#BAE6FD',
    homeFaction: 'math',
    isOriginal: true,
    lore: '升级版三角尺毛毛怪！戴着刻度三角帽，身上飘着小问号。',
    quotes: {
      fierce: ['接招吧！超难口算题！', '算得出来算我输！'],
      alert: ['咦？竟然算对了？'],
      scared: ['三角尺都在发抖啦！'],
      begging: ['别算啦，头顶冒烟了！'],
      defeated: ['1+1=灵魂出窍！'],
    },
  },
  abc_fluff: {
    id: 'abc_fluff',
    name: '字母毛毛怪',
    rarity: '常见',
    bodyColor: '#4ADE80',
    bodyHighlight: '#86EFAC',
    bodyShadow: '#16A34A',
    cheekColor: '#BBF7D0',
    homeFaction: 'english',
    isOriginal: true,
    lore: '升级版 ABC 触角怪！一紧张两根字母触角就会砰砰乱晃。',
    quotes: {
      fierce: ['Hello! 单词绝对难住你！', 'A-B-C 接招吧！'],
      alert: ['Oops! 好厉害！'],
      scared: ['Oh no! Help me!'],
      begging: ['I give up! 举白旗投降！'],
      defeated: ['Bye-bye…灵魂飘走！'],
    },
  },
  book_dragon: {
    id: 'book_dragon',
    name: '书海巨毛龙',
    rarity: 'BOSS',
    bodyColor: '#A78BFA',
    bodyHighlight: '#DDD6FE',
    bodyShadow: '#6D28D9',
    cheekColor: '#F5D0FE',
    homeFaction: 'reading',
    isOriginal: true,
    lore: '升级版每日终极大 BOSS！头戴粉宝石皇冠、背生飞龙翼，守护着传说粉宝石！',
    quotes: {
      fierce: ['吼呜！想要粉宝石？先过阅读关！'],
      alert: ['护盾晃动了！认真看书真可怕！'],
      scared: ['我的大魔王威严要碎啦！'],
      begging: ['呜哇护盾碎啦，别放终极一击呀！'],
      defeated: ['轰隆——大魔王变成软绵绵毛毛团啦！'],
    },
  },
  unicorn_fluff: {
    id: 'unicorn_fluff',
    name: '独角毛毛怪',
    rarity: '稀有',
    bodyColor: '#F472B6',
    bodyHighlight: '#FBCFE8',
    bodyShadow: '#DB2777',
    cheekColor: '#FCE7F3',
    lore: '额头长着螺旋彩虹独角，生起气来会甩动粉紫色的蓬松鬃毛。',
    quotes: {
      fierce: ['看我的彩虹独角冲撞！'],
      alert: ['哇！我的独角闪了一下！'],
      scared: ['别敲我的独角呀！'],
      begging: ['呜呜，彩虹鬃毛乱成一团了！'],
      defeated: ['变成棉花糖毛球倒地啦…'],
    },
  },
  bunny_fluff: {
    id: 'bunny_fluff',
    name: '长耳兔毛怪',
    rarity: '常见',
    bodyColor: '#FBBF24',
    bodyHighlight: '#FDE68A',
    bodyShadow: '#D97706',
    cheekColor: '#FED7AA',
    lore: '两只超长毛绒兔耳朵一抖一抖，最怕小朋友飞快写完作业！',
    quotes: {
      fierce: ['蹦蹦跳跳！你追不上我！'],
      alert: ['耳朵竖起来了！'],
      scared: ['呜…耳朵吓得折下来了！'],
      begging: ['兔兔举白旗求饶！'],
      defeated: ['软绵绵趴平啦…'],
    },
  },
  hedgehog_fluff: {
    id: 'hedgehog_fluff',
    name: '刺猬球毛怪',
    rarity: '精良',
    bodyColor: '#A16207',
    bodyHighlight: '#D97706',
    bodyShadow: '#713F12',
    cheekColor: '#FDE68A',
    lore: '看起来全身圆刺凶巴巴，其实肚皮软乎乎的，一被击败就缩成毛球。',
    quotes: {
      fierce: ['扎你哦！我是一颗愤怒刺球！'],
      alert: ['呀！刺居然变软了一点！'],
      scared: ['别再攻过来啦！'],
      begging: ['刺都吓掉啦，饶命！'],
      defeated: ['翻肚皮变回乖刺猬团！'],
    },
  },
  thunder_cloud: {
    id: 'thunder_cloud',
    name: '闪电云毛怪',
    rarity: '稀有',
    bodyColor: '#38BDF8',
    bodyHighlight: '#BAE6FD',
    bodyShadow: '#0284C7',
    cheekColor: '#E0F2FE',
    lore: '飘在半空中的霹雳毛毛云，头顶闪烁金色小闪电，怕雨过天晴。',
    quotes: {
      fierce: ['轰隆隆！闪电劈向错别字！'],
      alert: ['咦？云朵好像散开了一角？'],
      scared: ['噼啪…没电了啦！'],
      begging: ['要变成小雨滴哭啦！'],
      defeated: ['晴空万里，毛云飘走！'],
    },
  },
  mushroom_fluff: {
    id: 'mushroom_fluff',
    name: '蘑菇帽毛怪',
    rarity: '常见',
    bodyColor: '#FB7185',
    bodyHighlight: '#FECDD3',
    bodyShadow: '#E11D48',
    cheekColor: '#FFE4E6',
    lore: '顶着大大的红底白点蘑菇伞，每天躲在练习册角落吓唬人。',
    quotes: {
      fierce: ['咻！跳出一只大蘑菇！'],
      alert: ['帽子歪掉啦！'],
      scared: ['呜…伞柄发抖中！'],
      begging: ['求求你别采我这朵小蘑菇！'],
      defeated: ['倒地变成软蘑菇团…'],
    },
  },
  gear_fluff: {
    id: 'gear_fluff',
    name: '机械齿轮毛怪',
    rarity: '精良',
    bodyColor: '#94A3B8',
    bodyHighlight: '#CBD5E1',
    bodyShadow: '#475569',
    cheekColor: '#FDE047',
    lore: '带着铜色小齿轮和发条钥匙的蒸汽毛毛怪，算错题就会咔哒咔哒卡壳。',
    quotes: {
      fierce: ['咔哒！精密防线启动！'],
      alert: ['警告！发条松动！'],
      scared: ['滴滴！系统过热啦！'],
      begging: ['零件要散架啦呜呜！'],
      defeated: ['电量耗尽，关机冒烟…'],
    },
  },
  candy_fluff: {
    id: 'candy_fluff',
    name: '糖果卷毛怪',
    rarity: '常见',
    bodyColor: '#C084FC',
    bodyHighlight: '#E9D5FF',
    bodyShadow: '#9333EA',
    cheekColor: '#FBCFE8',
    lore: '头上绑着彩色棒棒糖和卷卷奶油毛，闻起来甜滋滋的。',
    quotes: {
      fierce: ['哼！甜到让你不想写作业！'],
      alert: ['糖纸被扯开啦！'],
      scared: ['别咬我的棒棒糖！'],
      begging: ['奶油都吓化啦呜呜！'],
      defeated: ['变成一颗圆糖团…'],
    },
  },
  volcano_fluff: {
    id: 'volcano_fluff',
    name: '火山怒毛怪',
    rarity: '稀有',
    bodyColor: '#EF4444',
    bodyHighlight: '#FCA5A5',
    bodyShadow: '#B91C1C',
    cheekColor: '#FDBA74',
    lore: '头顶冒着橙红色小火苗的暴躁毛毛团，其实一被夸就瞬间熄火。',
    quotes: {
      fierce: ['喷火啦！呼呼呼！'],
      alert: ['火苗怎么变小了？'],
      scared: ['不好，岩浆要凉啦！'],
      begging: ['熄火熄火！我投降！'],
      defeated: ['冒着白烟变回温顺毛球！'],
    },
  },
  chomp_fluff: {
    id: 'chomp_fluff',
    name: '大嘴花毛怪',
    rarity: '精良',
    bodyColor: '#2DD4BF',
    bodyHighlight: '#99F6E4',
    bodyShadow: '#0F766E',
    cheekColor: '#FECACA',
    lore: '头顶两片小绿叶、爱做鬼脸的大嘴花毛团，看到认真学习的孩子就合不上嘴。',
    quotes: {
      fierce: ['啊呜！一口吃掉拖延症！'],
      alert: ['咬、咬空了？'],
      scared: ['牙齿在打颤啦！'],
      begging: ['不敢张嘴吓人啦饶命！'],
      defeated: ['吐着小舌头倒地啦…'],
    },
  },
  cat_tail_fluff: {
    id: 'cat_tail_fluff',
    name: '猫咪尾毛怪',
    rarity: '常见',
    bodyColor: '#FB923C',
    bodyHighlight: '#FED7AA',
    bodyShadow: '#C2410C',
    cheekColor: '#FFEDD5',
    lore: '长着三角猫耳和卷卷长尾巴的淘气橘猫毛毛团，最爱压在作业本上。',
    quotes: {
      fierce: ['喵呜！不许拿走作业本！'],
      alert: ['胡须翘起来啦！'],
      scared: ['喵…尾巴炸毛啦！'],
      begging: ['呼噜噜投降，给你踩奶！'],
      defeated: ['翻肚皮睡着冒小幽灵…'],
    },
  },
  ghost_fluff: {
    id: 'ghost_fluff',
    name: '小幽灵毛怪',
    rarity: '精良',
    bodyColor: '#818CF8',
    bodyHighlight: '#C7D2FE',
    bodyShadow: '#4338CA',
    cheekColor: '#E0E7FF',
    lore: '原本就是半漂浮的小幽灵毛毛团，被你打败时会冒出“双重灵魂出窍”！',
    quotes: {
      fierce: ['呜呜呜——怕不怕我呀？'],
      alert: ['咦？居然一点都不怕？'],
      scared: ['我才是被吓到的那个！'],
      begging: ['幽灵也要吓哭啦！'],
      defeated: ['双重灵魂出窍飘走咯~'],
    },
  },
  crystal_fluff: {
    id: 'crystal_fluff',
    name: '水晶龙毛怪',
    rarity: '稀有',
    bodyColor: '#06B6D4',
    bodyHighlight: '#A5F3FC',
    bodyShadow: '#0E7490',
    cheekColor: '#CFFAFE',
    lore: '头顶闪耀晶莹冰晶角的小龙毛毛团，体内常常藏着高价值的蓝/红宝石！',
    quotes: {
      fierce: ['闪耀水晶之力！接招！'],
      alert: ['水晶出现小裂纹啦！'],
      scared: ['哗啦…光辉暗下去啦！'],
      begging: ['宝石给你，别再打啦！'],
      defeated: ['变成冰凉凉的毛球…'],
    },
  },
};

export const SPECIES_ORDER: MonsterSpeciesId[] = [
  'ink_fluff',
  'math_fluff',
  'abc_fluff',
  'book_dragon',
  'unicorn_fluff',
  'bunny_fluff',
  'hedgehog_fluff',
  'thunder_cloud',
  'mushroom_fluff',
  'gear_fluff',
  'candy_fluff',
  'volcano_fluff',
  'chomp_fluff',
  'cat_tail_fluff',
  'ghost_fluff',
  'crystal_fluff',
];

/** 可分配给日常作业任务的小怪池（15 种，不含阅读大 BOSS） */
export const TASK_MONSTER_POOL: MonsterSpeciesId[] = SPECIES_ORDER.filter(
  (id) => id !== 'book_dragon'
);

/** 为某项作业分配一只不重复的毛毛团怪兽物种 */
export function pickSpeciesForTask(
  factionId: MonsterId,
  usedSpecies: Set<MonsterSpeciesId>,
  isFirstInFaction: boolean
): MonsterSpeciesId {
  if (factionId === 'reading') return 'book_dragon';

  // 每个阵营第一项优先保留对应升级版元老怪兽（只要未重复）
  const signature: Record<FactionId, MonsterSpeciesId> = {
    chinese: 'ink_fluff',
    math: 'math_fluff',
    english: 'abc_fluff',
  };
  if (isFirstInFaction && !usedSpecies.has(signature[factionId])) {
    return signature[factionId];
  }

  const available = TASK_MONSTER_POOL.filter((id) => !usedSpecies.has(id));
  const pool = available.length > 0 ? available : TASK_MONSTER_POOL;
  return pool[Math.floor(Math.random() * pool.length)];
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
    lore: '每完成一项语文作业，就击败一只守关毛毛怪并掉落闪亮宝石！',
    quotes: MONSTER_SPECIES.ink_fluff.quotes,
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
    lore: '每完成一项数学作业，就击败一只守关毛毛怪并掉落闪亮宝石！',
    quotes: MONSTER_SPECIES.math_fluff.quotes,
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
    lore: '每完成一项英语作业，就击败一只守关毛毛怪并掉落闪亮宝石！',
    quotes: MONSTER_SPECIES.abc_fluff.quotes,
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
    lore: '每日最强大的终极大 BOSS！击退三阵营全部小怪并完成阅读，即可破盾释放终极一击！',
    quotes: MONSTER_SPECIES.book_dragon.quotes,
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
  { id: 'hero_knight', name: '元气小骑士', emoji: '🛡️', bg: '#FFEDD5' },
  { id: 'hero_mage', name: '星光小法师', emoji: '🧙', bg: '#EDE9FE' },
  { id: 'hero_astro', name: '太空小勇者', emoji: '👩‍🚀', bg: '#DBEAFE' },
  { id: 'hero_cat', name: '喵喵小侠客', emoji: '🐱', bg: '#FCE7F3' },
];

export const HAIR_COLORS = [
  { id: 'brown', label: '栗子棕', hex: '#5C3D2E' },
  { id: 'black', label: '乌黑', hex: '#2B2129' },
  { id: 'gold', label: '阳光金', hex: '#EAB308' },
  { id: 'pink', label: '樱花粉', hex: '#EC4899' },
  { id: 'blue', label: '星空蓝', hex: '#3B82F6' },
  { id: 'orange', label: '暖橘红', hex: '#F97316' },
];

/** v3.0 平衡后宝石掉率：一任务一怪兽 -> 小怪 65% 绿 / 28% 蓝 / 7% 红；BOSS 保底红/粉 */
export function rollMonsterGems(monsterId: MonsterId, streakDays: number): GemType[] {
  const r = Math.random();
  if (monsterId === 'reading') {
    const pinkChance = streakDays >= 6 ? 1.0 : streakDays >= 2 ? 0.7 : 0.45;
    const primary: GemType = r < pinkChance ? 'pink' : 'red';
    const bonusRoll = Math.random();
    const bonus: GemType = bonusRoll < 0.35 ? 'red' : bonusRoll < 0.75 ? 'blue' : 'green';
    return [primary, bonus];
  }
  if (r < 0.65) return ['green'];
  if (r < 0.93) return ['blue'];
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

/** v3.0 拟人化主角 5 部位 DIY 换装与武器商店 */
export const VIRTUAL_SHOP_ITEMS: VirtualItem[] = [
  // ---- 发型 ----
  {
    id: 'hair_spiky',
    name: '元气刺猬短发',
    category: 'hair',
    cost: 0,
    minLevel: 1,
    emoji: '👦',
    description: '清爽干练的少年短发，免费默认款！',
  },
  {
    id: 'hair_bob',
    name: '蓬松波波短发',
    category: 'hair',
    cost: 0,
    minLevel: 1,
    emoji: '👧',
    description: '圆嘟嘟超可爱的齐刘海发型，免费！',
  },
  {
    id: 'hair_twin',
    name: '活力双马尾',
    category: 'hair',
    cost: 10,
    minLevel: 1,
    emoji: '🎀',
    description: '跑起来一甩一甩的元气双马尾！',
  },
  {
    id: 'hair_hero',
    name: '酷炫勇者翘毛',
    category: 'hair',
    cost: 16,
    minLevel: 2,
    emoji: '⚡',
    description: '动漫主角同款飘逸发型，帅气加倍！',
  },

  // ---- 头饰/眼镜 ----
  {
    id: 'hg_none',
    name: '清爽无头饰',
    category: 'headgear',
    cost: 0,
    minLevel: 1,
    emoji: '✨',
    description: '露出元气小脸蛋！',
  },
  {
    id: 'hg_glasses',
    name: '学霸圆框眼镜',
    category: 'headgear',
    cost: 8,
    minLevel: 1,
    emoji: '👓',
    description: '戴上它答题准确率直线上升！',
  },
  {
    id: 'hg_catears',
    name: '萌萌猫耳发箍',
    category: 'headgear',
    cost: 14,
    minLevel: 1,
    emoji: '😺',
    description: '喵呜！软萌可爱的小猫耳朵！',
  },
  {
    id: 'hg_wizard',
    name: '星光魔法尖帽',
    category: 'headgear',
    cost: 22,
    minLevel: 2,
    emoji: '🧙',
    description: '缀着金色星星的神秘法师帽！',
  },
  {
    id: 'hg_crown',
    name: '黄金王者小皇冠',
    category: 'headgear',
    cost: 36,
    minLevel: 4,
    emoji: '👑',
    description: '打败无数怪兽的小王者专属皇冠！',
  },

  // ---- 武器 ----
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

  // ---- 服装/披风 ----
  {
    id: 'skin_default',
    name: '初心冒险服',
    category: 'skin',
    cost: 0,
    minLevel: 1,
    emoji: '👕',
    description: '轻便舒适的日常打怪装扮。',
    color: '#3B82F6',
  },
  {
    id: 'skin_cape',
    name: '红披风小超人',
    category: 'skin',
    cost: 12,
    minLevel: 1,
    emoji: '🦸',
    description: '披上威风凛凛的飞扬红披风！',
    color: '#EF4444',
  },
  {
    id: 'skin_dino',
    name: '小恐龙连体衣',
    category: 'skin',
    cost: 25,
    minLevel: 3,
    emoji: '🦖',
    description: '嗷呜！比毛毛怪还要霸气可爱！',
    color: '#22C55E',
  },
  {
    id: 'skin_crown',
    name: '星空大法师袍',
    category: 'skin',
    cost: 45,
    minLevel: 5,
    emoji: '🌌',
    description: '点缀星辰的深紫魔法战袍！',
    color: '#8B5CF6',
  },

  // ---- 脚边萌宠 ----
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
    3: { level: 3, name: '黄金雷霆神犬', emoji: '🦮', assistText: '⚡ 雷霆神犬超级连击！', needExpToNext: 999 },
  },
  pet_cat: {
    1: { level: 1, name: '奶团小奶猫', emoji: '🐱', assistText: '🐱 小奶猫肉垫拍击！', needExpToNext: 30 },
    2: { level: 2, name: '棉花糖剑客猫', emoji: '🐈', assistText: '🐈 剑客猫喵喵旋风斩！', needExpToNext: 60 },
    3: { level: 3, name: '星辰魔法猫王', emoji: '🐈‍⬛', assistText: '🌟 魔法猫王星光制裁！', needExpToNext: 999 },
  },
  pet_dragon: {
    1: { level: 1, name: '蛋壳小火龙', emoji: '🦎', assistText: '🦎 小火龙喷出小火星！', needExpToNext: 30 },
    2: { level: 2, name: '烈焰飞天龙', emoji: '🐲', assistText: '🐲 飞天龙烈焰吐息！', needExpToNext: 60 },
    3: { level: 3, name: '传说圣光巨龙', emoji: '🐉', assistText: '🔥 圣光巨龙终极龙息！', needExpToNext: 999 },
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
  { id: 'collector_8', title: '毛毛怪收集家', description: '在 16 种毛毛团图鉴中点亮至少 8 种', emoji: '📖' },
];
