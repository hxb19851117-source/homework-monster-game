export type FactionId = 'chinese' | 'math' | 'english';
export type MonsterId = FactionId | 'reading';
export type GemType = 'green' | 'blue' | 'red' | 'pink';
export type MonsterStage = 'fierce' | 'alert' | 'scared' | 'begging' | 'defeated';
export type SeasonId = 'classic' | 'dino' | 'ocean' | 'dessert';

/** 16 种独立造型毛毛团怪兽（原有 4 种升级 + 新增 12 种） */
export type MonsterSpeciesId =
  | 'ink_fluff'
  | 'math_fluff'
  | 'abc_fluff'
  | 'book_dragon'
  | 'unicorn_fluff'
  | 'bunny_fluff'
  | 'hedgehog_fluff'
  | 'thunder_cloud'
  | 'mushroom_fluff'
  | 'gear_fluff'
  | 'candy_fluff'
  | 'volcano_fluff'
  | 'chomp_fluff'
  | 'cat_tail_fluff'
  | 'ghost_fluff'
  | 'crystal_fluff';

export interface HomeworkTask {
  id: string;
  title: string;
  done: boolean;
  /** v3.0: 每个作业任务绑定 1 只专属毛毛团怪兽 */
  speciesId?: MonsterSpeciesId;
  droppedGems?: GemType[];
  rewardClaimed?: boolean;
  approved?: boolean;
}

export interface FactionState {
  tasks: HomeworkTask[];
  defeated: boolean;
  approved: boolean;
  rewardClaimed: boolean;
  droppedGems: GemType[];
}

export interface ReadingBossState {
  tasks: HomeworkTask[];
  minutesCompleted: number;
  targetMinutes: number;
  defeated: boolean;
  approved: boolean;
  rewardClaimed: boolean;
  droppedGems: GemType[];
}

export interface TodayState {
  date: string; // YYYY-MM-DD
  seasonId: SeasonId;
  isRestDay: boolean; // 请假免战日
  factions: Record<FactionId, FactionState>;
  readingBoss: ReadingBossState;
}

export interface DailyHistoryRecord {
  date: string;
  seasonId: SeasonId;
  defeatedMonsters: number;
  bossCleared: boolean;
  readingMinutes: number;
  coinsEarned: number;
  isRestDay: boolean;
  shieldUsed: boolean;
}

export interface GemBag {
  green: number;
  blue: number;
  red: number;
  pink: number;
}

export interface PetProgress {
  level: 1 | 2 | 3;
  exp: number;
  feedsCount: number;
}

export interface HeroProfile {
  heroName: string;
  avatarId: string;
  level: number;
  exp: number;
  coins: number;
  totalCoinsEarned: number;
  streakDays: number;
  lastClearedDate: string | null;
  /** 拟人化 Q 版主角 5 部位自由搭配 */
  equippedHair: string;
  hairColor: string;
  equippedHeadgear: string;
  equippedWeapon: string;
  equippedSkin: string;
  equippedPet: string;
  unlockedItems: string[];
  gemBag: GemBag;
  pinnedRewardId: string | null;
  streakShields: number;
  petSnacks: number;
  petProgress: Record<string, PetProgress>;
}

export interface RealReward {
  id: string;
  title: string;
  cost: number;
  emoji: string;
  description?: string;
}

export interface Voucher {
  id: string;
  rewardId: string;
  rewardTitle: string;
  emoji: string;
  cost: number;
  redeemedAt: string;
  used: boolean;
  usedAt?: string;
}

export type VirtualCategory = 'hair' | 'headgear' | 'weapon' | 'skin' | 'pet';

export interface VirtualItem {
  id: string;
  name: string;
  category: VirtualCategory;
  cost: number;
  minLevel: number;
  emoji: string;
  description: string;
  attackEffectLabel?: string;
  color?: string;
}

export interface BestiaryEntry {
  monsterId: MonsterId;
  defeatedCount: number;
  firstDefeatedAt: string | null;
  seasonCounts?: Partial<Record<SeasonId, number>>;
}

export interface SpeciesBestiaryEntry {
  speciesId: MonsterSpeciesId;
  defeatedCount: number;
  firstDefeatedAt: string | null;
}

export interface TemplatesConfig {
  weekday: Record<MonsterId, string[]>;
  weekend: Record<MonsterId, string[]>;
}

export interface CloudSyncConfig {
  enabled: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
  familyCode: string;
  lastSyncedAt: string | null;
}

export interface GameSettings {
  parentPin: string;
  requireParentApproval: boolean;
  soundEnabled: boolean;
  readingTargetMinutes: number;
  lockChildTaskEdit: boolean;
  seasonMode: 'auto' | SeasonId;
  cloudSync: CloudSyncConfig;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  message: string;
}

export interface GameState {
  version: string;
  updatedAt: number;
  profile: HeroProfile;
  settings: GameSettings;
  templates: TemplatesConfig;
  todayState: TodayState;
  dailyHistory: DailyHistoryRecord[];
  shop: {
    realRewards: RealReward[];
    vouchers: Voucher[];
  };
  bestiary: Record<MonsterId, BestiaryEntry>;
  /** v3.0: 16 种毛毛团怪兽物种图鉴 */
  speciesBestiary: Partial<Record<MonsterSpeciesId, SpeciesBestiaryEntry>>;
  unlockedAchievements: string[];
  auditLogs: AuditLogEntry[];
}

export interface BattleRewardPopup {
  monsterId: MonsterId;
  speciesId?: MonsterSpeciesId;
  monsterName: string;
  taskTitle?: string;
  gems: GemType[];
  expGained: number;
  isBoss: boolean;
  waitingApproval?: boolean;
  bonusLabel?: string;
  /** 是否先播放 1.5 秒对决战斗舞台动画 */
  showBattleStage?: boolean;
}
