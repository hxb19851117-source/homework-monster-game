export type FactionId = 'chinese' | 'math' | 'english';
export type MonsterId = FactionId | 'reading';
export type GemType = 'green' | 'blue' | 'red' | 'pink';
export type MonsterStage = 'fierce' | 'alert' | 'scared' | 'begging' | 'defeated';

export interface HomeworkTask {
  id: string;
  title: string;
  done: boolean;
}

export interface FactionState {
  tasks: HomeworkTask[];
  /** 是否已全部完成并触发过击败（若开启家长验收则需 approved 后才结算宝石） */
  defeated: boolean;
  /** 家长验收状态 */
  approved: boolean;
  /** 今日是否已领取该怪兽掉落奖励 */
  rewardClaimed: boolean;
  /** 今日掉落的宝石记录 */
  droppedGems: GemType[];
}

export interface ReadingBossState {
  tasks: HomeworkTask[];
  minutesCompleted: number;
  targetMinutes: number;
  /** 是否已完成终极一击斩杀 */
  defeated: boolean;
  approved: boolean;
  rewardClaimed: boolean;
  droppedGems: GemType[];
}

export interface TodayState {
  date: string; // YYYY-MM-DD
  factions: Record<FactionId, FactionState>;
  readingBoss: ReadingBossState;
}

export interface GemBag {
  green: number;
  blue: number;
  red: number;
  pink: number;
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
}

export interface TemplatesConfig {
  weekday: Record<MonsterId, string[]>;
  weekend: Record<MonsterId, string[]>;
}

export interface GameSettings {
  parentPin: string;
  requireParentApproval: boolean;
  soundEnabled: boolean;
  readingTargetMinutes: number;
  lockChildTaskEdit: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  message: string;
}

export interface GameState {
  version: string;
  profile: HeroProfile;
  settings: GameSettings;
  templates: TemplatesConfig;
  todayState: TodayState;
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
}
