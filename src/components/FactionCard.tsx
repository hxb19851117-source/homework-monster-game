import React, { useState } from 'react';
import { Check, Plus, Trash2, Swords } from 'lucide-react';
import type { FactionId, FactionState, MonsterSpeciesId, SeasonId } from '../types';
import { MONSTER_META, MONSTER_SPECIES } from '../data/gameConfig';
import { MonsterAvatar } from './MonsterAvatar';
import { GemIcon } from './GemIcon';
import { sound } from '../utils/sound';

interface FactionCardProps {
  factionId: FactionId;
  seasonId: SeasonId;
  factionState: FactionState;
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
  lockChildTaskEdit,
  requireParentApproval,
  onToggleTask,
  onAddTask,
  onRemoveTask,
}) => {
  const meta = MONSTER_META[factionId];
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);

  const total = factionState.tasks.length;
  const doneCount = factionState.tasks.filter((t) => t.done).length;
  const allCleared = total === 0 || (doneCount === total && factionState.defeated);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(factionId, newTaskTitle);
    setNewTaskTitle('');
    setShowAddInput(false);
    sound.playClick();
  };

  return (
    <div className="toy-card flex flex-col overflow-hidden bg-white">
      {/* 顶部阵营栏 */}
      <div
        className="px-4 py-3 flex items-center justify-between border-b-[3px] border-[#2B2129]"
        style={{ backgroundColor: meta.softBg }}
      >
        <div className="flex items-center gap-2">
          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white border-2 border-[#2B2129]"
            style={{ backgroundColor: meta.themeColor }}
          >
            {meta.factionLabel}
          </span>
          <span className="font-display text-base text-[#2B2129]">
            {allCleared ? '🎉 本阵营已清空' : `守关怪兽 ${total - doneCount}/${total}`}
          </span>
        </div>
        <span
          className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border-2 border-[#2B2129] ${
            allCleared ? 'bg-emerald-300 text-emerald-950' : 'bg-white text-[#2B2129]'
          }`}
        >
          {doneCount}/{total}
        </span>
      </div>

      {/* v3.0: 一任务一怪兽独立卡片列表 */}
      <div className="p-3.5 flex-1 flex flex-col gap-3 bg-gradient-to-b from-white to-[#FFFBF4]">
        {total === 0 ? (
          <div className="text-center py-8 text-sm text-[#635560] font-bold">
            今日暂无{meta.factionLabel.slice(0, 2)}作业，本阵营自动休战通关 🎉
          </div>
        ) : (
          factionState.tasks.map((task) => {
            const speciesId: MonsterSpeciesId =
              task.speciesId ||
              (factionId === 'chinese' ? 'ink_fluff' : factionId === 'math' ? 'math_fluff' : 'abc_fluff');
            const spMeta = MONSTER_SPECIES[speciesId] || MONSTER_SPECIES.ink_fluff;
            const waitingApproval = requireParentApproval && task.done && !task.approved;
            const stage = waitingApproval ? 'begging' : task.done ? 'defeated' : 'fierce';
            const lockedDone = !!task.rewardClaimed && task.done;

            return (
              <div
                key={task.id}
                className={`group rounded-2xl border-[2.5px] p-2.5 flex items-center gap-3 transition-all ${
                  task.done && !waitingApproval
                    ? 'bg-emerald-50/85 border-emerald-500'
                    : waitingApproval
                    ? 'bg-amber-50 border-amber-500'
                    : 'bg-white border-[#2B2129] shadow-[0_3px_0_#2B2129]'
                }`}
              >
                {/* 该任务专属的毛毛团怪兽 */}
                <div className="shrink-0 bg-[#FFF9EE] rounded-2xl border-2 border-[#2B2129]/15 p-0.5">
                  <MonsterAvatar
                    monsterId={factionId}
                    speciesId={speciesId}
                    seasonId={seasonId}
                    stage={stage}
                    size={76}
                  />
                </div>

                {/* 任务信息与状态 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-extrabold px-1.5 py-0.5 rounded-md bg-amber-100 border border-[#2B2129]/30 text-[#2B2129]">
                      {spMeta.name}
                    </span>
                    <span className="text-[10px] font-bold text-[#635560]">
                      {waitingApproval ? '待家长验收' : task.done ? '灵魂出窍' : '凶巴巴守关中'}
                    </span>
                  </div>

                  <div
                    className={`mt-1 text-sm font-extrabold leading-snug break-words ${
                      task.done ? 'line-through text-[#7B6E78]' : 'text-[#2B2129]'
                    }`}
                  >
                    {task.title}
                  </div>

                  {/* 已击败展示掉落宝石 */}
                  {task.droppedGems && task.droppedGems.length > 0 && (
                    <div className="mt-1 flex items-center gap-1 text-[11px] font-extrabold text-emerald-700">
                      <span>掉落:</span>
                      {task.droppedGems.map((g, i) => (
                        <GemIcon key={i} type={g} size={18} />
                      ))}
                    </div>
                  )}
                </div>

                {/* 发起攻击 / 已击败按钮 */}
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={lockedDone}
                    onClick={() => onToggleTask(factionId, task.id)}
                    className={`toy-btn px-3 py-2 text-xs font-extrabold flex items-center gap-1 ${
                      task.done
                        ? waitingApproval
                          ? 'bg-amber-200 text-amber-950'
                          : 'bg-emerald-300 text-emerald-950'
                        : 'bg-amber-300 text-[#2B2129]'
                    }`}
                    title={task.done ? '已完成' : '点击发起主角攻击！'}
                  >
                    {task.done ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        {waitingApproval ? '待验' : '已击败'}
                      </>
                    ) : (
                      <>
                        <Swords className="w-3.5 h-3.5" />
                        攻击
                      </>
                    )}
                  </button>

                  {!lockChildTaskEdit && !task.rewardClaimed && (
                    <button
                      type="button"
                      onClick={() => onRemoveTask(factionId, task.id)}
                      className="p-1 text-[#A494A0] hover:text-rose-500 cursor-pointer"
                      title="删除这项作业"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* 临时添加作业（自动召唤新怪兽） */}
        {!lockChildTaskEdit && (
          <div className="mt-auto pt-1">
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
                  召唤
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
                className="w-full py-2 rounded-xl border-2 border-dashed border-[#CBBBA6] text-xs font-bold text-[#635560] hover:border-[#2B2129] hover:text-[#2B2129] flex items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                添加{meta.factionLabel.slice(0, 2)}作业（召唤新怪兽）
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
