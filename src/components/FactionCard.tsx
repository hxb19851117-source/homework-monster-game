import React, { useState } from 'react';
import { Check, Plus, Trash2, Sparkles, ShieldAlert } from 'lucide-react';
import type { FactionId, FactionState, PetProgress, SeasonId } from '../types';
import {
  MONSTER_META,
  PET_EVOLUTIONS,
  VIRTUAL_SHOP_ITEMS,
  getMonsterStage,
  getSeasonalMonsterName,
  getStageLabel,
} from '../data/gameConfig';
import { MonsterAvatar } from './MonsterAvatar';
import { GemIcon } from './GemIcon';
import { sound } from '../utils/sound';

interface FactionCardProps {
  factionId: FactionId;
  seasonId: SeasonId;
  factionState: FactionState;
  equippedWeaponId: string;
  equippedPetId: string;
  petProgress?: PetProgress;
  lockChildTaskEdit: boolean;
  requireParentApproval: boolean;
  onToggleTask: (factionId: FactionId, taskId: string) => { attacked: boolean; defeatedNow: boolean };
  onAddTask: (factionId: FactionId, title: string) => void;
  onRemoveTask: (factionId: FactionId, taskId: string) => void;
}

export const FactionCard: React.FC<FactionCardProps> = ({
  factionId,
  seasonId,
  factionState,
  equippedWeaponId,
  equippedPetId,
  petProgress,
  lockChildTaskEdit,
  requireParentApproval,
  onToggleTask,
  onAddTask,
  onRemoveTask,
}) => {
  const meta = MONSTER_META[factionId];
  const monsterName = getSeasonalMonsterName(factionId, seasonId);
  const weapon = VIRTUAL_SHOP_ITEMS.find((i) => i.id === equippedWeaponId) || VIRTUAL_SHOP_ITEMS[0];
  const petEvo =
    equippedPetId !== 'pet_none' && PET_EVOLUTIONS[equippedPetId]
      ? PET_EVOLUTIONS[equippedPetId][petProgress?.level || 1]
      : null;

  const [isHit, setIsHit] = useState(false);
  const [floatText, setFloatText] = useState<{ id: number; text: string; petAssist?: string } | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);

  const total = factionState.tasks.length;
  const doneCount = factionState.tasks.filter((t) => t.done).length;
  const progress = total === 0 ? 100 : Math.round((doneCount / total) * 100);
  const remainingHp = Math.max(0, 100 - progress);

  // 如果开启家长验收，未验收前最高停留在 begging（99%求饶）
  const waitingApproval =
    requireParentApproval && total > 0 && doneCount === total && !factionState.approved;
  const stage = waitingApproval
    ? 'begging'
    : getMonsterStage(progress, factionState.defeated);

  const quoteList = meta.quotes[stage];
  const quote = quoteList[doneCount % quoteList.length];

  const handleTaskClick = (taskId: string) => {
    const res = onToggleTask(factionId, taskId);
    if (res.attacked) {
      sound.playAttack();
      setIsHit(true);
      const dmg = total > 0 ? Math.round(100 / total) : 100;
      setFloatText({
        id: Date.now(),
        text: `${weapon.attackEffectLabel || '攻击!'} -${dmg}% HP`,
        petAssist: petEvo ? petEvo.assistText : undefined,
      });
      setTimeout(() => setIsHit(false), 500);
      setTimeout(() => {
        if (!res.defeatedNow && progress + dmg >= 34) {
          sound.playScared();
        }
      }, 220);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(factionId, newTaskTitle);
    setNewTaskTitle('');
    setShowAddInput(false);
    sound.playClick();
  };

  return (
    <div
      className="toy-card flex flex-col overflow-hidden transition-transform"
      style={{ backgroundColor: '#FFFFFF' }}
    >
      {/* 顶部阵营栏 */}
      <div
        className="px-4 py-3 flex items-center justify-between border-b-[3px] border-[#2B2129]"
        style={{ backgroundColor: meta.softBg }}
      >
        <div className="flex items-center gap-2">
          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white border-2 border-[#2B2129]"
            style={{ backgroundColor: meta.themeColor }}
          >
            {meta.factionLabel}
          </span>
          <h3 className="font-display text-lg text-[#2B2129] leading-none">{monsterName}</h3>
        </div>
        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-full border-2 border-[#2B2129] ${
            stage === 'defeated'
              ? 'bg-emerald-200 text-emerald-950'
              : stage === 'begging'
              ? 'bg-amber-200 text-amber-950'
              : 'bg-white text-[#2B2129]'
          }`}
        >
          {waitingApproval ? '待家长封印' : getStageLabel(stage)}
        </span>
      </div>

      {/* 怪兽互动舞台 */}
      <div className="relative px-4 pt-4 pb-3 flex flex-col items-center bg-gradient-to-b from-white to-[#FFFBF4]">
        {/* 台词气泡 */}
        <div className="mb-1 px-3 py-1.5 rounded-2xl bg-[#FFF9EE] border-2 border-[#2B2129] text-xs font-semibold text-[#2B2129] text-center max-w-[92%] relative">
          “{waitingApproval ? '呜呜我已经被打残啦，快叫爸爸妈妈验收封印我吧！' : quote}”
        </div>

        {/* 飘字伤害特效 + 宠物助攻 */}
        {floatText && (
          <div
            key={floatText.id}
            className="anim-float-dmg pointer-events-none absolute top-14 left-1/2 z-20 flex flex-col items-center gap-1"
          >
            <div className="whitespace-nowrap px-3 py-1 rounded-full bg-amber-300 border-2 border-[#2B2129] text-sm font-extrabold text-[#2B2129] shadow-sm">
              {floatText.text}
            </div>
            {floatText.petAssist && (
              <div className="whitespace-nowrap px-2.5 py-0.5 rounded-full bg-pink-200 border-2 border-[#2B2129] text-xs font-extrabold text-[#2B2129]">
                {floatText.petAssist}
              </div>
            )}
          </div>
        )}

        <MonsterAvatar monsterId={factionId} seasonId={seasonId} stage={stage} isHit={isHit} size={146} />

        {/* 血条与完成度 */}
        <div className="w-full mt-1">
          <div className="flex justify-between text-xs font-bold mb-1">
            <span className="text-[#635560]">
              怪兽血量 HP: <strong className="text-[#2B2129]">{waitingApproval ? 1 : remainingHp}%</strong>
            </span>
            <span style={{ color: meta.themeColor }}>
              作业进度 {progress}% ({doneCount}/{total})
            </span>
          </div>
          <div className="w-full h-4 rounded-full bg-[#EFE7DA] border-2 border-[#2B2129] overflow-hidden p-0.5">
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${waitingApproval ? 4 : remainingHp}%`,
                backgroundColor:
                  remainingHp > 60 ? meta.themeColor : remainingHp > 30 ? '#F59E0B' : '#EF4444',
              }}
            />
          </div>
        </div>

        {/* 已击败时的掉落宝石展示 */}
        {factionState.rewardClaimed && factionState.droppedGems.length > 0 && (
          <div className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-xs font-bold text-emerald-900">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>今日已击败！获得：</span>
            {factionState.droppedGems.map((g, idx) => (
              <GemIcon key={idx} type={g} size={22} />
            ))}
          </div>
        )}

        {waitingApproval && (
          <div className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-amber-50 border-2 border-amber-400 text-xs font-bold text-amber-900">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>全部完成！请家长到后台验收并结算宝石</span>
          </div>
        )}
      </div>

      {/* 今日作业任务列表 */}
      <div className="p-4 pt-2 flex-1 flex flex-col gap-2 bg-white border-t-2 border-dashed border-[#E6DAC8]">
        {total === 0 ? (
          <div className="text-center py-4 text-sm text-[#635560] font-medium">
            今日暂无该科作业，本阵营自动休战通关 🎉
          </div>
        ) : (
          factionState.tasks.map((task) => {
            const lockedDone = factionState.rewardClaimed && task.done;
            return (
              <div
                key={task.id}
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl border-2 transition-all ${
                  task.done
                    ? 'bg-emerald-50/80 border-emerald-500/70'
                    : 'bg-[#FFFDF9] border-[#2B2129] hover:bg-[#FFF6E8]'
                }`}
              >
                <button
                  type="button"
                  disabled={lockedDone}
                  onClick={() => handleTaskClick(task.id)}
                  className="flex-1 flex items-center gap-3 text-left cursor-pointer disabled:cursor-default"
                >
                  <span
                    className={`w-6 h-6 rounded-lg border-2 border-[#2B2129] flex items-center justify-center shrink-0 transition-colors ${
                      task.done ? 'bg-emerald-400 text-[#2B2129]' : 'bg-white'
                    }`}
                  >
                    {task.done && <Check className="w-4 h-4 stroke-[3]" />}
                  </span>
                  <span
                    className={`text-sm font-bold leading-snug ${
                      task.done ? 'line-through text-[#7B6E78]' : 'text-[#2B2129]'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
                {!lockChildTaskEdit && !factionState.rewardClaimed && (
                  <button
                    type="button"
                    onClick={() => onRemoveTask(factionId, task.id)}
                    className="p-1 text-[#A494A0] hover:text-rose-500 opacity-70 group-hover:opacity-100 cursor-pointer"
                    title="删除这项临时作业"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })
        )}

        {/* 添加今日临时作业 */}
        {!lockChildTaskEdit && !factionState.rewardClaimed && (
          <div className="mt-1">
            {showAddInput ? (
              <form onSubmit={handleAddSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="输入今日新作业..."
                  className="flex-1 px-3 py-1.5 text-sm rounded-xl border-2 border-[#2B2129] bg-[#FFFDF9] focus:outline-none focus:ring-2 focus:ring-amber-400"
                  autoFocus
                />
                <button
                  type="submit"
                  className="toy-btn px-3 py-1.5 text-xs font-bold bg-amber-300 text-[#2B2129]"
                >
                  添加
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddInput(false)}
                  className="px-2 text-xs font-bold text-[#635560] cursor-pointer"
                >
                  取消
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowAddInput(true)}
                className="w-full py-1.5 rounded-xl border-2 border-dashed border-[#CBBBA6] text-xs font-bold text-[#635560] hover:border-[#2B2129] hover:text-[#2B2129] flex items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                临时添加一项{meta.factionLabel.slice(0, 2)}作业
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
