import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, X } from 'lucide-react';
import type { BattleRewardPopup, SeasonId } from '../types';
import { GEM_CONFIG } from '../data/gameConfig';
import { MonsterAvatar } from './MonsterAvatar';
import { GemIcon } from './GemIcon';

interface RewardModalProps {
  popup: BattleRewardPopup | null;
  seasonId: SeasonId;
  onClose: () => void;
  onGoToBag: () => void;
}

export const RewardModal: React.FC<RewardModalProps> = ({ popup, seasonId, onClose, onGoToBag }) => {
  useEffect(() => {
    if (!popup || popup.waitingApproval) return;
    confetti({
      particleCount: popup.isBoss ? 120 : 65,
      spread: popup.isBoss ? 90 : 65,
      origin: { y: 0.55 },
      colors: ['#FF6B4A', '#3B82F6', '#22C55E', '#EC4899', '#FACC15'],
    });
  }, [popup]);

  if (!popup) return null;

  const totalCoinValue = popup.gems.reduce((sum, g) => sum + GEM_CONFIG[g].coins, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2129]/55 backdrop-blur-xs">
      <div className="toy-card w-full max-w-md bg-[#FFFDF9] p-6 relative animate-[gemPop_0.35s_ease-out]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full border-2 border-[#2B2129] bg-white flex items-center justify-center cursor-pointer hover:bg-rose-100"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <span className="px-3 py-1 rounded-full text-xs font-extrabold border-2 border-[#2B2129] bg-amber-300 text-[#2B2129] mb-2">
            {popup.bonusLabel
              ? '🌟 作业质量暴击奖励！'
              : popup.waitingApproval
              ? '⏳ 等待爸爸妈妈验收'
              : popup.isBoss
              ? '🏆 终极大 BOSS 斩杀成功！'
              : '👻 怪兽倒地灵魂出窍啦！'}
          </span>

          <h3 className="font-display text-2xl text-[#2B2129] mb-2">
            {popup.bonusLabel
              ? popup.monsterName
              : popup.waitingApproval
              ? `${popup.monsterName} 已被打到求饶！`
              : `成功击败 ${popup.monsterName}！`}
          </h3>

          {!popup.bonusLabel && (
            <MonsterAvatar
              monsterId={popup.monsterId}
              seasonId={seasonId}
              stage={popup.waitingApproval ? 'begging' : 'defeated'}
              size={136}
            />
          )}

          {popup.waitingApproval ? (
            <p className="text-sm font-bold text-[#635560] mt-2 leading-relaxed">
              作业全部完成啦！快把作业拿给爸爸妈妈检查，在【家长后台】点击验收，怪兽就会立刻灵魂出窍并爆出宝石哦！
            </p>
          ) : (
            <>
              <div className="mt-3 w-full rounded-2xl bg-[#FFF6E5] border-2 border-[#2B2129] p-4">
                <div className="text-xs font-bold text-[#635560] mb-3.5 flex items-center justify-center gap-1">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  从怪兽体内爆出闪亮宝石！
                </div>
                <div className="flex items-center justify-center gap-4 flex-wrap">
                  {popup.gems.map((g, idx) => (
                    <div
                      key={idx}
                      className="anim-gem-pop flex flex-col items-center px-3 py-2 rounded-xl bg-white border-2 border-[#2B2129]"
                    >
                      <GemIcon type={g} size={40} />
                      <span className="text-xs font-extrabold mt-1 text-[#2B2129]">
                        {GEM_CONFIG[g].name}
                      </span>
                      <span className="text-[11px] font-bold text-amber-600">
                        可换 {GEM_CONFIG[g].coins} 金币
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-2.5 border-t-2 border-dashed border-[#E5D5BC] flex items-center justify-center gap-4 text-xs font-extrabold">
                  <span className="text-violet-700">⚡ 获得经验 +{popup.expGained} EXP</span>
                  <span className="text-amber-700">🪙 宝石总值 {totalCoinValue} 金币</span>
                </div>
              </div>

              <div className="mt-4 w-full flex gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="toy-btn flex-1 py-2.5 bg-white text-sm font-extrabold text-[#2B2129]"
                >
                  继续打怪
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToBag();
                  }}
                  className="toy-btn flex-1 py-2.5 bg-amber-300 text-sm font-extrabold text-[#2B2129]"
                >
                  去背包换金币 💎
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
