import React, { useState } from 'react';
import { Award, BookOpen, Edit3, Check } from 'lucide-react';
import type { BestiaryEntry, HeroProfile, MonsterId } from '../types';
import {
  ACHIEVEMENTS,
  HERO_AVATARS,
  MONSTER_META,
  VIRTUAL_SHOP_ITEMS,
  getExpForNextLevel,
  getHeroTitle,
} from '../data/gameConfig';
import { MonsterAvatar } from './MonsterAvatar';

interface HeroBestiaryViewProps {
  profile: HeroProfile;
  bestiary: Record<MonsterId, BestiaryEntry>;
  unlockedAchievements: string[];
  onUpdateIdentity: (heroName: string, avatarId: string) => void;
}

export const HeroBestiaryView: React.FC<HeroBestiaryViewProps> = ({
  profile,
  bestiary,
  unlockedAchievements,
  onUpdateIdentity,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.heroName);
  const [previewDefeatedMap, setPreviewDefeatedMap] = useState<Record<string, boolean>>({});

  const titleObj = getHeroTitle(profile.level);
  const nextExp = getExpForNextLevel(profile.level);
  const expPercent = Math.min(100, Math.round((profile.exp / nextExp) * 100));

  const weapon = VIRTUAL_SHOP_ITEMS.find((i) => i.id === profile.equippedWeapon);
  const skin = VIRTUAL_SHOP_ITEMS.find((i) => i.id === profile.equippedSkin);
  const pet = VIRTUAL_SHOP_ITEMS.find((i) => i.id === profile.equippedPet);
  const avatar = HERO_AVATARS.find((a) => a.id === profile.avatarId) || HERO_AVATARS[0];

  const handleSaveName = () => {
    onUpdateIdentity(nameDraft, profile.avatarId);
    setEditingName(false);
  };

  return (
    <div className="space-y-6">
      {/* 英雄档案卡片 */}
      <div className="toy-card p-5 bg-white grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-5 flex items-center gap-4">
          <div
            className="w-20 h-20 rounded-3xl border-[3px] border-[#2B2129] shadow-[0_4px_0_#2B2129] flex items-center justify-center text-4xl shrink-0 relative"
            style={{ backgroundColor: avatar.bg }}
          >
            {avatar.emoji}
            {pet && pet.id !== 'pet_none' && (
              <span
                className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-white border-2 border-[#2B2129] flex items-center justify-center text-lg"
                title={`助战伙伴：${pet.name}`}
              >
                {pet.emoji}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              {editingName ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    maxLength={12}
                    className="w-32 px-2 py-1 text-sm font-bold rounded-xl border-2 border-[#2B2129]"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleSaveName}
                    className="toy-btn p-1.5 bg-emerald-300"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="font-display text-2xl text-[#2B2129] truncate">
                    {profile.heroName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(profile.heroName);
                      setEditingName(true);
                    }}
                    className="p-1 text-[#635560] hover:text-[#2B2129] cursor-pointer"
                    title="修改勇士昵称"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-violet-100 border-2 border-[#2B2129] text-xs font-extrabold text-violet-950">
                Lv.{profile.level} {titleObj.badge} {titleObj.title}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-orange-100 border-2 border-[#2B2129] text-xs font-extrabold text-orange-950">
                🔥 连胜 {profile.streakDays} 天
              </span>
            </div>

            {/* 切换头像 */}
            <div className="mt-2.5 flex items-center gap-1.5">
              {HERO_AVATARS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => onUpdateIdentity(profile.heroName, av.id)}
                  className={`w-8 h-8 rounded-xl border-2 text-base flex items-center justify-center cursor-pointer transition-transform ${
                    profile.avatarId === av.id
                      ? 'border-[#2B2129] scale-110 shadow-[0_2px_0_#2B2129]'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: av.bg }}
                  title={av.name}
                >
                  {av.emoji}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 右侧：经验条与当前装备 */}
        <div className="md:col-span-7 space-y-3">
          <div>
            <div className="flex justify-between text-xs font-extrabold mb-1">
              <span className="text-[#635560]">英雄成长经验值 EXP</span>
              <span className="text-violet-700">
                {profile.exp} / {nextExp} (距离 Lv.{profile.level + 1} 还差 {nextExp - profile.exp})
              </span>
            </div>
            <div className="w-full h-4 rounded-full bg-[#EFE7DA] border-2 border-[#2B2129] p-0.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-violet-500 transition-all duration-500"
                style={{ width: `${expPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-2.5 rounded-2xl bg-[#FFF9EE] border-2 border-[#2B2129]">
              <div className="text-[11px] font-bold text-[#635560]">当前武器</div>
              <div className="text-sm font-extrabold text-[#2B2129] mt-0.5">
                {weapon?.emoji} {weapon?.name}
              </div>
            </div>
            <div className="p-2.5 rounded-2xl bg-[#FFF9EE] border-2 border-[#2B2129]">
              <div className="text-[11px] font-bold text-[#635560]">英雄装扮</div>
              <div className="text-sm font-extrabold text-[#2B2129] mt-0.5">
                {skin?.emoji} {skin?.name}
              </div>
            </div>
            <div className="p-2.5 rounded-2xl bg-[#FFF9EE] border-2 border-[#2B2129]">
              <div className="text-[11px] font-bold text-[#635560]">助战伙伴</div>
              <div className="text-sm font-extrabold text-[#2B2129] mt-0.5">
                {pet?.emoji} {pet?.name}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 击败毛毛团怪兽图鉴 */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-orange-600" />
          <h3 className="font-display text-2xl text-[#2B2129]">毛毛团怪兽图鉴</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(['chinese', 'math', 'english', 'reading'] as MonsterId[]).map((mid) => {
            const meta = MONSTER_META[mid];
            const entry = bestiary[mid];
            const unlocked = entry.defeatedCount > 0;
            const showSoul = previewDefeatedMap[mid] ?? unlocked;

            return (
              <div
                key={mid}
                className="toy-card p-4 bg-white flex flex-col items-center text-center"
              >
                <div className="w-full flex items-center justify-between mb-1">
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-extrabold text-white border border-[#2B2129]"
                    style={{ backgroundColor: meta.themeColor }}
                  >
                    {meta.factionLabel}
                  </span>
                  <span className="text-xs font-extrabold text-[#635560]">
                    击败 {entry.defeatedCount} 次
                  </span>
                </div>

                <div className={unlocked ? '' : 'opacity-45 grayscale'}>
                  <MonsterAvatar
                    monsterId={mid}
                    stage={unlocked && showSoul ? 'defeated' : 'fierce'}
                    size={126}
                  />
                </div>

                <h4 className="font-display text-lg text-[#2B2129] mt-1">{meta.name}</h4>
                <p className="text-xs font-semibold text-[#635560] mt-1 leading-relaxed flex-1">
                  {meta.lore}
                </p>

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewDefeatedMap((prev) => ({ ...prev, [mid]: !showSoul }))
                    }
                    className="toy-btn mt-3 w-full py-1.5 text-xs font-extrabold bg-[#FFF6E5] text-[#2B2129]"
                  >
                    {showSoul ? '切换看：凶神恶煞态 😠' : '切换看：灵魂出窍态 👻'}
                  </button>
                ) : (
                  <div className="mt-3 w-full py-1.5 rounded-xl bg-[#F2ECE2] text-xs font-bold text-[#8A7D88]">
                    首次击败后点亮图鉴
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 成就勋章墙 */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-600" />
          <h3 className="font-display text-2xl text-[#2B2129]">
            冒险成就勋章 ({unlockedAchievements.length}/{ACHIEVEMENTS.length})
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {ACHIEVEMENTS.map((ach) => {
            const done = unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`toy-card-sm p-4 flex items-center gap-3.5 ${
                  done ? 'bg-amber-50' : 'bg-white opacity-60'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl border-2 border-[#2B2129] flex items-center justify-center text-2xl shrink-0 ${
                    done ? 'bg-amber-300' : 'bg-[#EFE7DA] grayscale'
                  }`}
                >
                  {ach.emoji}
                </div>
                <div>
                  <div className="font-extrabold text-sm text-[#2B2129] flex items-center gap-1.5">
                    {ach.title}
                    {done && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-400 text-[#2B2129] border border-[#2B2129]">
                        已达成
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold text-[#635560] mt-0.5">
                    {ach.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
