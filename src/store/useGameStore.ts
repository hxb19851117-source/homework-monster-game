import { useState, useEffect, useCallback, useRef } from 'react';
import type {
  BattleRewardPopup,
  CloudSyncConfig,
  DailyHistoryRecord,
  FactionId,
  GameState,
  GemType,
  HomeworkTask,
  MonsterId,
  MonsterSpeciesId,
  PetProgress,
  RealReward,
  SeasonId,
  TemplatesConfig,
  TodayState,
} from '../types';
import {
  DEFAULT_REAL_REWARDS,
  DEFAULT_TEMPLATES,
  GEM_CONFIG,
  MONSTER_META,
  MONSTER_SPECIES,
  PET_EVOLUTIONS,
  PET_SNACK_COST,
  QUALITY_BONUSES,
  STREAK_SHIELD_COST,
  VIRTUAL_SHOP_ITEMS,
  getAutoSeasonForDate,
  getExpForNextLevel,
  getSeasonalMonsterName,
  pickSpeciesForTask,
  rollMonsterGems,
} from '../data/gameConfig';
import { sound } from '../utils/sound';
import { pullStateFromCloud, pushStateToCloud } from '../utils/cloudSync';

const STORAGE_KEY = 'homework_monster_adventure_v1';

export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateStr(todayStr: string): string {
  const [y, m, d] = todayStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function isWeekendDate(dateStr: string): boolean {
  const [y, m, d] = dateStr.split('-').map(Number);
  const day = new Date(y, m - 1, d).getDay();
  return day === 0 || day === 6;
}

function makeTasksWithSpecies(
  titles: string[],
  factionId: MonsterId,
  usedSpecies: Set<MonsterSpeciesId>
): HomeworkTask[] {
  return titles.map((title, idx) => {
    const speciesId = pickSpeciesForTask(factionId, usedSpecies, idx === 0);
    usedSpecies.add(speciesId);
    return {
      id: `${factionId}_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      title,
      done: false,
      speciesId,
      droppedGems: [],
      rewardClaimed: false,
      approved: false,
    };
  });
}

function resolveSeason(dateStr: string, seasonMode: 'auto' | SeasonId): SeasonId {
  return seasonMode === 'auto' ? getAutoSeasonForDate(dateStr) : seasonMode;
}

export function createTodayState(
  dateStr: string,
  templates: TemplatesConfig,
  readingTargetMinutes: number,
  seasonId: SeasonId
): TodayState {
  const tpl = isWeekendDate(dateStr) ? templates.weekend : templates.weekday;
  const usedSpecies = new Set<MonsterSpeciesId>();
  const makeFaction = (fid: FactionId) => {
    const tasks = makeTasksWithSpecies(tpl[fid], fid, usedSpecies);
    return {
      tasks,
      defeated: tasks.length === 0,
      approved: tasks.length === 0,
      rewardClaimed: tasks.length === 0,
      droppedGems: [] as GemType[],
    };
  };
  return {
    date: dateStr,
    seasonId,
    isRestDay: false,
    factions: {
      chinese: makeFaction('chinese'),
      math: makeFaction('math'),
      english: makeFaction('english'),
    },
    readingBoss: {
      tasks: makeTasksWithSpecies(tpl.reading, 'reading', usedSpecies),
      minutesCompleted: 0,
      targetMinutes: readingTargetMinutes,
      defeated: false,
      approved: false,
      rewardClaimed: false,
      droppedGems: [],
    },
  };
}

function collectUsedSpecies(today: TodayState): Set<MonsterSpeciesId> {
  const used = new Set<MonsterSpeciesId>();
  (['chinese', 'math', 'english'] as FactionId[]).forEach((fid) => {
    today.factions[fid].tasks.forEach((t) => {
      if (t.speciesId) used.add(t.speciesId);
    });
  });
  return used;
}

function createDefaultCloudSync(): CloudSyncConfig {
  return {
    enabled: false,
    supabaseUrl: '',
    supabaseAnonKey: '',
    familyCode: '',
    lastSyncedAt: null,
  };
}

export function createInitialState(): GameState {
  const today = getTodayDateStr();
  const seasonId = getAutoSeasonForDate(today);
  return {
    version: '3.0.0',
    updatedAt: Date.now(),
    profile: {
      heroName: '作业小勇士',
      avatarId: 'hero_knight',
      level: 1,
      exp: 0,
      coins: 0,
      totalCoinsEarned: 0,
      streakDays: 0,
      lastClearedDate: null,
      equippedHair: 'hair_spiky',
      hairColor: '#5C3D2E',
      equippedHeadgear: 'hg_none',
      equippedWeapon: 'wood_sword',
      equippedSkin: 'skin_default',
      equippedPet: 'pet_none',
      unlockedItems: ['hair_spiky', 'hair_bob', 'hg_none', 'wood_sword', 'skin_default', 'pet_none'],
      gemBag: { green: 0, blue: 0, red: 0, pink: 0 },
      pinnedRewardId: 'rw_toy',
      streakShields: 1,
      petSnacks: 1,
      petProgress: {},
    },
    settings: {
      parentPin: '1234',
      requireParentApproval: false,
      soundEnabled: true,
      readingTargetMinutes: 20,
      lockChildTaskEdit: false,
      seasonMode: 'auto',
      cloudSync: createDefaultCloudSync(),
    },
    templates: DEFAULT_TEMPLATES,
    todayState: createTodayState(today, DEFAULT_TEMPLATES, 20, seasonId),
    dailyHistory: [],
    shop: {
      realRewards: DEFAULT_REAL_REWARDS,
      vouchers: [],
    },
    bestiary: {
      chinese: { monsterId: 'chinese', defeatedCount: 0, firstDefeatedAt: null, seasonCounts: {} },
      math: { monsterId: 'math', defeatedCount: 0, firstDefeatedAt: null, seasonCounts: {} },
      english: { monsterId: 'english', defeatedCount: 0, firstDefeatedAt: null, seasonCounts: {} },
      reading: { monsterId: 'reading', defeatedCount: 0, firstDefeatedAt: null, seasonCounts: {} },
    },
    speciesBestiary: {},
    unlockedAchievements: [],
    auditLogs: [],
  };
}

/** 兼容升级 v1.0 / v2.0 老存档至 v3.0 */
function migrateState(raw: Partial<GameState>): GameState {
  const base = createInitialState();
  const today = getTodayDateStr();
  const seasonMode = raw.settings?.seasonMode || 'auto';
  const defaultSeason = resolveSeason(raw.todayState?.date || today, seasonMode);

  const unlockedSet = new Set([
    ...(base.profile.unlockedItems),
    ...(raw.profile?.unlockedItems || []),
  ]);

  let migratedToday = raw.todayState
    ? {
        ...raw.todayState,
        seasonId: raw.todayState.seasonId || defaultSeason,
        isRestDay: raw.todayState.isRestDay ?? false,
      }
    : base.todayState;

  // 为老存档的今日任务补齐专属怪兽 speciesId
  const used = collectUsedSpecies(migratedToday);
  const ensureFactionTasks = (fid: FactionId) => {
    const f = migratedToday.factions[fid];
    const nextTasks = f.tasks.map((t, idx) => {
      if (t.speciesId && MONSTER_SPECIES[t.speciesId]) return t;
      const speciesId = pickSpeciesForTask(fid, used, idx === 0);
      used.add(speciesId);
      return {
        ...t,
        speciesId,
        droppedGems: t.droppedGems || [],
        rewardClaimed: t.rewardClaimed ?? f.rewardClaimed,
        approved: t.approved ?? f.approved,
      };
    });
    return { ...f, tasks: nextTasks };
  };

  migratedToday = {
    ...migratedToday,
    factions: {
      chinese: ensureFactionTasks('chinese'),
      math: ensureFactionTasks('math'),
      english: ensureFactionTasks('english'),
    },
    readingBoss: {
      ...migratedToday.readingBoss,
      tasks: migratedToday.readingBoss.tasks.map((t) => ({
        ...t,
        speciesId: t.speciesId || 'book_dragon',
      })),
    },
  };

  // 将老的 bestiary 击败次数映射到 4 个元老 speciesBestiary
  const migratedSpeciesBestiary = { ...(raw.speciesBestiary || {}) };
  const mapOld: Array<[MonsterId, MonsterSpeciesId]> = [
    ['chinese', 'ink_fluff'],
    ['math', 'math_fluff'],
    ['english', 'abc_fluff'],
    ['reading', 'book_dragon'],
  ];
  mapOld.forEach(([mid, sid]) => {
    const oldEntry = raw.bestiary?.[mid];
    if (oldEntry && oldEntry.defeatedCount > 0 && !migratedSpeciesBestiary[sid]) {
      migratedSpeciesBestiary[sid] = {
        speciesId: sid,
        defeatedCount: oldEntry.defeatedCount,
        firstDefeatedAt: oldEntry.firstDefeatedAt,
      };
    }
  });

  return {
    ...base,
    ...raw,
    version: '3.0.0',
    updatedAt: raw.updatedAt || Date.now(),
    profile: {
      ...base.profile,
      ...(raw.profile || {}),
      equippedHair: raw.profile?.equippedHair || base.profile.equippedHair,
      hairColor: raw.profile?.hairColor || base.profile.hairColor,
      equippedHeadgear: raw.profile?.equippedHeadgear || base.profile.equippedHeadgear,
      unlockedItems: Array.from(unlockedSet),
      pinnedRewardId:
        raw.profile && 'pinnedRewardId' in raw.profile
          ? raw.profile.pinnedRewardId ?? null
          : base.profile.pinnedRewardId,
      streakShields: raw.profile?.streakShields ?? base.profile.streakShields,
      petSnacks: raw.profile?.petSnacks ?? base.profile.petSnacks,
      petProgress: raw.profile?.petProgress || {},
    },
    settings: {
      ...base.settings,
      ...(raw.settings || {}),
      seasonMode,
      cloudSync: {
        ...createDefaultCloudSync(),
        ...(raw.settings?.cloudSync || {}),
      },
    },
    todayState: migratedToday,
    dailyHistory: Array.isArray(raw.dailyHistory) ? raw.dailyHistory : [],
    shop: {
      realRewards: raw.shop?.realRewards || base.shop.realRewards,
      vouchers: raw.shop?.vouchers || [],
    },
    bestiary: {
      chinese: { ...base.bestiary.chinese, ...(raw.bestiary?.chinese || {}) },
      math: { ...base.bestiary.math, ...(raw.bestiary?.math || {}) },
      english: { ...base.bestiary.english, ...(raw.bestiary?.english || {}) },
      reading: { ...base.bestiary.reading, ...(raw.bestiary?.reading || {}) },
    },
    speciesBestiary: migratedSpeciesBestiary,
    unlockedAchievements: raw.unlockedAchievements || [],
    auditLogs: raw.auditLogs || [],
  };
}

function summarizeTodayToHistory(todayState: TodayState, shieldUsed: boolean): DailyHistoryRecord {
  const f = todayState.factions;
  let defeatedTasks = 0;
  const allGems: GemType[] = [...todayState.readingBoss.droppedGems];

  (['chinese', 'math', 'english'] as FactionId[]).forEach((fid) => {
    f[fid].tasks.forEach((t) => {
      if (t.done) defeatedTasks += 1;
      if (t.droppedGems) allGems.push(...t.droppedGems);
    });
    if (f[fid].tasks.every((t) => !t.droppedGems || t.droppedGems.length === 0)) {
      allGems.push(...f[fid].droppedGems);
    }
  });

  const bossCleared = todayState.readingBoss.defeated;
  const coinsEarned = allGems.reduce((s, g) => s + GEM_CONFIG[g].coins, 0);

  return {
    date: todayState.date,
    seasonId: todayState.seasonId,
    defeatedMonsters: defeatedTasks + (bossCleared ? 1 : 0),
    bossCleared,
    readingMinutes: todayState.readingBoss.minutesCompleted,
    coinsEarned,
    isRestDay: todayState.isRestDay,
    shieldUsed,
  };
}

function addExpAndLevelUp(
  level: number,
  exp: number,
  gained: number
): { level: number; exp: number; leveledUp: boolean } {
  let curLevel = level;
  let curExp = exp + gained;
  let leveledUp = false;
  while (curExp >= getExpForNextLevel(curLevel)) {
    curExp -= getExpForNextLevel(curLevel);
    curLevel += 1;
    leveledUp = true;
  }
  return { level: curLevel, exp: curExp, leveledUp };
}

function appendLog(state: GameState, message: string): GameState['auditLogs'] {
  const entry = {
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toLocaleString('zh-CN'),
    message,
  };
  return [entry, ...state.auditLogs].slice(0, 80);
}

function checkAchievements(state: GameState, newGems: GemType[] = [], extra?: string[]): string[] {
  const unlocked = new Set(state.unlockedAchievements);
  const totalDefeats =
    state.bestiary.chinese.defeatedCount +
    state.bestiary.math.defeatedCount +
    state.bestiary.english.defeatedCount +
    state.bestiary.reading.defeatedCount +
    Object.values(state.speciesBestiary).reduce((s, e) => s + (e?.defeatedCount || 0), 0);

  if (totalDefeats >= 1) unlocked.add('first_defeat');
  if (state.bestiary.reading.defeatedCount >= 1) unlocked.add('first_boss');
  if (newGems.includes('pink') || state.profile.gemBag.pink > 0) unlocked.add('pink_gem');
  if (state.profile.totalCoinsEarned >= 100) unlocked.add('coin_100');
  if (state.profile.streakDays >= 3) unlocked.add('streak_3');
  if (state.profile.streakDays >= 7) unlocked.add('streak_7');
  if (Object.values(state.profile.petProgress).some((p) => p.level >= 2)) {
    unlocked.add('pet_evo');
  }
  const speciesCount = Object.values(state.speciesBestiary).filter(
    (e) => e && e.defeatedCount > 0
  ).length;
  if (speciesCount >= 8) unlocked.add('collector_8');
  extra?.forEach((a) => unlocked.add(a));
  return Array.from(unlocked);
}

function incrementSpeciesBestiary(
  speciesBestiary: GameState['speciesBestiary'],
  speciesId: MonsterSpeciesId,
  date: string
): GameState['speciesBestiary'] {
  const cur = speciesBestiary[speciesId] || {
    speciesId,
    defeatedCount: 0,
    firstDefeatedAt: null,
  };
  return {
    ...speciesBestiary,
    [speciesId]: {
      ...cur,
      defeatedCount: cur.defeatedCount + 1,
      firstDefeatedAt: cur.firstDefeatedAt || date,
    },
  };
}

function incrementBestiary(
  bestiary: GameState['bestiary'],
  monsterId: MonsterId,
  date: string,
  seasonId: SeasonId
): GameState['bestiary'] {
  const cur = bestiary[monsterId];
  const prevSeasonCounts = cur.seasonCounts || {};
  return {
    ...bestiary,
    [monsterId]: {
      ...cur,
      defeatedCount: cur.defeatedCount + 1,
      firstDefeatedAt: cur.firstDefeatedAt || date,
      seasonCounts: {
        ...prevSeasonCounts,
        [seasonId]: (prevSeasonCounts[seasonId] || 0) + 1,
      },
    },
  };
}

function loadState(): { initial: GameState; shieldNotice: string | null } {
  try {
    const rawStr = localStorage.getItem(STORAGE_KEY);
    if (!rawStr) return { initial: createInitialState(), shieldNotice: null };
    const parsed = migrateState(JSON.parse(rawStr) as Partial<GameState>);
    const today = getTodayDateStr();
    if (parsed.todayState.date !== today) {
      const yesterday = getYesterdayDateStr(today);
      const clearedYesterday = parsed.profile.lastClearedDate === yesterday;
      const wasRestDay = parsed.todayState.isRestDay && parsed.todayState.date === yesterday;

      let nextStreak = parsed.profile.streakDays;
      let nextShields = parsed.profile.streakShields;
      let shieldUsed = false;
      let shieldNotice: string | null = null;

      if (clearedYesterday || wasRestDay) {
        if (wasRestDay) {
          shieldNotice = '🌿 昨日开启了请假免战牌，连胜纪录已安全保留！';
        }
      } else if (parsed.profile.streakDays > 0 && nextShields > 0) {
        nextShields -= 1;
        shieldUsed = true;
        shieldNotice = `🛡️ 自动消耗了 1 张连胜保护卡，成功保住了 ${parsed.profile.streakDays} 天连胜纪录！`;
      } else {
        nextStreak = 0;
      }

      const histRecord = summarizeTodayToHistory(parsed.todayState, shieldUsed);
      const nextHistory = [
        histRecord,
        ...parsed.dailyHistory.filter((h) => h.date !== histRecord.date),
      ].slice(0, 90);

      const nextSeason = resolveSeason(today, parsed.settings.seasonMode);
      const nextState: GameState = {
        ...parsed,
        updatedAt: Date.now(),
        profile: {
          ...parsed.profile,
          streakDays: nextStreak,
          streakShields: nextShields,
        },
        dailyHistory: nextHistory,
        todayState: createTodayState(
          today,
          parsed.templates || DEFAULT_TEMPLATES,
          parsed.settings.readingTargetMinutes || 20,
          nextSeason
        ),
        auditLogs: shieldUsed
          ? appendLog(parsed, `系统自动消耗 1 张连胜保护卡，保住 ${parsed.profile.streakDays} 天连胜`)
          : parsed.auditLogs,
      };
      return { initial: nextState, shieldNotice };
    }
    return { initial: parsed, shieldNotice: null };
  } catch {
    return { initial: createInitialState(), shieldNotice: null };
  }
}

export function useGameStore() {
  const loadedRef = useRef<{ initial: GameState; shieldNotice: string | null } | null>(null);
  if (!loadedRef.current) {
    loadedRef.current = loadState();
  }

  const [state, setState] = useState<GameState>(() => loadedRef.current!.initial);
  const [rewardPopup, setRewardPopup] = useState<BattleRewardPopup | null>(null);
  const [levelUpBanner, setLevelUpBanner] = useState<number | null>(null);
  const [systemBanner, setSystemBanner] = useState<string | null>(() => loadedRef.current!.shieldNotice);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'ok' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState<string>('');

  const skipNextAutoPushRef = useRef(false);

  useEffect(() => {
    sound.enabled = state.settings.soundEnabled;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }

    if (state.settings.cloudSync.enabled && !skipNextAutoPushRef.current) {
      const timer = window.setTimeout(async () => {
        setSyncStatus('syncing');
        const res = await pushStateToCloud(state.settings.cloudSync, state);
        if (res.ok) {
          setSyncStatus('ok');
          setSyncMessage(`已自动同步 (${new Date().toLocaleTimeString('zh-CN')})`);
        } else {
          setSyncStatus('error');
          setSyncMessage(res.error || '同步失败');
        }
      }, 1500);
      return () => window.clearTimeout(timer);
    }
    skipNextAutoPushRef.current = false;
  }, [state]);

  const mutate = useCallback((updater: (prev: GameState) => GameState) => {
    setState((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      return { ...next, updatedAt: Date.now() };
    });
  }, []);

  const syncFromCloud = useCallback(
    async (forceOverwriteLocal = false): Promise<{ ok: boolean; msg: string }> => {
      const cfg = state.settings.cloudSync;
      if (!cfg.enabled) return { ok: false, msg: '尚未开启云端同步' };
      setSyncStatus('syncing');
      const res = await pullStateFromCloud(cfg);
      if (!res.ok) {
        setSyncStatus('error');
        setSyncMessage(res.error || '拉取失败');
        return { ok: false, msg: res.error || '拉取失败' };
      }
      if (res.notFound || !res.state) {
        const pushRes = await pushStateToCloud(cfg, state);
        if (pushRes.ok) {
          setSyncStatus('ok');
          setSyncMessage('已将本机存档上传至云端');
          return { ok: true, msg: '云端尚无数据，已将本机存档初始化上传！' };
        }
        setSyncStatus('error');
        return { ok: false, msg: pushRes.error || '上传失败' };
      }

      const remoteTime = res.updatedAt || res.state.updatedAt || 0;
      if (forceOverwriteLocal || remoteTime > state.updatedAt) {
        skipNextAutoPushRef.current = true;
        const migrated = migrateState(res.state);
        migrated.settings.cloudSync = {
          ...cfg,
          lastSyncedAt: new Date().toLocaleTimeString('zh-CN'),
        };
        setState(migrated);
        setSyncStatus('ok');
        setSyncMessage(`已从云端更新 (${new Date().toLocaleTimeString('zh-CN')})`);
        return { ok: true, msg: '已成功拉取最新云端存档！' };
      }

      const pushRes = await pushStateToCloud(cfg, state);
      if (pushRes.ok) {
        setSyncStatus('ok');
        setSyncMessage(`云端已是最新 (${new Date().toLocaleTimeString('zh-CN')})`);
        return { ok: true, msg: '本机数据最新，已同步至云端！' };
      }
      setSyncStatus('error');
      return { ok: false, msg: pushRes.error || '同步失败' };
    },
    [state]
  );

  useEffect(() => {
    if (!state.settings.cloudSync.enabled) return;
    const id = window.setInterval(() => {
      syncFromCloud(false);
    }, 35000);
    return () => window.clearInterval(id);
  }, [state.settings.cloudSync.enabled, syncFromCloud]);

  const allThreeFactionsCleared = (['chinese', 'math', 'english'] as FactionId[]).every((fid) => {
    const f = state.todayState.factions[fid];
    if (f.tasks.length === 0) return true;
    return f.tasks.every((t) => t.done) && f.defeated;
  });

  const getReadingProgress = useCallback((today: TodayState): number => {
    const rb = today.readingBoss;
    const taskTotal = rb.tasks.length;
    const taskDone = rb.tasks.filter((t) => t.done).length;
    const timeRatio = rb.targetMinutes > 0 ? Math.min(1, rb.minutesCompleted / rb.targetMinutes) : 1;
    if (taskTotal === 0) return Math.round(timeRatio * 100);
    const taskRatio = taskDone / taskTotal;
    return Math.round(Math.max(timeRatio, taskRatio) * 100);
  }, []);

  /** v3.0: 一任务一怪兽 —— 完成某项作业立即击败对应毛毛团怪兽并掉落宝石 */
  const toggleFactionTask = useCallback(
    (factionId: FactionId, taskId: string): { attacked: boolean; defeatedNow: boolean } => {
      const faction = state.todayState.factions[factionId];
      const targetTask = faction.tasks.find((t) => t.id === taskId);
      if (!targetTask) return { attacked: false, defeatedNow: false };
      if (targetTask.rewardClaimed && targetTask.done) return { attacked: false, defeatedNow: false };

      const nextDone = !targetTask.done;
      const attacked = nextDone;
      const defeatedNow = nextDone && !targetTask.rewardClaimed;

      const speciesId: MonsterSpeciesId =
        targetTask.speciesId ||
        (factionId === 'chinese' ? 'ink_fluff' : factionId === 'math' ? 'math_fluff' : 'abc_fluff');
      const monsterName = MONSTER_SPECIES[speciesId]?.name || MONSTER_META[factionId].name;

      // 在 setState 外预先掷骰，确保 100% 一致
      const rolledGems: GemType[] =
        defeatedNow && !state.settings.requireParentApproval
          ? rollMonsterGems(factionId, state.profile.streakDays)
          : [];

      const expGain = defeatedNow && !state.settings.requireParentApproval ? 25 : 10;
      let leveledUpTo: number | null = null;
      if (nextDone) {
        const sim = addExpAndLevelUp(state.profile.level, state.profile.exp, expGain);
        if (sim.leveledUp) leveledUpTo = sim.level;
      }

      mutate((prev) => {
        const curFaction = prev.todayState.factions[factionId];
        const curTask = curFaction.tasks.find((t) => t.id === taskId);
        if (!curTask || (curTask.rewardClaimed && curTask.done)) return prev;

        const nextProfile = { ...prev.profile, gemBag: { ...prev.profile.gemBag } };
        let nextBestiary = prev.bestiary;
        let nextSpeciesBestiary = prev.speciesBestiary;

        const updatedTasks = curFaction.tasks.map((t) => {
          if (t.id !== taskId) return t;
          if (!nextDone) {
            return { ...t, done: false };
          }
          if (prev.settings.requireParentApproval) {
            return { ...t, done: true, approved: false };
          }
          return {
            ...t,
            done: true,
            approved: true,
            rewardClaimed: true,
            droppedGems: rolledGems,
          };
        });

        const nowAllDone = updatedTasks.length > 0 && updatedTasks.every((t) => t.done);
        const nowAllApproved = updatedTasks.length > 0 && updatedTasks.every((t) => t.approved);

        if (nextDone && !prev.settings.requireParentApproval) {
          rolledGems.forEach((g) => {
            nextProfile.gemBag[g] += 1;
          });
          const expStep = addExpAndLevelUp(nextProfile.level, nextProfile.exp, 25);
          nextProfile.level = expStep.level;
          nextProfile.exp = expStep.exp;
          nextSpeciesBestiary = incrementSpeciesBestiary(
            nextSpeciesBestiary,
            speciesId,
            prev.todayState.date
          );
          if (nowAllDone && !curFaction.defeated) {
            nextBestiary = incrementBestiary(
              prev.bestiary,
              factionId,
              prev.todayState.date,
              prev.todayState.seasonId
            );
          }
        } else if (nextDone && prev.settings.requireParentApproval) {
          const expStep = addExpAndLevelUp(nextProfile.level, nextProfile.exp, 10);
          nextProfile.level = expStep.level;
          nextProfile.exp = expStep.exp;
        }

        const mergedFactionGems = updatedTasks.flatMap((t) => t.droppedGems || []);
        const nextFaction = {
          ...curFaction,
          tasks: updatedTasks,
          defeated: prev.settings.requireParentApproval ? nowAllApproved : nowAllDone,
          approved: nowAllApproved,
          rewardClaimed: nowAllApproved,
          droppedGems: mergedFactionGems,
        };

        const nextState: GameState = {
          ...prev,
          profile: nextProfile,
          bestiary: nextBestiary,
          speciesBestiary: nextSpeciesBestiary,
          todayState: {
            ...prev.todayState,
            factions: {
              ...prev.todayState.factions,
              [factionId]: nextFaction,
            },
          },
        };
        nextState.unlockedAchievements = checkAchievements(nextState, rolledGems);
        return nextState;
      });

      if (defeatedNow) {
        setRewardPopup({
          monsterId: factionId,
          speciesId,
          monsterName,
          taskTitle: targetTask.title,
          gems: rolledGems,
          expGained: expGain,
          isBoss: false,
          waitingApproval: state.settings.requireParentApproval,
          showBattleStage: true,
        });
      }

      if (leveledUpTo !== null) {
        const targetLv = leveledUpTo;
        setTimeout(() => {
          sound.playLevelUp();
          setLevelUpBanner(targetLv);
        }, 1850);
      }

      return { attacked, defeatedNow };
    },
    [
      state.todayState.factions,
      state.settings.requireParentApproval,
      state.profile.level,
      state.profile.exp,
      state.profile.streakDays,
      mutate,
    ]
  );

  const toggleReadingTask = useCallback(
    (taskId: string) => {
      const rb = state.todayState.readingBoss;
      const target = rb.tasks.find((t) => t.id === taskId);
      if (!target || (rb.rewardClaimed && target.done)) return;
      const nextDone = !target.done;
      let leveledUpTo: number | null = null;
      if (nextDone) {
        sound.playAttack();
        const sim = addExpAndLevelUp(state.profile.level, state.profile.exp, 15);
        if (sim.leveledUp) leveledUpTo = sim.level;
      }

      mutate((prev) => {
        const curRb = prev.todayState.readingBoss;
        const nextTasks = curRb.tasks.map((t) => (t.id === taskId ? { ...t, done: nextDone } : t));
        const nextProfile = { ...prev.profile };
        if (nextDone) {
          const expStep = addExpAndLevelUp(nextProfile.level, nextProfile.exp, 15);
          nextProfile.level = expStep.level;
          nextProfile.exp = expStep.exp;
        }
        return {
          ...prev,
          profile: nextProfile,
          todayState: {
            ...prev.todayState,
            readingBoss: { ...curRb, tasks: nextTasks },
          },
        };
      });

      if (leveledUpTo !== null) {
        const targetLv = leveledUpTo;
        setTimeout(() => {
          sound.playLevelUp();
          setLevelUpBanner(targetLv);
        }, 500);
      }
    },
    [state.todayState.readingBoss, state.profile.level, state.profile.exp, mutate]
  );

  const addReadingMinutes = useCallback(
    (minutes: number) => {
      mutate((prev) => {
        const rb = prev.todayState.readingBoss;
        const nextMin = Math.min(rb.targetMinutes, rb.minutesCompleted + minutes);
        if (nextMin === rb.minutesCompleted) return prev;
        return {
          ...prev,
          todayState: {
            ...prev.todayState,
            readingBoss: { ...rb, minutesCompleted: nextMin },
          },
        };
      });
    },
    [mutate]
  );

  const unleashBossFinisher = useCallback(() => {
    const rb = state.todayState.readingBoss;
    if (rb.rewardClaimed) return;
    const bossName = getSeasonalMonsterName('reading', state.todayState.seasonId);

    if (state.settings.requireParentApproval) {
      setRewardPopup({
        monsterId: 'reading',
        speciesId: 'book_dragon',
        monsterName: bossName,
        taskTitle: '每日阅读终极挑战',
        gems: [],
        expGained: 0,
        isBoss: true,
        waitingApproval: true,
        showBattleStage: true,
      });
      return;
    }

    const today = state.todayState.date;
    const alreadyClearedToday = state.profile.lastClearedDate === today;
    const nextStreak = alreadyClearedToday ? state.profile.streakDays : state.profile.streakDays + 1;
    const droppedGems = rollMonsterGems('reading', nextStreak);
    const expSim = addExpAndLevelUp(state.profile.level, state.profile.exp, 60);

    mutate((prev) => {
      const curRb = prev.todayState.readingBoss;
      if (curRb.rewardClaimed) return prev;

      const nextBag = { ...prev.profile.gemBag };
      droppedGems.forEach((g) => {
        nextBag[g] += 1;
      });
      const expRes = addExpAndLevelUp(prev.profile.level, prev.profile.exp, 60);

      const nextState: GameState = {
        ...prev,
        profile: {
          ...prev.profile,
          level: expRes.level,
          exp: expRes.exp,
          streakDays: nextStreak,
          lastClearedDate: today,
          gemBag: nextBag,
        },
        bestiary: incrementBestiary(prev.bestiary, 'reading', today, prev.todayState.seasonId),
        speciesBestiary: incrementSpeciesBestiary(prev.speciesBestiary, 'book_dragon', today),
        todayState: {
          ...prev.todayState,
          readingBoss: {
            ...curRb,
            defeated: true,
            approved: true,
            rewardClaimed: true,
            droppedGems,
          },
        },
      };
      nextState.unlockedAchievements = checkAchievements(nextState, droppedGems);
      return nextState;
    });

    setRewardPopup({
      monsterId: 'reading',
      speciesId: 'book_dragon',
      monsterName: bossName,
      taskTitle: '每日阅读终极挑战',
      gems: droppedGems,
      expGained: 60,
      isBoss: true,
      showBattleStage: true,
    });

    if (expSim.leveledUp) {
      setTimeout(() => {
        sound.playLevelUp();
        setLevelUpBanner(expSim.level);
      }, 2100);
    }
  }, [
    state.todayState.readingBoss,
    state.todayState.date,
    state.todayState.seasonId,
    state.settings.requireParentApproval,
    state.profile.lastClearedDate,
    state.profile.streakDays,
    state.profile.level,
    state.profile.exp,
    mutate,
  ]);

  const addTodayTask = useCallback(
    (monsterId: MonsterId, title: string) => {
      const clean = title.trim();
      if (!clean) return;
      mutate((prev) => {
        const used = collectUsedSpecies(prev.todayState);
        const speciesId = pickSpeciesForTask(monsterId, used, false);
        const newTask: HomeworkTask = {
          id: `${monsterId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title: clean,
          done: false,
          speciesId,
          droppedGems: [],
          rewardClaimed: false,
          approved: false,
        };
        if (monsterId === 'reading') {
          return {
            ...prev,
            todayState: {
              ...prev.todayState,
              readingBoss: {
                ...prev.todayState.readingBoss,
                tasks: [...prev.todayState.readingBoss.tasks, newTask],
              },
            },
          };
        }
        const f = prev.todayState.factions[monsterId];
        return {
          ...prev,
          todayState: {
            ...prev.todayState,
            factions: {
              ...prev.todayState.factions,
              [monsterId]: {
                ...f,
                tasks: [...f.tasks, newTask],
                defeated: false,
                approved: false,
                rewardClaimed: false,
              },
            },
          },
        };
      });
    },
    [mutate]
  );

  const removeTodayTask = useCallback(
    (monsterId: MonsterId, taskId: string) => {
      mutate((prev) => {
        if (monsterId === 'reading') {
          return {
            ...prev,
            todayState: {
              ...prev.todayState,
              readingBoss: {
                ...prev.todayState.readingBoss,
                tasks: prev.todayState.readingBoss.tasks.filter((t) => t.id !== taskId),
              },
            },
          };
        }
        const f = prev.todayState.factions[monsterId];
        const target = f.tasks.find((t) => t.id === taskId);
        if (target?.rewardClaimed) return prev;
        const remaining = f.tasks.filter((t) => t.id !== taskId);
        const allDone = remaining.length === 0 || remaining.every((t) => t.done);
        return {
          ...prev,
          todayState: {
            ...prev.todayState,
            factions: {
              ...prev.todayState.factions,
              [monsterId]: {
                ...f,
                tasks: remaining,
                defeated: allDone,
              },
            },
          },
        };
      });
    },
    [mutate]
  );

  const exchangeOneGem = useCallback(
    (gemType: GemType): number => {
      if (state.profile.gemBag[gemType] <= 0) return 0;
      const earned = GEM_CONFIG[gemType].coins;
      sound.playCoin();
      mutate((prev) => {
        if (prev.profile.gemBag[gemType] <= 0) return prev;
        const nextState: GameState = {
          ...prev,
          profile: {
            ...prev.profile,
            coins: prev.profile.coins + earned,
            totalCoinsEarned: prev.profile.totalCoinsEarned + earned,
            gemBag: {
              ...prev.profile.gemBag,
              [gemType]: prev.profile.gemBag[gemType] - 1,
            },
          },
        };
        nextState.unlockedAchievements = checkAchievements(nextState);
        return nextState;
      });
      return earned;
    },
    [state.profile.gemBag, mutate]
  );

  const exchangeAllGems = useCallback((): { totalCoins: number; formula: string } => {
    const bag = state.profile.gemBag;
    const parts: string[] = [];
    let total = 0;
    (['pink', 'red', 'blue', 'green'] as GemType[]).forEach((g) => {
      const count = bag[g];
      if (count > 0) {
        const unit = GEM_CONFIG[g].coins;
        parts.push(`${count}×${unit}`);
        total += count * unit;
      }
    });
    if (total === 0) return { totalCoins: 0, formula: '' };

    sound.playCoin();
    mutate((prev) => {
      const nextState: GameState = {
        ...prev,
        profile: {
          ...prev.profile,
          coins: prev.profile.coins + total,
          totalCoinsEarned: prev.profile.totalCoinsEarned + total,
          gemBag: { green: 0, blue: 0, red: 0, pink: 0 },
        },
      };
      nextState.unlockedAchievements = checkAchievements(nextState);
      return nextState;
    });
    return { totalCoins: total, formula: `${parts.join(' + ')} = ${total} 金币！` };
  }, [state.profile.gemBag, mutate]);

  const pinRealReward = useCallback(
    (rewardId: string | null) => {
      sound.playClick();
      mutate((prev) => ({
        ...prev,
        profile: { ...prev.profile, pinnedRewardId: rewardId },
      }));
    },
    [mutate]
  );

  const redeemRealReward = useCallback(
    (rewardId: string): boolean => {
      const target = state.shop.realRewards.find((r) => r.id === rewardId);
      if (!target || state.profile.coins < target.cost) return false;
      sound.playCoin();
      mutate((prev) => {
        const item = prev.shop.realRewards.find((r) => r.id === rewardId);
        if (!item || prev.profile.coins < item.cost) return prev;
        const voucher = {
          id: `V-${Date.now().toString().slice(-6)}`,
          rewardId: item.id,
          rewardTitle: item.title,
          emoji: item.emoji,
          cost: item.cost,
          redeemedAt: new Date().toLocaleString('zh-CN'),
          used: false,
        };
        return {
          ...prev,
          profile: {
            ...prev.profile,
            coins: prev.profile.coins - item.cost,
          },
          shop: {
            ...prev.shop,
            vouchers: [voucher, ...prev.shop.vouchers],
          },
          auditLogs: appendLog(prev, `孩子兑换了现实心愿「${item.title}」（-${item.cost}金币）`),
        };
      });
      return true;
    },
    [state.profile.coins, state.shop.realRewards, mutate]
  );

  /** 支持 5 部位 DIY 装备购买与穿戴 */
  const buyOrEquipVirtualItem = useCallback(
    (itemId: string): { ok: boolean; msg: string } => {
      const item = VIRTUAL_SHOP_ITEMS.find((i) => i.id === itemId);
      if (!item) return { ok: false, msg: '物品不存在' };
      const owned = state.profile.unlockedItems.includes(itemId);

      if (!owned) {
        if (state.profile.level < item.minLevel) {
          return { ok: false, msg: `需要达到 Lv.${item.minLevel} 才能解锁` };
        }
        if (state.profile.coins < item.cost) {
          return { ok: false, msg: '金币还不够哦，多打怪攒宝石吧！' };
        }
        sound.playCoin();
      } else {
        sound.playClick();
      }

      mutate((prev) => {
        const isOwned = prev.profile.unlockedItems.includes(itemId);
        const nextCoins = isOwned ? prev.profile.coins : prev.profile.coins - item.cost;
        const nextUnlocked = isOwned
          ? prev.profile.unlockedItems
          : [...prev.profile.unlockedItems, itemId];
        const nextProfile = {
          ...prev.profile,
          coins: nextCoins,
          unlockedItems: nextUnlocked,
          petProgress: { ...prev.profile.petProgress },
        };
        if (item.category === 'hair') nextProfile.equippedHair = itemId;
        if (item.category === 'headgear') nextProfile.equippedHeadgear = itemId;
        if (item.category === 'weapon') nextProfile.equippedWeapon = itemId;
        if (item.category === 'skin') nextProfile.equippedSkin = itemId;
        if (item.category === 'pet') {
          nextProfile.equippedPet = itemId;
          if (itemId !== 'pet_none' && !nextProfile.petProgress[itemId]) {
            nextProfile.petProgress[itemId] = { level: 1, exp: 0, feedsCount: 0 };
          }
        }
        return { ...prev, profile: nextProfile };
      });

      return { ok: true, msg: owned ? `已换上「${item.name}」` : `成功购买并换上「${item.name}」！` };
    },
    [state.profile, mutate]
  );

  const updateHeroHairColor = useCallback(
    (hex: string) => {
      sound.playClick();
      mutate((prev) => ({
        ...prev,
        profile: { ...prev.profile, hairColor: hex },
      }));
    },
    [mutate]
  );

  const buyStreakShield = useCallback((): { ok: boolean; msg: string } => {
    if (state.profile.coins < STREAK_SHIELD_COST) {
      return { ok: false, msg: `金币不足，需要 ${STREAK_SHIELD_COST} 金币` };
    }
    sound.playCoin();
    mutate((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        coins: prev.profile.coins - STREAK_SHIELD_COST,
        streakShields: prev.profile.streakShields + 1,
      },
      auditLogs: appendLog(prev, `孩子购买了 1 张连胜保护卡（-${STREAK_SHIELD_COST}金币）`),
    }));
    return { ok: true, msg: '🛡️ 购买成功！获得 1 张连胜保护卡，生病或外出也能保住连胜！' };
  }, [state.profile.coins, mutate]);

  const buyPetSnack = useCallback((): { ok: boolean; msg: string } => {
    if (state.profile.coins < PET_SNACK_COST) {
      return { ok: false, msg: `金币不足，需要 ${PET_SNACK_COST} 金币` };
    }
    sound.playCoin();
    mutate((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        coins: prev.profile.coins - PET_SNACK_COST,
        petSnacks: prev.profile.petSnacks + 1,
      },
    }));
    return { ok: true, msg: '🦴 买到 1 块宠物能量小饼干！快去【英雄与图鉴】喂给萌宠吧！' };
  }, [state.profile.coins, mutate]);

  const feedEquippedPet = useCallback((): { ok: boolean; evolved: boolean; msg: string } => {
    const petId = state.profile.equippedPet;
    if (!petId || petId === 'pet_none' || !PET_EVOLUTIONS[petId]) {
      return { ok: false, evolved: false, msg: '请先在商店领养并出战一只小宠物哦！' };
    }
    if (state.profile.petSnacks <= 0) {
      return { ok: false, evolved: false, msg: '没有小饼干啦，去商店花 5 金币买一块吧！' };
    }
    const cur: PetProgress = state.profile.petProgress[petId] || { level: 1, exp: 0, feedsCount: 0 };
    if (cur.level >= 3) {
      return { ok: false, evolved: false, msg: '你的萌宠已经是最高传说形态啦！' };
    }

    const evoDef = PET_EVOLUTIONS[petId][cur.level];
    let nextExp = cur.exp + 15;
    let nextLevel = cur.level;
    let evolved = false;
    if (nextExp >= evoDef.needExpToNext && cur.level < 3) {
      nextExp -= evoDef.needExpToNext;
      nextLevel = (cur.level + 1) as 1 | 2 | 3;
      evolved = true;
    }

    if (evolved) sound.playLevelUp();
    else sound.playCoin();

    const newEvoName = PET_EVOLUTIONS[petId][nextLevel].name;
    mutate((prev) => {
      const nextState: GameState = {
        ...prev,
        profile: {
          ...prev.profile,
          petSnacks: prev.profile.petSnacks - 1,
          petProgress: {
            ...prev.profile.petProgress,
            [petId]: {
              level: nextLevel,
              exp: nextExp,
              feedsCount: cur.feedsCount + 1,
            },
          },
        },
      };
      nextState.unlockedAchievements = checkAchievements(nextState);
      return nextState;
    });

    return {
      ok: true,
      evolved,
      msg: evolved
        ? `🎉 哇！萌宠成功进化为【${newEvoName}】，打怪助攻更强啦！`
        : `😋 咔嚓咔嚓！宠物吃下小饼干，亲密经验 +15！`,
    };
  }, [state.profile.equippedPet, state.profile.petSnacks, state.profile.petProgress, mutate]);

  const updateHeroIdentity = useCallback(
    (heroName: string, avatarId: string) => {
      mutate((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          heroName: heroName.trim() || prev.profile.heroName,
          avatarId,
        },
      }));
    },
    [mutate]
  );

  const toggleSound = useCallback(() => {
    mutate((prev) => ({
      ...prev,
      settings: { ...prev.settings, soundEnabled: !prev.settings.soundEnabled },
    }));
  }, [mutate]);

  // ============ 家长后台操作 ============

  const parentGrantQualityBonus = useCallback(
    (bonusId: 'neat' | 'perfect' | 'focused') => {
      const def = QUALITY_BONUSES.find((q) => q.id === bonusId);
      if (!def) return;
      const expSim = addExpAndLevelUp(state.profile.level, state.profile.exp, def.exp);
      mutate((prev) => {
        const expRes = addExpAndLevelUp(prev.profile.level, prev.profile.exp, def.exp);
        const nextState: GameState = {
          ...prev,
          profile: {
            ...prev.profile,
            level: expRes.level,
            exp: expRes.exp,
            gemBag: {
              ...prev.profile.gemBag,
              [def.gem]: prev.profile.gemBag[def.gem] + 1,
            },
          },
          auditLogs: appendLog(prev, `家长颁发作业质量暴击「${def.label}」（${def.desc}）`),
        };
        nextState.unlockedAchievements = checkAchievements(nextState, [def.gem], ['quality_star']);
        return nextState;
      });
      sound.playBossDefeat();
      setRewardPopup({
        monsterId: 'reading',
        monsterName: `🌟 ${def.label}`,
        gems: [def.gem],
        expGained: def.exp,
        isBoss: false,
        bonusLabel: '爸爸妈妈为你点亮作业质量暴击！',
        showBattleStage: false,
      });
      if (expSim.leveledUp) {
        setTimeout(() => {
          sound.playLevelUp();
          setLevelUpBanner(expSim.level);
        }, 800);
      }
    },
    [state.profile.level, state.profile.exp, mutate]
  );

  const parentToggleRestDay = useCallback(() => {
    mutate((prev) => {
      const nextRest = !prev.todayState.isRestDay;
      return {
        ...prev,
        todayState: { ...prev.todayState, isRestDay: nextRest },
        auditLogs: appendLog(
          prev,
          nextRest ? '家长开启了「今日请假免战牌」，连胜纪录受保护' : '家长取消了今日请假免战牌'
        ),
      };
    });
  }, [mutate]);

  const parentGrantShield = useCallback(() => {
    mutate((prev) => ({
      ...prev,
      profile: { ...prev.profile, streakShields: prev.profile.streakShields + 1 },
      auditLogs: appendLog(prev, '家长赠送了 1 张连胜保护卡'),
    }));
  }, [mutate]);

  const parentApproveMonster = useCallback(
    (monsterId: MonsterId) => {
      mutate((prev) => {
        if (monsterId === 'reading') {
          const rb = prev.todayState.readingBoss;
          if (rb.rewardClaimed) return prev;
          const droppedGems = rollMonsterGems('reading', prev.profile.streakDays + 1);
          const today = prev.todayState.date;
          const nextStreak =
            prev.profile.lastClearedDate === today ? prev.profile.streakDays : prev.profile.streakDays + 1;
          const nextBag = { ...prev.profile.gemBag };
          droppedGems.forEach((g) => (nextBag[g] += 1));
          const expRes = addExpAndLevelUp(prev.profile.level, prev.profile.exp, 60);
          const nextState: GameState = {
            ...prev,
            profile: {
              ...prev.profile,
              level: expRes.level,
              exp: expRes.exp,
              streakDays: nextStreak,
              lastClearedDate: today,
              gemBag: nextBag,
            },
            bestiary: incrementBestiary(prev.bestiary, 'reading', today, prev.todayState.seasonId),
            speciesBestiary: incrementSpeciesBestiary(prev.speciesBestiary, 'book_dragon', today),
            todayState: {
              ...prev.todayState,
              readingBoss: { ...rb, defeated: true, approved: true, rewardClaimed: true, droppedGems },
            },
            auditLogs: appendLog(prev, '家长验收通过了「阅读大 BOSS」，已结算宝石与经验'),
          };
          nextState.unlockedAchievements = checkAchievements(nextState, droppedGems);
          return nextState;
        }

        const f = prev.todayState.factions[monsterId];
        const nextBag = { ...prev.profile.gemBag };
        let nextSpeciesBestiary = prev.speciesBestiary;
        let totalExp = 0;
        const allNewGems: GemType[] = [];

        const updatedTasks = f.tasks.map((t) => {
          if (!t.done || t.rewardClaimed) return t;
          const gems = rollMonsterGems(monsterId, prev.profile.streakDays);
          gems.forEach((g) => {
            nextBag[g] += 1;
            allNewGems.push(g);
          });
          totalExp += 25;
          if (t.speciesId) {
            nextSpeciesBestiary = incrementSpeciesBestiary(
              nextSpeciesBestiary,
              t.speciesId,
              prev.todayState.date
            );
          }
          return { ...t, approved: true, rewardClaimed: true, droppedGems: gems };
        });

        const expRes = addExpAndLevelUp(prev.profile.level, prev.profile.exp, totalExp);
        const allApproved = updatedTasks.length > 0 && updatedTasks.every((t) => t.approved);

        const nextState: GameState = {
          ...prev,
          profile: { ...prev.profile, level: expRes.level, exp: expRes.exp, gemBag: nextBag },
          bestiary: allApproved
            ? incrementBestiary(prev.bestiary, monsterId, prev.todayState.date, prev.todayState.seasonId)
            : prev.bestiary,
          speciesBestiary: nextSpeciesBestiary,
          todayState: {
            ...prev.todayState,
            factions: {
              ...prev.todayState.factions,
              [monsterId]: {
                ...f,
                tasks: updatedTasks,
                defeated: allApproved,
                approved: allApproved,
                rewardClaimed: allApproved,
                droppedGems: updatedTasks.flatMap((t) => t.droppedGems || []),
              },
            },
          },
          auditLogs: appendLog(prev, `家长验收通过了「${MONSTER_META[monsterId].factionLabel}」已完成任务`),
        };
        nextState.unlockedAchievements = checkAchievements(nextState, allNewGems);
        return nextState;
      });
      if (monsterId === 'reading') sound.playBossDefeat();
      else sound.playSoulOut();
    },
    [mutate]
  );

  const parentRevokeTodayMonster = useCallback(
    (monsterId: MonsterId) => {
      mutate((prev) => {
        if (monsterId === 'reading') {
          const rb = prev.todayState.readingBoss;
          return {
            ...prev,
            todayState: {
              ...prev.todayState,
              readingBoss: {
                ...rb,
                minutesCompleted: 0,
                tasks: rb.tasks.map((t) => ({ ...t, done: false })),
                defeated: false,
                approved: false,
                rewardClaimed: false,
                droppedGems: [],
              },
            },
            auditLogs: appendLog(prev, '家长重置了今日「阅读大 BOSS」进度'),
          };
        }
        const f = prev.todayState.factions[monsterId];
        return {
          ...prev,
          todayState: {
            ...prev.todayState,
            factions: {
              ...prev.todayState.factions,
              [monsterId]: {
                ...f,
                tasks: f.tasks.map((t) => ({
                  ...t,
                  done: false,
                  approved: false,
                  rewardClaimed: false,
                  droppedGems: [],
                })),
                defeated: false,
                approved: false,
                rewardClaimed: false,
                droppedGems: [],
              },
            },
          },
          auditLogs: appendLog(prev, `家长重置了今日「${MONSTER_META[monsterId].factionLabel}」打怪进度`),
        };
      });
    },
    [mutate]
  );

  const parentUseVoucher = useCallback(
    (voucherId: string) => {
      mutate((prev) => ({
        ...prev,
        shop: {
          ...prev.shop,
          vouchers: prev.shop.vouchers.map((v) =>
            v.id === voucherId ? { ...v, used: true, usedAt: new Date().toLocaleString('zh-CN') } : v
          ),
        },
        auditLogs: appendLog(prev, `家长核销了心愿兑换券 ${voucherId}`),
      }));
    },
    [mutate]
  );

  const parentSaveRealRewards = useCallback(
    (rewards: RealReward[]) => {
      mutate((prev) => ({
        ...prev,
        shop: { ...prev.shop, realRewards: rewards },
        auditLogs: appendLog(prev, '家长更新了现实心愿单商品配置'),
      }));
    },
    [mutate]
  );

  const parentSaveTemplates = useCallback(
    (templates: TemplatesConfig, applyToday: boolean) => {
      mutate((prev) => ({
        ...prev,
        templates,
        todayState: applyToday
          ? createTodayState(
              prev.todayState.date,
              templates,
              prev.settings.readingTargetMinutes,
              prev.todayState.seasonId
            )
          : prev.todayState,
        auditLogs: appendLog(
          prev,
          applyToday ? '家长更新作业模板并刷新今日副本' : '家长更新了日常作业模板'
        ),
      }));
    },
    [mutate]
  );

  const parentUpdateSettings = useCallback(
    (patch: Partial<GameState['settings']>) => {
      mutate((prev) => {
        const nextSettings = { ...prev.settings, ...patch };
        let nextToday = prev.todayState;
        if (patch.readingTargetMinutes !== undefined) {
          nextToday = {
            ...nextToday,
            readingBoss: { ...nextToday.readingBoss, targetMinutes: patch.readingTargetMinutes },
          };
        }
        if (patch.seasonMode !== undefined) {
          nextToday = {
            ...nextToday,
            seasonId: resolveSeason(nextToday.date, patch.seasonMode),
          };
        }
        return {
          ...prev,
          settings: nextSettings,
          todayState: nextToday,
          auditLogs: appendLog(prev, '家长修改了系统设置'),
        };
      });
    },
    [mutate]
  );

  const parentAdjustCoins = useCallback(
    (delta: number, reason: string) => {
      mutate((prev) => ({
        ...prev,
        profile: { ...prev.profile, coins: Math.max(0, prev.profile.coins + delta) },
        auditLogs: appendLog(
          prev,
          `家长手动调整金币 ${delta >= 0 ? `+${delta}` : delta}（原因：${reason || '日常奖惩'}）`
        ),
      }));
    },
    [mutate]
  );

  const exportSaveJson = useCallback((): string => JSON.stringify(state, null, 2), [state]);

  const importSaveJson = useCallback((jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr) as Partial<GameState>;
      if (!parsed || !parsed.profile || !parsed.todayState) return false;
      setState(migrateState(parsed));
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetAllData = useCallback(() => {
    setState(createInitialState());
  }, []);

  return {
    state,
    rewardPopup,
    setRewardPopup,
    levelUpBanner,
    setLevelUpBanner,
    systemBanner,
    setSystemBanner,
    syncStatus,
    syncMessage,
    syncFromCloud,
    allThreeFactionsCleared,
    getReadingProgress,
    toggleFactionTask,
    toggleReadingTask,
    addReadingMinutes,
    unleashBossFinisher,
    addTodayTask,
    removeTodayTask,
    exchangeOneGem,
    exchangeAllGems,
    pinRealReward,
    redeemRealReward,
    buyOrEquipVirtualItem,
    updateHeroHairColor,
    buyStreakShield,
    buyPetSnack,
    feedEquippedPet,
    updateHeroIdentity,
    toggleSound,
    parentGrantQualityBonus,
    parentToggleRestDay,
    parentGrantShield,
    parentApproveMonster,
    parentRevokeTodayMonster,
    parentUseVoucher,
    parentSaveRealRewards,
    parentSaveTemplates,
    parentUpdateSettings,
    parentAdjustCoins,
    exportSaveJson,
    importSaveJson,
    resetAllData,
  };
}
