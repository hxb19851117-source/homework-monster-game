import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, BookOpen, Edit3, Check, Heart, Palette, Lock } from 'lucide-react';
import type {
  BestiaryEntry,
  DailyHistoryRecord,
  HeroProfile,
  MonsterId,
  MonsterSpeciesId,
  SeasonId,
  SpeciesBestiaryEntry,
  TodayState,
  VirtualCategory,
} from '../types';
import {
  ACHIEVEMENTS,
  HAIR_COLORS,
  MONSTER_SPECIES,
  PET_EVOLUTIONS,
  SEASONS,
  SEASON_ORDER,
  SPECIES_ORDER,
  VIRTUAL_SHOP_ITEMS,
  getExpForNextLevel,
  getHeroTitle,
} from '../data/gameConfig';
import { MonsterAvatar } from './MonsterAvatar';
import { HeroAvatar } from './HeroAvatar';
import { GrowthReportCard } from './GrowthReportCard';

interface HeroBestiaryViewProps {
  profile: HeroProfile;
  todayState: TodayState;
  dailyHistory: DailyHistoryRecord[];
  bestiary: Record<MonsterId, BestiaryEntry>;
  speciesBestiary: Partial<Record<MonsterSpeciesId, SpeciesBestiaryEntry>>;
  unlockedAchievements: string[];
  onUpdateIdentity: (heroName: string, avatarId: string) => void;
  onEquipOrBuyItem: (itemId: string) => { ok: boolean; msg: string };
  onUpdateHairColor: (hex: string) => void;
  onFeedPet: () => { ok: boolean; evolved: boolean; msg: string };
  onGoShop: () => void;
}

const WARDROBE_TABS: Array<{ id: VirtualCategory; label: string }> = [
  { id: 'hair', label: '发型/发色' },
  { id: 'headgear', label: '头饰/眼镜' },
  { id: 'skin', label: '服装/披风' },
  { id: 'weapon', label: '武器' },
  { id: 'pet', label: '萌宠' },
];

