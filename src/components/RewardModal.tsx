import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, X, Zap } from 'lucide-react';
import type { BattleRewardPopup, HeroProfile, SeasonId } from '../types';
import { GEM_CONFIG, PET_EVOLUTIONS, VIRTUAL_SHOP_ITEMS } from '../data/gameConfig';
import { MonsterAvatar } from './MonsterAvatar';
import { HeroAvatar } from './HeroAvatar';
import { GemIcon } from './GemIcon';
import { sound } from '../utils/sound';

interface RewardModalProps {
  popup: BattleRewardPopup | null;
  profile: HeroProfile;
  seasonId: SeasonId;
  onClose: () => void;
  onGoToBag: () => void;
}

type StagePhase = 'dash' | 'impact' | 'ko' | 'result';

export const RewardModal: React.FC<RewardModalProps> = ({
  popup,
  profile,
  seasonId,
  onClose,
  onGoToBag,
}) => {
  const [phase, setPhase] = useState<StagePhase>('result');

  useEffect(() => {
    if (!popup) return;

    if (!popup.showBattleStage) {
      setPhase('result');
      if (!popup.waitingApproval) {
        confetti({
          particleCount: 70,
          spread: 70,
          origin: { y: 0.55 },
          colors: ['#FF6B4A', '#3B82F6', '#22C55E', '#EC4899', '#FACC15'],
        });
      }
      return;
    }

    // 启动 1.5 秒高燃对决战斗舞台演出
    setPhase('dash');
    sound.playAttack();

    const tImpact = window.setTimeout(() => {
      setPhase('impact');
      sound.playScared();
    }, 450);

    const tKo = window.setTimeout(() => {
      setPhase('ko');
      if (popup.isBoss) sound.playBossDefeat();
      else sound.playSoulOut();
    }, 950);

    const tResult = window.setTimeout(() => {
      setPhase('result');
      if (!popup.waitingApproval) {
        confetti({
          particleCount: popup.isBoss ? 120 : 65,
          spread: popup.isBoss ? 90 : 65,
          origin: { y: 0.55 },
          colors: ['#FF6B4A', '#3B82F6', '#22C55E', '#EC4899', '#FACC15'],
        });
      }
    }, 1580);

    return () => {
      window.clearTimeout(tImpact);
      window.clearTimeout(tKo);
      window.clearTimeout(tResult);
    };
  }, [popup]);

  if (!popup) return null;

  const weapon = VIRTUAL_SHOP_ITEMS.find((i) => i.id === profile.equippedWeapon);
  const petProg =
    profile.equippedPet !== 'pet_none' ? profile.petProgress[profile.equippedPet] : undefined;
  const petEvo =
    profile.equippedPet !== 'pet_none' && PET_EVOLUTIONS[profile.equippedPet]
      ? PET_EVOLUTIONS[profile.equippedPet][petProg?.level || 1]
      : null;

  const totalCoinValue = popup.gems.reduce((sum, g) => sum + GEM_CONFIG[g].coins, 0);
  const isBattlePlaying = phase !== 'result';

  const monsterBattleStage =
    phase === 'dash'
      ? 'fierce'
      : phase === 'impact'
      ? 'begging'
      : popup.waitingApproval
      ? 'begging'
      : 'defeated';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2129]/65 backdrop-blur-xs">
      <div
        className={`toy-card w-full max-w-lg bg-[#FFFDF9] p-6 relative ${
          phase === 'impact' ? 'anim-arena-shake' : ''
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full border-2 border-[#2B2129] bg-white flex items-center justify-center cursor-pointer hover:bg-rose-100 z-20"
        >
          <X className="w-4 h-4" />
        </button>

        {/* 阶段一：1.5 秒拟人化主角攻击毛毛团怪兽对决舞台 */}
        {isBattlePlaying ? (
          <div className="flex flex-col items-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-300 border-2 border-[#2B2129] text-xs font-extrabold text-[#2B2129] mb-2">
              <Zap className="w-3.5 h-3.5" />
              {popup.isBoss ? '终极一击 · 决战大 BOSS！' : `${profile.heroName} 发起攻击！`}
            </div>
            {popup.taskTitle && (
              <div className="text-xs font-bold text-[#635560] mb-3">
                完成作业：《{popup.taskTitle}》
              </div>
            )}

            <div className="w-full h-52 rounded-3xl border-[3px] border-[#2B2129] bg-gradient-to-b from-[#DBEAFE] via-[#FFF9EE] to-[#FEF3C7] relative overflow-hidden flex items-end justify-between px-4 sm:px-8 pb-4">
              {/* 草地地板 */}
              <div className="absolute bottom-0 left-0 right-0 h-11 bg-[#86EFAC] border-t-[3px] border-[#2B2129]" />

              {/* 左侧：拟人化主角冲锋 */}
              <div
                className={`relative z-10 ${
                  phase === 'dash'
                    ? popup.isBoss
                      ? 'anim-hero-boss-dash'
                      : 'anim-hero-dash'
                    : ''
                }`}
              >
                <HeroAvatar
                  profile={profile}
                  size={128}
                  attacking={phase === 'dash' || phase === 'impact'}
                  showPet={true}
                />
              </div>

              {/* 飞行光波 / 斩击特效 */}
              {phase === 'dash' && (
                <div className="anim-projectile absolute left-28 bottom-16 z-20 text-3xl pointer-events-none">
                  {weapon?.emoji || '✨'}
                </div>
              )}

              {phase === 'impact' && (
                <div className="anim-slash absolute right-20 bottom-16 z-30 pointer-events-none px-3 py-1 rounded-full bg-amber-300 border-2 border-[#2B2129] font-display text-lg text-[#2B2129] whitespace-nowrap shadow-md">
                  {weapon?.attackEffectLabel || '砰！暴击！'}
                </div>
              )}

              {phase === 'ko' && (
                <div className="anim-float-dmg absolute right-14 top-6 z-30 pointer-events-none px-3 py-1 rounded-full bg-rose-400 text-white border-2 border-[#2B2129] font-extrabold text-sm">
                  {popup.waitingApproval ? '打残求饶！' : 'K.O. 灵魂出窍！'}
                </div>
              )}

              {/* 右侧：对应任务的毛毛团怪兽 */}
              <div className="relative z-10">
                <MonsterAvatar
                  monsterId={popup.monsterId}
                  speciesId={popup.speciesId}
                  seasonId={seasonId}
                  stage={monsterBattleStage}
                  isHit={phase === 'impact'}
                  size={130}
                />
              </div>
            </div>

            <div className="mt-3 w-full flex items-center justify-between text-xs font-extrabold text-[#635560]">
              <span>
                {petEvo ? `${petEvo.assistText}` : '⚔️ 正义的作业攻击！'}
              </span>
              <button
                type="button"
                onClick={() => setPhase('result')}
                className="underline hover:text-[#2B2129] cursor-pointer"
              >
                跳过动画
              </button>
            </div>
          </div>
        ) : (
          /* 阶段二：宝石奖励结算画面 */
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

            <h3 className="font-display text-2xl text-[#2B2129] mb-1">
              {popup.bonusLabel
                ? popup.monsterName
                : popup.waitingApproval
                ? `${popup.monsterName} 已被打到求饶！`
                : `成功击败 ${popup.monsterName}！`}
            </h3>
            {popup.taskTitle && (
              <div className="text-xs font-bold text-[#635560] mb-1">
                对应作业：《{popup.taskTitle}》
              </div>
            )}

            {!popup.bonusLabel && (
              <MonsterAvatar
                monsterId={popup.monsterId}
                speciesId={popup.speciesId}
                seasonId={seasonId}
                stage={popup.waitingApproval ? 'begging' : 'defeated'}
                size={130}
              />
            )}

            {popup.waitingApproval ? (
              <p className="text-sm font-bold text-[#635560] mt-2 leading-relaxed">
                作业已完成！快请爸爸妈妈检查并在【家长后台】点击验收，怪兽就会立刻灵魂出窍并爆出宝石哦！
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
        )}
      </div>
    </div>
  );
};
