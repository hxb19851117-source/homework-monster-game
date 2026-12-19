import { useState, useEffect, useCallback } from 'react';
import type {
  BattleRewardPopup,
  FactionId,
  GameState,
  GemType,
  HomeworkTask,
  MonsterId,
  RealReward,
  TemplatesConfig,
  TodayState,
} from '../types';
import {
  DEFAULT_REAL_REWARDS,
  DEFAULT_TEMPLATES,
  GEM_CONFIG,
  MONSTER_META,
  VIRTUAL_SHOP_ITEMS,
  getExpForNextLevel,
  rollMonsterGems,
} from '../data/gameConfig';
import { sound } from '../utils/sound';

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

function makeTasksFromTitles(titles: string[], prefix: string): HomeworkTask[] {
  return titles.map((title, idx) => ({
    id: `${prefix}_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    title,
    done: false,
  }));
}

export function createTodayState(
  dateStr: string,
  templates: TemplatesConfig,
  readingTargetMinutes: number
): TodayState {
  const tpl = isWeekendDate(dateStr) ? templates.weekend : templates.weekday;
  const makeFaction = (fid: FactionId) => {
    const tasks = makeTasksFromTitles(tpl[fid], fid);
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
    factions: {
      chinese: makeFaction('chinese'),
      math: makeFaction('math'),
      english: makeFaction('english'),
    },
    readingBoss: {
      tasks: makeTasksFromTitles(tpl.reading, 'reading'),
      minutesCompleted: 0,
      targetMinutes: readingTargetMinutes,
      defeated: false,
      approved: false,
      rewardClaimed: false,
      droppedGems: [],
    },
  };
}

export function createInitialState(): GameState {
  const today = getTodayDateStr();
  return {
    version: '1.0.0',
    profile: {
      heroName: '作业小勇士',
      avatarId: 'hero_knight',
      level: 1,
      exp: 0,
      coins: 0,
      totalCoinsEarned: 0,
      streakDays: 0,
      lastClearedDate: null,
      equippedWeapon: 'wood_sword',
      equippedSkin: 'skin_default',
      equippedPet: 'pet_none',
      unlockedItems: ['wood_sword', 'skin_default', 'pet_none'],
      gemBag: { green: 0, blue: 0, red: 0, pink: 0 },
    },
    settings: {
      parentPin: '1234',
      requireParentApproval: false,
      soundEnabled: true,
      readingTargetMinutes: 20,
      lockChildTaskEdit: false,
    },
    templates: DEFAULT_TEMPLATES,
    todayState: createTodayState(today, DEFAULT_TEMPLATES, 20),
    shop: {
      realRewards: DEFAULT_REAL_REWARDS,
      vouchers: [],
    },
    bestiary: {
      chinese: { monsterId: 'chinese', defeatedCount: 0, firstDefeatedAt: null },
      math: { monsterId: 'math', defeatedCount: 0, firstDefeatedAt: null },
      english: { monsterId: 'english', defeatedCount: 0, firstDefeatedAt: null },
      reading: { monsterId: 'reading', defeatedCount: 0, firstDefeatedAt: null },
    },
    unlockedAchievements: [],
    auditLogs: [],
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
  return [entry, ...state.auditLogs].slice(0, 60);
}

function checkAchievements(state: GameState, newGems: GemType[] = []): string[] {
  const unlocked = new Set(state.unlockedAchievements);
  const totalDefeats =
    state.bestiary.chinese.defeatedCount +
    state.bestiary.math.defeatedCount +
    state.bestiary.english.defeatedCount +
    state.bestiary.reading.defeatedCount;

  if (totalDefeats >= 1) unlocked.add('first_defeat');
  if (state.bestiary.reading.defeatedCount >= 1) unlocked.add('first_boss');
  if (newGems.includes('pink') || state.profile.gemBag.pink > 0) unlocked.add('pink_gem');
  if (state.profile.totalCoinsEarned >= 100) unlocked.add('coin_100');
  if (state.profile.streakDays >= 3) unlocked.add('streak_3');
  if (state.profile.streakDays >= 7) unlocked.add('streak_7');
  return Array.from(unlocked);
}

function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !parsed.profile || !parsed.todayState) return createInitialState();
    const today = getTodayDateStr();
    if (parsed.todayState.date !== today) {
      // 跨日自动重置：检查连胜是否断档
      const yesterday = getYesterdayDateStr(today);
      const keepStreak = parsed.profile.lastClearedDate === yesterday;
      const nextStreak = keepStreak ? parsed.profile.streakDays : 0;
      return {
        ...parsed,
        profile: {
          ...parsed.profile,
          streakDays: nextStreak,
        },
        todayState: createTodayState(
          today,
          parsed.templates || DEFAULT_TEMPLATES,
          parsed.settings?.readingTargetMinutes || 20
        ),
      };
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function useGameStore() {
  const [state, setState] = useState<GameState>(() => loadState());
  const [rewardPopup, setRewardPopup] = useState<BattleRewardPopup | null>(null);
  const [levelUpBanner, setLevelUpBanner] = useState<number | null>(null);

  useEffect(() => {
    sound.enabled = state.settings.soundEnabled;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state]);

  /** 计算三阵营是否全部击败（含0任务跳过） */
  const allThreeFactionsCleared = (['chinese', 'math', 'english'] as FactionId[]).every((fid) => {
    const f = state.todayState.factions[fid];
    return f.tasks.length === 0 || (f.tasks.every((t) => t.done) && f.defeated);
  });

  /** 计算阅读大 BOSS 进度 0~100 */
  const getReadingProgress = useCallback((today: TodayState): number => {
    const rb = today.readingBoss;
    const taskTotal = rb.tasks.length;
    const taskDone = rb.tasks.filter((t) => t.done).length;
    const timeRatio = rb.targetMinutes > 0 ? Math.min(1, rb.minutesCompleted / rb.targetMinutes) : 1;
    if (taskTotal === 0) {
      return Math.round(timeRatio * 100);
    }
    const taskRatio = taskDone / taskTotal;
    // 兼顾计时器与阅读任务：任一达到100%即可满进度，或取较高值，让亲子使用最灵活
    return Math.round(Math.max(timeRatio, taskRatio) * 100);
  }, []);

  /** 勾选/取消某阵营任务 */
  const toggleFactionTask = useCallback((factionId: FactionId, taskId: string): { attacked: boolean; defeatedNow: boolean } => {
    const faction = state.todayState.factions[factionId];
    const targetTask = faction.tasks.find((t) => t.id === taskId);
    if (!targetTask) return { attacked: false, defeatedNow: false };
    // 已经领过奖励的怪兽不允许孩子直接反勾选刷经验（需家长后台撤销）
    if (faction.rewardClaimed && targetTask.done) return { attacked: false, defeatedNow: false };

    const nextDone = !targetTask.done;
    const nextTasks = faction.tasks.map((t) => (t.id === taskId ? { ...t, done: nextDone } : t));
    const allDone = nextTasks.length > 0 && nextTasks.every((t) => t.done);
    const attacked = nextDone;
    const defeatedNow = nextDone && allDone && !faction.rewardClaimed;

    // 在 setState 外部预先掷骰，避免 StrictMode 双重调用导致弹窗与背包宝石不一致
    const rolledGems: GemType[] =
      defeatedNow && !state.settings.requireParentApproval
        ? rollMonsterGems(factionId, state.profile.streakDays)
        : [];

    let leveledUpTo: number | null = null;
    if (nextDone) {
      let sim = addExpAndLevelUp(state.profile.level, state.profile.exp, 15);
      if (defeatedNow && !state.settings.requireParentApproval) {
        const sim2 = addExpAndLevelUp(sim.level, sim.exp, 30);
        if (sim.leveledUp || sim2.leveledUp) leveledUpTo = sim2.level;
      } else if (sim.leveledUp) {
        leveledUpTo = sim.level;
      }
    }

    setState((prev) => {
      const curFaction = prev.todayState.factions[factionId];
      if (curFaction.rewardClaimed && targetTask.done) return prev;
      const updatedTasks = curFaction.tasks.map((t) => (t.id === taskId ? { ...t, done: nextDone } : t));
      const nowAllDone = updatedTasks.length > 0 && updatedTasks.every((t) => t.done);

      let nextProfile = { ...prev.profile, gemBag: { ...prev.profile.gemBag } };
      let nextBestiary = { ...prev.bestiary };
      let nextFaction = { ...curFaction, tasks: updatedTasks };

      if (nextDone) {
        const expStep = addExpAndLevelUp(nextProfile.level, nextProfile.exp, 15);
        nextProfile.level = expStep.level;
        nextProfile.exp = expStep.exp;

        if (nowAllDone && !curFaction.rewardClaimed) {
          if (prev.settings.requireParentApproval) {
            nextFaction = { ...nextFaction, defeated: false, approved: false };
          } else {
            rolledGems.forEach((g) => {
              nextProfile.gemBag[g] += 1;
            });
            const expKill = addExpAndLevelUp(nextProfile.level, nextProfile.exp, 30);
            nextProfile.level = expKill.level;
            nextProfile.exp = expKill.exp;

            nextFaction = {
              ...nextFaction,
              defeated: true,
              approved: true,
              rewardClaimed: true,
              droppedGems: rolledGems,
            };
            const curB = nextBestiary[factionId];
            nextBestiary[factionId] = {
              ...curB,
              defeatedCount: curB.defeatedCount + 1,
              firstDefeatedAt: curB.firstDefeatedAt || prev.todayState.date,
            };
          }
        }
      }

      const nextState: GameState = {
        ...prev,
        profile: nextProfile,
        bestiary: nextBestiary,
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
      if (state.settings.requireParentApproval) {
        setTimeout(() => {
          setRewardPopup({
            monsterId: factionId,
            monsterName: MONSTER_META[factionId].name,
            gems: [],
            expGained: 15,
            isBoss: false,
            waitingApproval: true,
          });
        }, 320);
      } else {
        setTimeout(() => {
          sound.playSoulOut();
          setRewardPopup({
            monsterId: factionId,
            monsterName: MONSTER_META[factionId].name,
            gems: rolledGems,
            expGained: 45,
            isBoss: false,
          });
        }, 320);
      }
    }

    if (leveledUpTo !== null) {
      const targetLv = leveledUpTo;
      setTimeout(() => {
        sound.playLevelUp();
        setLevelUpBanner(targetLv);
      }, 700);
    }

    return { attacked, defeatedNow };
  }, [state.todayState.factions, state.settings.requireParentApproval, state.profile.level, state.profile.exp, state.profile.streakDays]);

  /** 勾选阅读大 BOSS 任务 */
  const toggleReadingTask = useCallback((taskId: string) => {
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

    setState((prev) => {
      const curRb = prev.todayState.readingBoss;
      const nextTasks = curRb.tasks.map((t) => (t.id === taskId ? { ...t, done: nextDone } : t));
      let nextProfile = { ...prev.profile };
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
          readingBoss: {
            ...curRb,
            tasks: nextTasks,
          },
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
  }, [state.todayState.readingBoss, state.profile.level, state.profile.exp]);

  /** 增加阅读分钟数（来自内置阅读计时器或快捷打卡） */
  const addReadingMinutes = useCallback((minutes: number) => {
    setState((prev) => {
      const rb = prev.todayState.readingBoss;
      const nextMin = Math.min(rb.targetMinutes, rb.minutesCompleted + minutes);
      if (nextMin === rb.minutesCompleted) return prev;
      return {
        ...prev,
        todayState: {
          ...prev.todayState,
          readingBoss: {
            ...rb,
            minutesCompleted: nextMin,
          },
        },
      };
    });
  }, []);

  /** 触发阅读大 BOSS 终极一击 */
  const unleashBossFinisher = useCallback(() => {
    const rb = state.todayState.readingBoss;
    if (rb.rewardClaimed) return;

    if (state.settings.requireParentApproval) {
      setTimeout(() => {
        setRewardPopup({
          monsterId: 'reading',
          monsterName: MONSTER_META.reading.name,
          gems: [],
          expGained: 0,
          isBoss: true,
          waitingApproval: true,
        });
      }, 200);
      return;
    }

    const today = state.todayState.date;
    const alreadyClearedToday = state.profile.lastClearedDate === today;
    const nextStreak = alreadyClearedToday ? state.profile.streakDays : state.profile.streakDays + 1;
    // 在 setState 外部预先掷骰，保证弹窗展示与实际到账 100% 一致
    const droppedGems = rollMonsterGems('reading', nextStreak);
    const expSim = addExpAndLevelUp(state.profile.level, state.profile.exp, 60);

    setState((prev) => {
      const curRb = prev.todayState.readingBoss;
      if (curRb.rewardClaimed) return prev;

      const nextBag = { ...prev.profile.gemBag };
      droppedGems.forEach((g) => {
        nextBag[g] += 1;
      });

      const expRes = addExpAndLevelUp(prev.profile.level, prev.profile.exp, 60);
      const curB = prev.bestiary.reading;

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
        bestiary: {
          ...prev.bestiary,
          reading: {
            ...curB,
            defeatedCount: curB.defeatedCount + 1,
            firstDefeatedAt: curB.firstDefeatedAt || today,
          },
        },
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

    setTimeout(() => {
      sound.playBossDefeat();
      setRewardPopup({
        monsterId: 'reading',
        monsterName: MONSTER_META.reading.name,
        gems: droppedGems,
        expGained: 60,
        isBoss: true,
      });
    }, 280);

    if (expSim.leveledUp) {
      setTimeout(() => {
        sound.playLevelUp();
        setLevelUpBanner(expSim.level);
      }, 900);
    }
  }, [state.todayState.readingBoss, state.todayState.date, state.settings.requireParentApproval, state.profile.lastClearedDate, state.profile.streakDays, state.profile.level, state.profile.exp]);

  /** 添加临时今日任务 */
  const addTodayTask = useCallback((monsterId: MonsterId, title: string) => {
    const clean = title.trim();
    if (!clean) return;
    setState((prev) => {
      const newTask: HomeworkTask = {
        id: `${monsterId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: clean,
        done: false,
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
              defeated: f.rewardClaimed ? f.defeated : false,
            },
          },
        },
      };
    });
  }, []);

  /** 删除今日任务 */
  const removeTodayTask = useCallback((monsterId: MonsterId, taskId: string) => {
    setState((prev) => {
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
      if (f.rewardClaimed) return prev;
      const remaining = f.tasks.filter((t) => t.id !== taskId);
      return {
        ...prev,
        todayState: {
          ...prev.todayState,
          factions: {
            ...prev.todayState.factions,
            [monsterId]: {
              ...f,
              tasks: remaining,
              defeated: remaining.length === 0,
            },
          },
        },
      };
    });
  }, []);

  /** 单颗宝石兑换金币 */
  const exchangeOneGem = useCallback((gemType: GemType): number => {
    let earned = 0;
    setState((prev) => {
      if (prev.profile.gemBag[gemType] <= 0) return prev;
      earned = GEM_CONFIG[gemType].coins;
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
    if (earned > 0) sound.playCoin();
    return earned;
  }, []);

  /** 一键兑换全部宝石，返回算式与总金币 */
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
    setState((prev) => {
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
  }, [state.profile.gemBag]);

  /** 兑换现实心愿 */
  const redeemRealReward = useCallback((rewardId: string): boolean => {
    const target = state.shop.realRewards.find((r) => r.id === rewardId);
    if (!target || state.profile.coins < target.cost) return false;
    sound.playCoin();
    setState((prev) => {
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
  }, [state.profile.coins, state.shop.realRewards]);

  /** 购买或穿戴游戏内虚拟物品 */
  const buyOrEquipVirtualItem = useCallback((itemId: string): { ok: boolean; msg: string } => {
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

    setState((prev) => {
      const isOwned = prev.profile.unlockedItems.includes(itemId);
      const nextCoins = isOwned ? prev.profile.coins : prev.profile.coins - item.cost;
      const nextUnlocked = isOwned
        ? prev.profile.unlockedItems
        : [...prev.profile.unlockedItems, itemId];
      const nextProfile = {
        ...prev.profile,
        coins: nextCoins,
        unlockedItems: nextUnlocked,
      };
      if (item.category === 'weapon') nextProfile.equippedWeapon = itemId;
      if (item.category === 'skin') nextProfile.equippedSkin = itemId;
      if (item.category === 'pet') nextProfile.equippedPet = itemId;
      return { ...prev, profile: nextProfile };
    });

    return { ok: true, msg: owned ? `已穿戴「${item.name}」` : `成功购买并穿戴「${item.name}」！` };
  }, [state.profile]);

  /** 更新英雄昵称与头像 */
  const updateHeroIdentity = useCallback((heroName: string, avatarId: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        heroName: heroName.trim() || prev.profile.heroName,
        avatarId,
      },
    }));
  }, []);

  /** 切换静音 */
  const toggleSound = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        soundEnabled: !prev.settings.soundEnabled,
      },
    }));
  }, []);

  // ============ 家长后台操作 ============

  const parentApproveMonster = useCallback((monsterId: MonsterId) => {
    setState((prev) => {
      if (monsterId === 'reading') {
        const rb = prev.todayState.readingBoss;
        if (rb.rewardClaimed) return prev;
        const today = prev.todayState.date;
        const nextStreak = prev.profile.lastClearedDate === today ? prev.profile.streakDays : prev.profile.streakDays + 1;
        const droppedGems = rollMonsterGems('reading', nextStreak);
        const nextBag = { ...prev.profile.gemBag };
        droppedGems.forEach((g) => (nextBag[g] += 1));
        const expRes = addExpAndLevelUp(prev.profile.level, prev.profile.exp, 60);
        const curB = prev.bestiary.reading;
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
          bestiary: {
            ...prev.bestiary,
            reading: {
              ...curB,
              defeatedCount: curB.defeatedCount + 1,
              firstDefeatedAt: curB.firstDefeatedAt || today,
            },
          },
          todayState: {
            ...prev.todayState,
            readingBoss: { ...rb, defeated: true, approved: true, rewardClaimed: true, droppedGems },
          },
          auditLogs: appendLog(prev, '家长验收通过了「阅读大 BOSS」，已结算宝石与经验'),
        };
        nextState.unlockedAchievements = checkAchievements(nextState, droppedGems);
        sound.playBossDefeat();
        return nextState;
      }

      const f = prev.todayState.factions[monsterId];
      if (f.rewardClaimed) return prev;
      const droppedGems = rollMonsterGems(monsterId, prev.profile.streakDays);
      const nextBag = { ...prev.profile.gemBag };
      droppedGems.forEach((g) => (nextBag[g] += 1));
      const expRes = addExpAndLevelUp(prev.profile.level, prev.profile.exp, 30);
      const curB = prev.bestiary[monsterId];
      const nextState: GameState = {
        ...prev,
        profile: { ...prev.profile, level: expRes.level, exp: expRes.exp, gemBag: nextBag },
        bestiary: {
          ...prev.bestiary,
          [monsterId]: {
            ...curB,
            defeatedCount: curB.defeatedCount + 1,
            firstDefeatedAt: curB.firstDefeatedAt || prev.todayState.date,
          },
        },
        todayState: {
          ...prev.todayState,
          factions: {
            ...prev.todayState.factions,
            [monsterId]: { ...f, defeated: true, approved: true, rewardClaimed: true, droppedGems },
          },
        },
        auditLogs: appendLog(prev, `家长验收通过了「${MONSTER_META[monsterId].name}」，已结算宝石`),
      };
      nextState.unlockedAchievements = checkAchievements(nextState, droppedGems);
      sound.playSoulOut();
      return nextState;
    });
  }, []);

  const parentRevokeTodayMonster = useCallback((monsterId: MonsterId) => {
    setState((prev) => {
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
              tasks: f.tasks.map((t) => ({ ...t, done: false })),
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
  }, []);

  const parentUseVoucher = useCallback((voucherId: string) => {
    setState((prev) => ({
      ...prev,
      shop: {
        ...prev.shop,
        vouchers: prev.shop.vouchers.map((v) =>
          v.id === voucherId ? { ...v, used: true, usedAt: new Date().toLocaleString('zh-CN') } : v
        ),
      },
      auditLogs: appendLog(prev, `家长核销了心愿兑换券 ${voucherId}`),
    }));
  }, []);

  const parentSaveRealRewards = useCallback((rewards: RealReward[]) => {
    setState((prev) => ({
      ...prev,
      shop: { ...prev.shop, realRewards: rewards },
      auditLogs: appendLog(prev, '家长更新了现实心愿单商品配置'),
    }));
  }, []);

  const parentSaveTemplates = useCallback((templates: TemplatesConfig, applyToday: boolean) => {
    setState((prev) => ({
      ...prev,
      templates,
      todayState: applyToday
        ? createTodayState(prev.todayState.date, templates, prev.settings.readingTargetMinutes)
        : prev.todayState,
      auditLogs: appendLog(prev, applyToday ? '家长更新作业模板并刷新今日副本' : '家长更新了日常作业模板'),
    }));
  }, []);

  const parentUpdateSettings = useCallback((patch: Partial<GameState['settings']>) => {
    setState((prev) => {
      const nextSettings = { ...prev.settings, ...patch };
      const nextToday =
        patch.readingTargetMinutes !== undefined
          ? {
              ...prev.todayState,
              readingBoss: {
                ...prev.todayState.readingBoss,
                targetMinutes: patch.readingTargetMinutes,
              },
            }
          : prev.todayState;
      return {
        ...prev,
        settings: nextSettings,
        todayState: nextToday,
        auditLogs: appendLog(prev, '家长修改了系统设置'),
      };
    });
  }, []);

  const parentAdjustCoins = useCallback((delta: number, reason: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        coins: Math.max(0, prev.profile.coins + delta),
      },
      auditLogs: appendLog(
        prev,
        `家长手动调整金币 ${delta >= 0 ? `+${delta}` : delta}（原因：${reason || '日常奖惩'}）`
      ),
    }));
  }, []);

  const exportSaveJson = useCallback((): string => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importSaveJson = useCallback((jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr) as GameState;
      if (!parsed || !parsed.profile || !parsed.todayState) return false;
      setState(parsed);
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
  }, []);

  return {
    state,
    rewardPopup,
    setRewardPopup,
    levelUpBanner,
    setLevelUpBanner,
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
    redeemRealReward,
    buyOrEquipVirtualItem,
    updateHeroIdentity,
    toggleSound,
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