export const HeroBestiaryView: React.FC<HeroBestiaryViewProps> = ({
  profile,
  todayState,
  dailyHistory,
  speciesBestiary,
  unlockedAchievements,
  onUpdateIdentity,
  onEquipOrBuyItem,
  onUpdateHairColor,
  onFeedPet,
  onGoShop,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.heroName);
  const [wardrobeTab, setWardrobeTab] = useState<VirtualCategory>('hair');
  const [dressToast, setDressToast] = useState<string | null>(null);
  const [previewDefeatedMap, setPreviewDefeatedMap] = useState<Record<string, boolean>>({});
  const [selectedSeason, setSelectedSeason] = useState<SeasonId>(todayState.seasonId);
  const [petToast, setPetToast] = useState<string | null>(null);

  const titleObj = getHeroTitle(profile.level);
  const nextExp = getExpForNextLevel(profile.level);
  const expPercent = Math.min(100, Math.round((profile.exp / nextExp) * 100));

  const hasActivePet = profile.equippedPet !== 'pet_none' && !!PET_EVOLUTIONS[profile.equippedPet];
  const petProg = hasActivePet
    ? profile.petProgress[profile.equippedPet] || { level: 1, exp: 0, feedsCount: 0 }
    : null;
  const petEvo = hasActivePet && petProg ? PET_EVOLUTIONS[profile.equippedPet][petProg.level] : null;

  const unlockedSpeciesCount = SPECIES_ORDER.filter(
    (sid) => (speciesBestiary[sid]?.defeatedCount || 0) > 0
  ).length;

  const handleSaveName = () => {
    onUpdateIdentity(nameDraft, profile.avatarId);
    setEditingName(false);
  };

  const handleFeedClick = () => {
    const res = onFeedPet();
    setPetToast(res.msg);
    if (res.evolved) {
      confetti({ particleCount: 95, spread: 80, origin: { y: 0.55 } });
    }
    setTimeout(() => setPetToast(null), 3200);
  };

  const handleWardrobeItemClick = (id: string) => {
    const res = onEquipOrBuyItem(id);
    setDressToast(res.msg);
    setTimeout(() => setDressToast(null), 2600);
  };

  return (
    <div className="space-y-6">
      {/* 拟人化 Q 版小英雄 DIY 换装间 */}
      <div className="toy-card p-5 bg-gradient-to-br from-[#FFF8E8] via-white to-[#F5F0FF]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* 左侧：实时全身预览舞台 */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="w-full rounded-3xl border-[3px] border-[#2B2129] bg-gradient-to-b from-[#DBEAFE] via-[#FFF9EE] to-[#FEF3C7] py-4 flex flex-col items-center relative overflow-hidden">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border-2 border-[#2B2129] text-[11px] font-extrabold mb-1">
                <Palette className="w-3.5 h-3.5 text-violet-600" />
                DIY 英雄换装间
              </div>
              <div className="anim-hero-idle">
                <HeroAvatar profile={profile} size={168} showPet={true} />
              </div>

              {/* 昵称与等级 */}
              <div className="mt-1 flex items-center gap-1.5">
                {editingName ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      maxLength={12}
                      className="w-28 px-2 py-0.5 text-sm font-bold rounded-xl border-2 border-[#2B2129] bg-white"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={handleSaveName}
                      className="toy-btn p-1 bg-emerald-300"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="font-display text-xl text-[#2B2129]">{profile.heroName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setNameDraft(profile.heroName);
                        setEditingName(true);
                      }}
                      className="p-1 text-[#635560] hover:text-[#2B2129] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] font-extrabold">
                <span className="px-2 py-0.5 rounded-full bg-violet-200 border border-[#2B2129]">
                  Lv.{profile.level} {titleObj.badge} {titleObj.title}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-200 border border-[#2B2129]">
                  🪙 {profile.coins} 币
                </span>
              </div>
            </div>

            {/* 经验进度条 */}
            <div className="w-full mt-3">
              <div className="flex justify-between text-[11px] font-extrabold mb-1 text-[#635560]">
                <span>经验值 EXP</span>
                <span className="text-violet-700">
                  {profile.exp} / {nextExp}
                </span>
              </div>
              <div className="w-full h-3.5 rounded-full bg-[#EFE7DA] border-2 border-[#2B2129] overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-violet-500 transition-all"
                  style={{ width: `${expPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* 右侧：5 部位自主搭配面板 */}
          <div className="lg:col-span-8 space-y-3.5">
            <div className="flex flex-wrap gap-2">
              {WARDROBE_TABS.map((wt) => (
                <button
                  key={wt.id}
                  type="button"
                  onClick={() => setWardrobeTab(wt.id)}
                  className={`toy-btn px-3.5 py-1.5 text-xs font-extrabold ${
                    wardrobeTab === wt.id ? 'bg-[#2B2129] text-white' : 'bg-white text-[#2B2129]'
                  }`}
                >
                  {wt.label}
                </button>
              ))}
            </div>

            {/* 发型分页额外提供 6 种免费发色 */}
            {wardrobeTab === 'hair' && (
              <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-2xl bg-white border-2 border-[#2B2129]/20">
                <span className="text-xs font-extrabold text-[#635560]">发色选择（免费）：</span>
                {HAIR_COLORS.map((hc) => (
                  <button
                    key={hc.id}
                    type="button"
                    onClick={() => onUpdateHairColor(hc.hex)}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                      profile.hairColor === hc.hex
                        ? 'border-[#2B2129] scale-115 ring-2 ring-amber-400'
                        : 'border-[#2B2129]/40'
                    }`}
                    style={{ backgroundColor: hc.hex }}
                    title={hc.label}
                  />
                ))}
              </div>
            )}

            {dressToast && (
              <div className="px-3 py-2 rounded-xl bg-amber-100 border-2 border-[#2B2129] text-xs font-extrabold text-[#2B2129]">
                {dressToast}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {VIRTUAL_SHOP_ITEMS.filter((i) => i.category === wardrobeTab).map((item) => {
                const owned = profile.unlockedItems.includes(item.id);
                const equipped =
                  profile.equippedHair === item.id ||
                  profile.equippedHeadgear === item.id ||
                  profile.equippedWeapon === item.id ||
                  profile.equippedSkin === item.id ||
                  profile.equippedPet === item.id;
                const lockedLv = !owned && profile.level < item.minLevel;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={equipped || lockedLv}
                    onClick={() => handleWardrobeItemClick(item.id)}
                    className={`toy-card-sm p-3 text-left flex flex-col gap-1.5 transition-all cursor-pointer disabled:cursor-default ${
                      equipped
                        ? 'bg-violet-100 border-violet-600'
                        : owned
                        ? 'bg-white hover:bg-[#FFF9EE]'
                        : 'bg-[#FFFDF9] hover:bg-amber-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{item.emoji}</span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                          equipped
                            ? 'bg-violet-500 text-white border-violet-700'
                            : owned
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                            : 'bg-amber-100 text-amber-900 border-amber-500'
                        }`}
                      >
                        {equipped ? '穿戴中' : owned ? '点击换上' : lockedLv ? `Lv.${item.minLevel}` : `🪙 ${item.cost}`}
                      </span>
                    </div>
                    <div className="font-extrabold text-xs text-[#2B2129]">{item.name}</div>
                    <div className="text-[11px] font-medium text-[#635560] leading-snug">
                      {lockedLv ? (
                        <span className="inline-flex items-center gap-0.5">
                          <Lock className="w-3 h-3" /> 需要 Lv.{item.minLevel} 解锁
                        </span>
                      ) : (
                        item.description
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 助战萌宠喂养进化屋 */}
      <div className="toy-card p-5 bg-gradient-to-r from-[#FFF0F6] via-white to-[#FFF9EE]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-pink-100 border-[2.5px] border-[#2B2129] flex items-center justify-center text-3xl shrink-0">
              {petEvo ? petEvo.emoji : '🐾'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-pink-500" />
                <h3 className="font-display text-xl text-[#2B2129]">萌宠喂养与进化屋</h3>
                {petEvo && petProg && (
                  <span className="px-2.5 py-0.5 rounded-full bg-pink-200 border border-[#2B2129] text-xs font-extrabold">
                    第 {petProg.level} 阶 · {petEvo.name}
                  </span>
                )}
              </div>
              {petEvo && petProg ? (
                <div className="mt-1.5 space-y-1">
                  <div className="text-xs font-bold text-[#635560]">
                    对决助攻台词：<span className="text-pink-700">“{petEvo.assistText}”</span>
                  </div>
                  {petProg.level < 3 ? (
                    <div className="flex items-center gap-2">
                      <div className="w-40 h-3 rounded-full bg-[#F3E5EB] border border-[#2B2129] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-pink-400 to-rose-500 transition-all"
                          style={{
                            width: `${Math.min(100, Math.round((petProg.exp / petEvo.needExpToNext) * 100))}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs font-extrabold text-pink-700">
                        进化经验 {petProg.exp}/{petEvo.needExpToNext}
                      </span>
                    </div>
                  ) : (
                    <div className="text-xs font-extrabold text-amber-600">
                      👑 已进化至最高传说觉醒形态！
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs font-bold text-[#635560] mt-1">
                  还没有出战的小宠物，快在上面换装间【萌宠】或商店领养一只一起打怪吧！
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {petEvo && (
              <button
                type="button"
                disabled={profile.petSnacks <= 0 || (petProg?.level ?? 1) >= 3}
                onClick={handleFeedClick}
                className="toy-btn px-4 py-2.5 bg-pink-300 text-[#2B2129] text-xs font-extrabold"
              >
                🦴 喂 1 块小饼干 (余 {profile.petSnacks} 块)
              </button>
            )}
            <button
              type="button"
              onClick={onGoShop}
              className="toy-btn px-3.5 py-2.5 bg-white text-[#2B2129] text-xs font-extrabold"
            >
              {petEvo ? '去买小饼干' : '去商店逛逛'}
            </button>
          </div>
        </div>
        {petToast && (
          <div className="mt-3 px-3.5 py-2 rounded-xl bg-amber-100 border-2 border-[#2B2129] text-xs font-extrabold text-[#2B2129]">
            {petToast}
          </div>
        )}
      </div>

      {/* 每周/每月成长战报 */}
      <GrowthReportCard
        profile={profile}
        todayState={todayState}
        dailyHistory={dailyHistory}
      />

      {/* 16 种毛毛团怪兽大图鉴 */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-orange-600" />
            <h3 className="font-display text-2xl text-[#2B2129]">
              毛毛团怪兽大图鉴 ({unlockedSpeciesCount}/{SPECIES_ORDER.length})
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SEASON_ORDER.map((sid) => (
              <button
                key={sid}
                type="button"
                onClick={() => setSelectedSeason(sid)}
                className={`toy-btn px-3 py-1 text-xs font-extrabold ${
                  selectedSeason === sid ? 'bg-[#2B2129] text-white' : 'bg-white text-[#2B2129]'
                }`}
              >
                {SEASONS[sid].badge}
                {sid === todayState.seasonId ? ' · 当前' : ''}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {SPECIES_ORDER.map((sid) => {
            const sp = MONSTER_SPECIES[sid];
            const entry = speciesBestiary[sid];
            const count = entry?.defeatedCount || 0;
            const unlocked = count > 0;
            const showSoul = previewDefeatedMap[sid] ?? unlocked;
            const mappedMonsterId: MonsterId =
              sp.homeFaction || 'chinese';

            return (
              <div
                key={sid}
                className="toy-card-sm p-3.5 bg-white flex flex-col items-center text-center"
              >
                <div className="w-full flex items-center justify-between mb-1 gap-1">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border border-[#2B2129] ${
                      sp.rarity === 'BOSS'
                        ? 'bg-violet-500 text-white'
                        : sp.rarity === '稀有'
                        ? 'bg-pink-200 text-pink-950'
                        : sp.rarity === '精良'
                        ? 'bg-sky-200 text-sky-950'
                        : 'bg-emerald-100 text-emerald-950'
                    }`}
                  >
                    {sp.isOriginal ? `元老·${sp.rarity}` : sp.rarity}
                  </span>
                  <span className="text-[11px] font-extrabold text-[#635560]">
                    击败 {count} 次
                  </span>
                </div>

                <div className={unlocked ? '' : 'opacity-45 grayscale'}>
                  <MonsterAvatar
                    monsterId={mappedMonsterId}
                    speciesId={sid}
                    seasonId={selectedSeason}
                    stage={unlocked && showSoul ? 'defeated' : 'fierce'}
                    size={108}
                  />
                </div>

                <h4 className="font-display text-base text-[#2B2129] mt-1">{sp.name}</h4>
                <p className="text-[11px] font-semibold text-[#635560] mt-1 leading-snug flex-1">
                  {sp.lore}
                </p>

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewDefeatedMap((prev) => ({ ...prev, [sid]: !showSoul }))
                    }
                    className="toy-btn mt-2.5 w-full py-1 text-[11px] font-extrabold bg-[#FFF6E5] text-[#2B2129]"
                  >
                    {showSoul ? '看凶凶态 😠' : '看灵魂出窍 👻'}
                  </button>
                ) : (
                  <div className="mt-2.5 w-full py-1 rounded-xl bg-[#F2ECE2] text-[11px] font-bold text-[#8A7D88]">
                    尚未遇见击败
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
