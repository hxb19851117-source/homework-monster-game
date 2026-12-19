import React, { useState } from 'react';
import { Coins, Sparkles, ArrowRight } from 'lucide-react';
import type { GemBag, GemType } from '../types';
import { GEM_CONFIG, GEM_ORDER } from '../data/gameConfig';
import { GemIcon } from './GemIcon';

interface GemBagViewProps {
  gemBag: GemBag;
  coins: number;
  onExchangeOne: (gemType: GemType) => number;
  onExchangeAll: () => { totalCoins: number; formula: string };
  onGoShop: () => void;
}

export const GemBagView: React.FC<GemBagViewProps> = ({
  gemBag,
  coins,
  onExchangeOne,
  onExchangeAll,
  onGoShop,
}) => {
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const totalGemCount = gemBag.green + gemBag.blue + gemBag.red + gemBag.pink;
  const totalPotentialCoins =
    gemBag.pink * 10 + gemBag.red * 5 + gemBag.blue * 3 + gemBag.green * 1;

  const handleExchangeSingle = (g: GemType) => {
    const earned = onExchangeOne(g);
    if (earned > 0) {
      setBannerMsg(`叮当！1 颗${GEM_CONFIG[g].name}换成了 +${earned} 枚金币！`);
    }
  };

  const handleExchangeAllClick = () => {
    const res = onExchangeAll();
    if (res.totalCoins > 0) {
      setBannerMsg(`🎉 超级兑换成功！算数时间：${res.formula}`);
    }
  };

  return (
    <div className="space-y-5">
      {/* 顶部总览横幅 */}
      <div className="toy-card p-5 bg-gradient-to-r from-[#FFF4D6] via-[#FFF9EE] to-[#FCE7F3] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white border-2 border-[#2B2129] text-xs font-extrabold text-[#2B2129] mb-2">
            💎 宝石兑换所
          </div>
          <h2 className="font-display text-2xl sm:text-3xl text-[#2B2129]">
            把怪兽体内的宝石换成金币！
          </h2>
          <p className="text-sm font-bold text-[#635560] mt-1">
            当前拥有 <span className="text-amber-600 text-base">{coins} 枚金币</span> · 背包内共有{' '}
            <span className="text-pink-600 text-base">{totalGemCount} 颗宝石</span>（共可换{' '}
            {totalPotentialCoins} 金币）
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={totalGemCount === 0}
            onClick={handleExchangeAllClick}
            className="toy-btn px-5 py-3 bg-amber-300 text-[#2B2129] font-extrabold text-sm flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            一键全部换金币 (+{totalPotentialCoins})
          </button>
          <button
            type="button"
            onClick={onGoShop}
            className="toy-btn px-4 py-3 bg-white text-[#2B2129] font-extrabold text-sm flex items-center gap-1.5"
          >
            去商店花金币
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 兑换成功算数提示条 */}
      {bannerMsg && (
        <div className="toy-card-sm px-4 py-3 bg-emerald-100 border-emerald-700 text-emerald-950 font-extrabold text-sm flex items-center justify-between">
          <span>{bannerMsg}</span>
          <button
            type="button"
            onClick={() => setBannerMsg(null)}
            className="text-xs underline cursor-pointer"
          >
            知道了
          </button>
        </div>
      )}

      {/* 4 色宝石卡片网格 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {GEM_ORDER.map((gemType) => {
          const meta = GEM_CONFIG[gemType];
          const count = gemBag[gemType];
          return (
            <div
              key={gemType}
              className="toy-card p-5 flex flex-col items-center text-center bg-white"
            >
              <div className="w-full flex items-center justify-between mb-2">
                <span
                  className="px-2.5 py-0.5 rounded-full text-xs font-extrabold border-2 border-[#2B2129]"
                  style={{ backgroundColor: meta.bgSoft, color: meta.borderColor }}
                >
                  {meta.rarityLabel}
                </span>
                <span className="text-xs font-extrabold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-400">
                  1 颗 = {meta.coins} 金币
                </span>
              </div>

              <div className="my-3 relative">
                <GemIcon type={gemType} size={68} />
                <span className="absolute -bottom-1 -right-3 px-2.5 py-0.5 rounded-full bg-[#2B2129] text-white text-sm font-extrabold border-2 border-white">
                  × {count}
                </span>
              </div>

              <h3 className="font-display text-xl text-[#2B2129] mt-1">{meta.name}</h3>
              <p className="text-xs font-semibold text-[#635560] mt-1 mb-4">
                {gemType === 'pink'
                  ? '大 BOSS 掉落的超级传说宝石！'
                  : gemType === 'red'
                  ? '大 BOSS 保底或小怪暴击掉落！'
                  : gemType === 'blue'
                  ? '击败语数英怪兽常见精良宝石'
                  : '击败小怪即可获得的基础宝石'}
              </p>

              <button
                type="button"
                disabled={count <= 0}
                onClick={() => handleExchangeSingle(gemType)}
                className="toy-btn w-full py-2.5 bg-amber-300 text-[#2B2129] font-extrabold text-sm flex items-center justify-center gap-1.5 mt-auto"
              >
                <Coins className="w-4 h-4" />
                兑换 1 颗 (+{meta.coins} 金币)
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
