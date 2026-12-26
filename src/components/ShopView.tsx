import React, { useState } from 'react';
import { Coins, Gift, Sparkles, Ticket, CheckCircle2, Lock, Pin, Shield } from 'lucide-react';
import type { HeroProfile, RealReward, Voucher } from '../types';
import {
  PET_SNACK_COST,
  STREAK_SHIELD_COST,
  VIRTUAL_SHOP_ITEMS,
} from '../data/gameConfig';

interface ShopViewProps {
  profile: HeroProfile;
  realRewards: RealReward[];
  vouchers: Voucher[];
  onPinRealReward: (rewardId: string | null) => void;
  onRedeemRealReward: (rewardId: string) => boolean;
  onBuyOrEquipVirtual: (itemId: string) => { ok: boolean; msg: string };
  onBuyStreakShield: () => { ok: boolean; msg: string };
  onBuyPetSnack: () => { ok: boolean; msg: string };
}

export const ShopView: React.FC<ShopViewProps> = ({
  profile,
  realRewards,
  vouchers,
  onPinRealReward,
  onRedeemRealReward,
  onBuyOrEquipVirtual,
  onBuyStreakShield,
  onBuyPetSnack,
}) => {
  const [tab, setTab] = useState<'real' | 'virtual' | 'vouchers'>('real');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleRedeem = (r: RealReward) => {
    const ok = onRedeemRealReward(r.id);
    if (ok) {
      showToast(`🎉 兑换成功！「${r.title}」心愿券已存入【我的奖券】，快拿给爸爸妈妈核销吧！`);
    } else {
      showToast('金币还不够哦，多打几只毛毛团怪兽攒宝石吧！');
    }
  };

  const handleVirtualClick = (id: string) => {
    const res = onBuyOrEquipVirtual(id);
    showToast(res.msg);
  };

  const unusedVouchersCount = vouchers.filter((v) => !v.used).length;

  return (
    <div className="space-y-5">
      {/* 商店顶栏 */}
      <div className="toy-card p-5 bg-gradient-to-r from-[#FFF0EB] via-[#FFF9EE] to-[#ECF4FF] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl text-[#2B2129]">
            🏪 勇士金币大商店
          </h2>
          <p className="text-sm font-bold text-[#635560] mt-1">
            可以把大心愿置顶到首页存钱罐，也能买连胜保护卡、宠物饼干与酷炫装备！
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3 py-2 rounded-2xl bg-sky-100 border-2 border-[#2B2129] text-xs font-extrabold text-sky-950 flex items-center gap-1">
            <Shield className="w-4 h-4 text-sky-600" />
            保护卡 ×{profile.streakShields}
          </div>
          <div className="px-4 py-2 rounded-2xl bg-amber-300 border-[2.5px] border-[#2B2129] shadow-[0_3px_0_#2B2129] flex items-center gap-2">
            <Coins className="w-5 h-5 text-[#2B2129]" />
            <span className="text-lg font-extrabold text-[#2B2129]">{profile.coins} 金币</span>
          </div>
        </div>
      </div>

      {/* 页签切换 */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setTab('real')}
          className={`toy-btn px-4 py-2.5 text-sm font-extrabold flex items-center gap-1.5 ${
            tab === 'real' ? 'bg-orange-400 text-white' : 'bg-white text-[#2B2129]'
          }`}
        >
          <Gift className="w-4 h-4" />
          现实心愿单
        </button>
        <button
          type="button"
          onClick={() => setTab('virtual')}
          className={`toy-btn px-4 py-2.5 text-sm font-extrabold flex items-center gap-1.5 ${
            tab === 'virtual' ? 'bg-violet-500 text-white' : 'bg-white text-[#2B2129]'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          装备、道具与萌宠
        </button>
        <button
          type="button"
          onClick={() => setTab('vouchers')}
          className={`toy-btn px-4 py-2.5 text-sm font-extrabold flex items-center gap-1.5 ${
            tab === 'vouchers' ? 'bg-emerald-500 text-white' : 'bg-white text-[#2B2129]'
          }`}
        >
          <Ticket className="w-4 h-4" />
          我的心愿券
          {unusedVouchersCount > 0 && (
            <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-300 text-[#2B2129] text-xs">
              {unusedVouchersCount}
            </span>
          )}
        </button>
      </div>

      {toast && (
        <div className="toy-card-sm px-4 py-3 bg-amber-100 text-[#2B2129] font-extrabold text-sm">
          {toast}
        </div>
      )}

      {/* 1. 现实心愿单 */}
      {tab === 'real' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {realRewards.map((reward) => {
            const canAfford = profile.coins >= reward.cost;
            const isPinned = profile.pinnedRewardId === reward.id;
            return (
              <div
                key={reward.id}
                className={`toy-card p-5 flex flex-col justify-between gap-4 ${
                  isPinned ? 'bg-[#FFFBF0] border-orange-500' : 'bg-white'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-[#FFF6E5] border-2 border-[#2B2129] flex items-center justify-center text-3xl shrink-0">
                    {reward.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <h3 className="font-display text-lg text-[#2B2129] leading-snug">
                        {reward.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          onPinRealReward(isPinned ? null : reward.id);
                          showToast(
                            isPinned
                              ? '已取消首页存钱罐置顶'
                              : `🎯 已将「${reward.title}」设为首页大心愿存钱罐目标！`
                          );
                        }}
                        className={`p-1.5 rounded-xl border-2 cursor-pointer shrink-0 transition-colors ${
                          isPinned
                            ? 'bg-orange-400 text-white border-[#2B2129]'
                            : 'bg-white text-[#8A7D88] border-[#E5D5BC] hover:border-[#2B2129] hover:text-[#2B2129]'
                        }`}
                        title={isPinned ? '取消首页置顶' : '设为首页大心愿存钱罐目标'}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs font-semibold text-[#635560] mt-1">
                      {reward.description || '兑换后生成心愿券找爸爸妈妈兑现！'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t-2 border-dashed border-[#E6DAC8]">
                  <span className="text-base font-extrabold text-amber-600 flex items-center gap-1">
                    🪙 {reward.cost} 金币
                  </span>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => handleRedeem(reward)}
                    className={`toy-btn px-4 py-2 text-xs font-extrabold ${
                      canAfford ? 'bg-amber-300 text-[#2B2129]' : 'bg-[#EDE7DD] text-[#7B6E78]'
                    }`}
                  >
                    {canAfford ? '立即兑换' : `还差 ${reward.cost - profile.coins} 币`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. 游戏内虚拟装扮 & 实用消耗品 */}
      {tab === 'virtual' && (
        <div className="space-y-6">
          {/* 实用冒险道具：连胜保护卡 & 宠物小饼干 */}
          <div className="space-y-3">
            <h3 className="font-display text-xl text-[#2B2129]">🎒 实用冒险补给品</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="toy-card-sm p-4 bg-sky-50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white border-2 border-[#2B2129] flex items-center justify-center text-2xl shrink-0">
                    🛡️
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-[#2B2129]">
                      连胜保护卡 <span className="text-sky-700">(已有 {profile.streakShields} 张)</span>
                    </div>
                    <div className="text-xs font-semibold text-[#635560] mt-0.5">
                      生病或外出忘打卡时自动消耗，稳稳保住连胜纪录！
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={profile.coins < STREAK_SHIELD_COST}
                  onClick={() => showToast(onBuyStreakShield().msg)}
                  className="toy-btn px-3.5 py-2 bg-amber-300 text-xs font-extrabold shrink-0"
                >
                  🪙 {STREAK_SHIELD_COST} 购买
                </button>
              </div>

              <div className="toy-card-sm p-4 bg-pink-50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white border-2 border-[#2B2129] flex items-center justify-center text-2xl shrink-0">
                    🦴
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-[#2B2129]">
                      宠物能量小饼干 <span className="text-pink-700">(已有 {profile.petSnacks} 块)</span>
                    </div>
                    <div className="text-xs font-semibold text-[#635560] mt-0.5">
                      喂给助战小宠物提升亲密度，助力宠物进化觉醒！
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={profile.coins < PET_SNACK_COST}
                  onClick={() => showToast(onBuyPetSnack().msg)}
                  className="toy-btn px-3.5 py-2 bg-amber-300 text-xs font-extrabold shrink-0"
                >
                  🪙 {PET_SNACK_COST} 购买
                </button>
              </div>
            </div>
          </div>

          {(
            [
              { cat: 'hair', title: '💇 拟人主角发型（可在英雄页自由改发色）' },
              { cat: 'headgear', title: '👑 可爱头饰与眼镜' },
              { cat: 'weapon', title: '⚔️ 酷炫打怪武器（改变对决攻击特效）' },
              { cat: 'skin', title: '🦸 英雄服装与飞扬披风' },
              { cat: 'pet', title: '🐾 助战萌宠伙伴（可喂养 3 阶进化！）' },
            ] as const
          ).map((section) => (
            <div key={section.cat} className="space-y-3">
              <h3 className="font-display text-xl text-[#2B2129]">{section.title}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {VIRTUAL_SHOP_ITEMS.filter((i) => i.category === section.cat).map((item) => {
                  const owned = profile.unlockedItems.includes(item.id);
                  const equipped =
                    profile.equippedHair === item.id ||
                    profile.equippedHeadgear === item.id ||
                    profile.equippedWeapon === item.id ||
                    profile.equippedSkin === item.id ||
                    profile.equippedPet === item.id;
                  const levelLocked = !owned && profile.level < item.minLevel;
                  return (
                    <div
                      key={item.id}
                      className={`toy-card-sm p-4 flex flex-col justify-between gap-3 ${
                        equipped ? 'bg-violet-50 border-violet-600' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#FFF9EE] border-2 border-[#2B2129] flex items-center justify-center text-2xl shrink-0">
                          {item.emoji}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <h4 className="font-extrabold text-sm text-[#2B2129]">{item.name}</h4>
                            {equipped && (
                              <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-violet-500 text-white">
                                穿戴中
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-[#635560] mt-1">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#E5D5BC]">
                        <span className="text-xs font-extrabold text-amber-700">
                          {owned ? '已拥有' : `🪙 ${item.cost} 金币`}
                        </span>
                        <button
                          type="button"
                          disabled={equipped || levelLocked || (!owned && profile.coins < item.cost)}
                          onClick={() => handleVirtualClick(item.id)}
                          className={`toy-btn px-3.5 py-1.5 text-xs font-extrabold flex items-center gap-1 ${
                            equipped
                              ? 'bg-emerald-200 text-emerald-950'
                              : owned
                              ? 'bg-white text-[#2B2129]'
                              : 'bg-amber-300 text-[#2B2129]'
                          }`}
                        >
                          {levelLocked ? (
                            <>
                              <Lock className="w-3.5 h-3.5" /> Lv.{item.minLevel} 解锁
                            </>
                          ) : equipped ? (
                            '已穿戴'
                          ) : owned ? (
                            '换上装备'
                          ) : (
                            '购买穿戴'
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. 我的心愿券 */}
      {tab === 'vouchers' && (
        <div className="space-y-3">
          {vouchers.length === 0 ? (
            <div className="toy-card p-8 text-center bg-white text-[#635560] font-bold">
              还没有兑换过现实心愿券哦，快去攒金币兑换第一个心愿吧！
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vouchers.map((v) => (
                <div
                  key={v.id}
                  className={`toy-card-sm p-4 flex items-center justify-between gap-3 ${
                    v.used ? 'bg-[#F5F1EB] opacity-75' : 'bg-[#FFFDF5]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-amber-100 border-2 border-[#2B2129] flex items-center justify-center text-2xl">
                      {v.emoji}
                    </div>
                    <div>
                      <div className="font-extrabold text-[#2B2129]">{v.rewardTitle}</div>
                      <div className="text-xs font-semibold text-[#635560] mt-0.5">
                        券号 {v.id} · {v.redeemedAt}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 border-[#2B2129] shrink-0 flex items-center gap-1 ${
                      v.used ? 'bg-emerald-200 text-emerald-950' : 'bg-amber-300 text-[#2B2129]'
                    }`}
                  >
                    {v.used ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> 已实现
                      </>
                    ) : (
                      '找爸妈核销'
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
