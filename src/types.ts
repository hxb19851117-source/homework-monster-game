export type FactionId = 'chinese' | 'math' | 'english';
export type MonsterId = FactionId | 'reading';
export type GemType = 'green' | 'blue' | 'red' | 'pink';
export type MonsterStage = 'fierce' | 'alert' | 'scared' | 'begging' | 'defeated';
export type SeasonId = 'classic' | 'dino' | 'ocean' | 'dessert';

export interface HomeworkTask {
  id: string;
  title: string;
  done: boolean;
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
  equippedWeapon: string;
  equippedSkin: string;
  equippedPet: string;
  unlockedItems: string[];
  gemBag: GemBag;
  /** 置顶大心愿 ID */
  pinnedRewardId: string | null;
  /** 连胜保护卡数量 */
  streakShields: number;
  /** 宠物小饼干数量 */
  petSnacks: number;
  /** 各宠物养成进化进度 */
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

export interface VirtualItem {
  id: string;
  name: string;
  category: 'weapon' | 'skin' | 'pet';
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
  /** 按赛季记录击败次数 */
  seasonCounts?: Partial<Record<SeasonId, number>>;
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
  /** auto 按周自动轮换，或手动指定赛季 */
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
  unlockedAchievements: string[];
  auditLogs: AuditLogEntry[];
}

export interface BattleRewardPopup {
  monsterId: MonsterId;
  monsterName: string;
  gems: GemType[];
  expGained: number;
  isBoss: boolean;
  waitingApproval?: boolean;
  bonusLabel?: string;
}
