import React, { useState, useEffect } from 'react';
import { Check, Play, Pause, Plus, Zap, Shield, Clock, Sparkles } from 'lucide-react';
import type { FactionId, ReadingBossState, SeasonId } from '../types';
import {
  MONSTER_META,
  SEASONS,
  getMonsterStage,
  getSeasonalMonsterName,
  getStageLabel,
} from '../data/gameConfig';
import { MonsterAvatar } from './MonsterAvatar';
import { GemIcon } from './GemIcon';
import { sound } from '../utils/sound';

interface ReadingBossCardProps {
  bossState: ReadingBossState;
  seasonId: SeasonId;
  readingProgress: number;
  allThreeFactionsCleared: boolean;
  factionClearedMap: Record<FactionId, boolean>;
  requireParentApproval: boolean;
  streakDays: number;
  onToggleReadingTask: (taskId: string) => void;
  onAddReadingMinutes: (minutes: number) => void;
  onUnleashFinisher: () => void;
}

export const ReadingBossCard: React.FC<ReadingBossCardProps> = ({
  bossState,
  seasonId,
  readingProgress,
  allThreeFactionsCleared,
  factionClearedMap,
  requireParentApproval,
  streakDays,
  onToggleReadingTask,
  onAddReadingMinutes,
  onUnleashFinisher,
}) => {
  const meta = MONSTER_META.reading;
  const seasonMeta = SEASONS[seasonId];
  const bossName = getSeasonalMonsterName('reading', seasonId);
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsTick, setSecondsTick] = useState(0);
  const [isHit, setIsHit] = useState(false);

  // 内置阅读计时器：每满 60 秒自动累计 1 分钟阅读进度并对大 BOSS 造成打击反馈
  useEffect(() => {
    if (!timerRunning || bossState.defeated) return;
    const id = window.setInterval(() => {
      setSecondsTick((prev) => {
        if (prev + 1 >= 60) {
          onAddReadingMinutes(1);
          sound.playAttack();
          setIsHit(true);
          setTimeout(() => setIsHit(false), 450);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, bossState.defeated, onAddReadingMinutes]);

  const canUnleashFinisher =
    allThreeFactionsCleared && readingProgress >= 100 && !bossState.rewardClaimed;

  // 若阅读进度已达 100% 但尚未释放终极一击，BOSS 停留在 99% begging 求饶状态
  const displayProgress = bossState.defeated ? 100 : Math.min(99, readingProgress);
  const stage = bossState.defeated
    ? 'defeated'
    : getMonsterStage(displayProgress, false);

  const quote = meta.quotes[stage][0];

  const handleQuickAdd5Min = () => {
    sound.playAttack();
    setIsHit(true);
    setTimeout(() => setIsHit(false), 450);
    onAddReadingMinutes(5);
  };

  const handleFinisherClick = () => {
    setIsHit(true);
    setTimeout(() => setIsHit(false), 550);
    onUnleashFinisher();
  };

  return (
    <div className="toy-card overflow-hidden bg-gradient-to-br from-[#F7F3FF] via-white to-[#FFF7ED]">
      {/* 顶部大 BOSS 标题栏 */}
      <div className="px-5 py-3.5 bg-[#EDE4FF] border-b-[3px] border-[#2B2129] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="px-3 py-1 rounded-full bg-violet-600 text-white text-xs font-extrabold border-2 border-[#2B2129] tracking-wide">
            👑 每日终极大 BOSS
          </span>
          <h2 className="font-display text-xl sm:text-2xl text-[#2B2129] leading-none">
            {bossName}
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-white border-2 border-[#2B2129] text-xs font-extrabold text-[#2B2129]">
            {seasonMeta.badge}
          </span>
          <span className="hidden md:inline-flex items-center gap-1 text-xs font-bold text-pink-700 bg-pink-100 px-2.5 py-0.5 rounded-full border border-pink-400">
            <GemIcon type="pink" size={16} /> 掉落粉宝石 / 红宝石
          </span>
        </div>

        {/* 三阵营破盾状态徽章 */}
        <div className="flex items-center gap-1.5 text-xs font-bold">
          <span className="text-[#635560] flex items-center gap-1 mr-1">
            <Shield className="w-3.5 h-3.5 text-violet-600" />
            破盾封印:
          </span>
          {(
            [
              { id: 'chinese', label: '语' },
              { id: 'math', label: '数' },
              { id: 'english', label: '英' },
            ] as { id: FactionId; label: string }[]
          ).map((f) => (
            <span
              key={f.id}
              className={`w-7 h-7 rounded-full border-2 border-[#2B2129] flex items-center justify-center font-extrabold ${
                factionClearedMap[f.id]
                  ? 'bg-emerald-400 text-[#2B2129]'
                  : 'bg-white text-[#9B8E98]'
              }`}
              title={factionClearedMap[f.id] ? `${f.label}阵营已击破` : `${f.label}阵营尚未击破`}
            >
              {factionClearedMap[f.id] ? '✓' : f.label}
            </span>
          ))}
        </div>
      </div>

      {/* 主体两栏布局 */}
      <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* 左侧：大 BOSS 舞台 */}
        <div className="lg:col-span-5 flex flex-col items-center relative">
          <div className="mb-1 px-3.5 py-1.5 rounded-2xl bg-white border-2 border-[#2B2129] text-xs sm:text-sm font-bold text-[#2B2129] text-center shadow-xs">
            “{canUnleashFinisher ? '护盾碎啦！！快要被终极一击打成毛毛团了呜呜呜！' : quote}”
          </div>

          <MonsterAvatar
            monsterId="reading"
            seasonId={seasonId}
            stage={stage}
            isHit={isHit}
            hasShield={!allThreeFactionsCleared}
            size={176}
          />

          <div className="flex items-center gap-2 mt-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold border-2 border-[#2B2129] bg-violet-100 text-violet-950">
              状态：{getStageLabel(stage)}
            </span>
            {streakDays >= 2 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold border-2 border-[#2B2129] bg-pink-100 text-pink-900">
                🔥 连胜 {streakDays} 天 · 粉宝石爆率UP!
              </span>
            )}
          </div>
        </div>

        {/* 右侧：阅读进度条 + 计时器 + 任务 + 终极一击 */}
        <div className="lg:col-span-7 flex flex-col gap-3.5">
          {/* 阅读血条 */}
          <div>
            <div className="flex justify-between text-sm font-bold mb-1.5">
              <span className="text-[#2B2129]">
                大 BOSS 剩余血量：
                <span className="text-violet-700">{bossState.defeated ? 0 : Math.max(1, 100 - readingProgress)}%</span>
              </span>
              <span className="text-violet-700">
                阅读能量 {readingProgress}% ({bossState.minutesCompleted}/{bossState.targetMinutes} 分钟)
              </span>
            </div>
            <div className="w-full h-5 rounded-full bg-[#EAE2F8] border-2 border-[#2B2129] overflow-hidden p-0.5">
              <div
                className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500"
                style={{ width: `${bossState.defeated ? 0 : Math.max(4, 100 - readingProgress)}%` }}
              />
            </div>
          </div>

          {/* 专注阅读计时器控制条 */}
          {!bossState.rewardClaimed && (
            <div className="toy-card-sm p-3.5 bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-violet-100 border-2 border-[#2B2129] flex items-center justify-center">
                  <Clock className="w-5 h-5 text-violet-700" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#635560]">阅读蓄力计时器</div>
                  <div className="text-base font-extrabold text-[#2B2129] tabular-nums">
                    已读 {bossState.minutesCompleted} 分 {String(secondsTick).padStart(2, '0')} 秒
                    <span className="text-xs font-semibold text-[#635560] ml-1.5">
                      / 目标 {bossState.targetMinutes} 分
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setTimerRunning((v) => !v);
                  }}
                  className={`toy-btn px-3.5 py-2 text-xs font-extrabold flex items-center gap-1.5 ${
                    timerRunning ? 'bg-amber-300 text-[#2B2129]' : 'bg-violet-500 text-white'
                  }`}
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {timerRunning ? '暂停阅读' : '开始计时'}
                </button>
                <button
                  type="button"
                  onClick={handleQuickAdd5Min}
                  disabled={bossState.minutesCompleted >= bossState.targetMinutes}
                  className="toy-btn px-3 py-2 text-xs font-extrabold bg-emerald-300 text-[#2B2129] flex items-center gap-1"
                  title="已经读完书了？直接补录 5 分钟阅读进度"
                >
                  <Plus className="w-3.5 h-3.5" />
                  打卡 +5 分钟
                </button>
              </div>
            </div>
          )}

          {/* 阅读任务打卡 */}
          {bossState.tasks.length > 0 && (
            <div className="flex flex-col gap-2">
              {bossState.tasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  disabled={bossState.rewardClaimed && task.done}
                  onClick={() => {
                    onToggleReadingTask(task.id);
                    if (!task.done) {
                      setIsHit(true);
                      setTimeout(() => setIsHit(false), 450);
                    }
                  }}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl border-2 text-left cursor-pointer transition-all ${
                    task.done
                      ? 'bg-violet-50 border-violet-500'
                      : 'bg-white border-[#2B2129] hover:bg-violet-50/50'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg border-2 border-[#2B2129] flex items-center justify-center shrink-0 ${
                      task.done ? 'bg-violet-500 text-white' : 'bg-white'
                    }`}
                  >
                    {task.done && <Check className="w-4 h-4 stroke-[3]" />}
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      task.done ? 'line-through text-[#7B6E78]' : 'text-[#2B2129]'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* 终极一击斩杀区 / 已斩杀荣誉展示 */}
          {bossState.rewardClaimed ? (
            <div className="toy-card-sm p-4 bg-gradient-to-r from-emerald-100 to-amber-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-extrabold text-emerald-950">
                <Sparkles className="w-5 h-5 text-amber-600" />
                <span>今日大 BOSS 已灵魂出窍！满勤宝箱到手！</span>
              </div>
              <div className="flex items-center gap-1.5">
                {bossState.droppedGems.map((g, idx) => (
                  <GemIcon key={idx} type={g} size={28} />
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={!canUnleashFinisher}
              onClick={handleFinisherClick}
              className={`toy-btn w-full py-3.5 px-5 text-base font-extrabold flex items-center justify-center gap-2 ${
                canUnleashFinisher
                  ? 'bg-gradient-to-r from-amber-300 via-yellow-300 to-pink-300 text-[#2B2129] animate-pulse'
                  : 'bg-[#EDE7DD] text-[#7B6E78]'
              }`}
            >
              <Zap className="w-5 h-5" />
              {canUnleashFinisher
                ? requireParentApproval
                  ? '阅读与三阵营全清！点击申请家长验收斩杀'
                  : '⚡ 释放终极一击 · 斩杀阅读大 BOSS！'
                : !allThreeFactionsCleared
                ? '先击败语/数/英三阵营小怪以破除 BOSS 护盾'
                : '完成阅读计时或勾选阅读任务即可释放终极一击'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
