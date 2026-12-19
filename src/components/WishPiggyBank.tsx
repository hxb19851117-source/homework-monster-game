import React from 'react';
import { Target, Sparkles, ArrowRight } from 'lucide-react';
import type { RealReward } from '../types';

interface WishPiggyBankProps {
  coins: number;
  pinnedReward: RealReward | null;
  onRedeem: (rewardId: string) => boolean;
  onGoShop: () => void;
}

export const WishPiggyBank: React.FC<WishPiggyBankProps> = ({
  coins,
  pinnedReward,
  onRedeem,
  onGoShop,
}) => {
  if (!pinnedReward) {
    return (
      <div className="toy-card-sm px-4 py-3 bg-[#FFFDF9] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#635560]">
          <Target className="w-4 h-4 text-orange-500 shrink-0" />
          <span>还没有设定“大心愿存钱罐”目标，去商店挑一个最想要的礼物置顶吧！</span>
        </div>
        <button
          type="button"
          onClick={onGoShop}
          className="toy-btn px-3 py-1.5 bg-amber-300 text-xs font-extrabold text-[#2B2129] shrink-0"
        >
          去挑心愿
        </button>
      </div>
    );
  }

  const pct = Math.min(100, Math.round((coins / pinnedReward.cost) * 100));
  const remain = Math.max(0, pinnedReward.cost - coins);
  // 每日满勤平均产出约 16 金币
  const estDays = remain === 0 ? 0 : Math.max(1, Math.ceil(remain / 16));
  const canRedeem = coins >= pinnedReward.cost;

  return (
    <div className="toy-card-sm p-4 bg-gradient-to-r from-[#FFF7E6] via-[#FFFDF9] to-[#FEF2F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
      <div className="flex items-center gap-3.5 flex-1 min-w-0">
        <div className="w-12 h-12 rounded-2xl bg-amber-200 border-2 border-[#2B2129] flex items-center justify-center text-2xl shrink-0">
          {pinnedReward.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white text-[11px] font-extrabold border border-[#2B2129]">
              🎯 大心愿存钱罐
            </span>
            <span className="font-extrabold text-sm sm:text-base text-[#2B2129] truncate">
              {pinnedReward.title}
            </span>
            <span className="text-xs font-extrabold text-amber-700 ml-auto">
              🪙 {coins} / {pinnedReward.cost} 金币 ({pct}%)
            </span>
          </div>

          <div className="mt-2 w-full h-3.5 rounded-full bg-[#EFE7DA] border-2 border-[#2B2129] overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                canRedeem
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                  : 'bg-gradient-to-r from-amber-400 to-orange-500'
              }`}
              style={{ width: `${Math.max(pct, 3)}%` }}
            />
          </div>

          <div className="mt-1 text-xs font-bold text-[#635560]">
            {canRedeem ? (
              <span className="text-emerald-700 font-extrabold">
                🎉 金币攒够啦！现在就可以点击右侧按钮兑换你的超级大心愿！
              </span>
            ) : (
              <span>
                还差 <strong className="text-orange-600">{remain} 金币</strong>，大约再打{' '}
                <strong className="text-violet-700">{estDays} 天</strong> 大 BOSS 就能实现啦！
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {canRedeem ? (
          <button
            type="button"
            onClick={() => onRedeem(pinnedReward.id)}
            className="toy-btn px-4 py-2.5 bg-emerald-400 text-[#2B2129] text-xs font-extrabold flex items-center gap-1.5 animate-pulse"
          >
            <Sparkles className="w-4 h-4" />
            立即兑换心愿！
          </button>
        ) : (
          <button
            type="button"
            onClick={onGoShop}
            className="toy-btn px-3.5 py-2 bg-white text-[#2B2129] text-xs font-extrabold flex items-center gap-1"
          >
            换目标
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
