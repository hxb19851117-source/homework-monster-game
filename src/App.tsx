import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Swords,
  Gem,
  Store,
  Trophy,
  Volume2,
  VolumeX,
  Settings,
  Coins,
  Flame,
} from 'lucide-react';
import { useGameStore } from './store/useGameStore';
import {
  HERO_AVATARS,
  VIRTUAL_SHOP_ITEMS,
  getExpForNextLevel,
  getHeroTitle,
} from './data/gameConfig';
import { FactionCard } from './components/FactionCard';
import { ReadingBossCard } from './components/ReadingBossCard';
import { RewardModal } from './components/RewardModal';
import { GemBagView } from './components/GemBagView';
import { ShopView } from './components/ShopView';
import { HeroBestiaryView } from './components/HeroBestiaryView';
import { ParentModal } from './components/ParentModal';
import { sound } from './utils/sound';

type NavTab = 'battle' | 'bag' | 'shop' | 'hero';

export function App() {
  const {
    state,
    rewardPopup,
    setRewardPopup,
    levelUpBanner,
    setLevelUpBanner,
    allThreeFactionsCleared,
    getReadingProgress,
    toggleFactionTask,
    toggleReadingTask,
    addReadingMinutes,
    unleashBossFinisher,
    addTodayTask,
    removeTodayTask,
    exchangeOneGem,
    exchangeAllGems,
    redeemRealReward,
    buyOrEquipVirtualItem,
    updateHeroIdentity,
    toggleSound,
    parentApproveMonster,
    parentRevokeTodayMonster,
    parentUseVoucher,
    parentSaveRealRewards,
    parentSaveTemplates,
    parentUpdateSettings,
    parentAdjustCoins,
    exportSaveJson,
    importSaveJson,
    resetAllData,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<NavTab>('battle');
  const [parentOpen, setParentOpen] = useState(false);

  useEffect(() => {
    if (levelUpBanner) {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.3 },
      });
      const id = setTimeout(() => setLevelUpBanner(null), 4000);
      return () => clearTimeout(id);
    }
  }, [levelUpBanner, setLevelUpBanner]);

  const { profile, todayState, settings } = state;
  const heroTitle = getHeroTitle(profile.level);
  const nextExp = getExpForNextLevel(profile.level);
  const expPct = Math.min(100, Math.round((profile.exp / nextExp) * 100));
  const avatar = HERO_AVATARS.find((a) => a.id === profile.avatarId) || HERO_AVATARS[0];
  const pet = VIRTUAL_SHOP_ITEMS.find((i) => i.id === profile.equippedPet);

  const totalGemsInBag =
    profile.gemBag.green + profile.gemBag.blue + profile.gemBag.red + profile.gemBag.pink;

  const factionClearedMap = {
    chinese:
      todayState.factions.chinese.tasks.length === 0 || todayState.factions.chinese.defeated,
    math: todayState.factions.math.tasks.length === 0 || todayState.factions.math.defeated,
    english:
      todayState.factions.english.tasks.length === 0 || todayState.factions.english.defeated,
  };

  const readingProgress = getReadingProgress(todayState);

  const switchTab = (tab: NavTab) => {
    sound.playClick();
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen pb-24 sm:pb-12">
      {/* 升级庆贺横幅 */}
      {levelUpBanner && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 toy-card-sm px-6 py-3 bg-gradient-to-r from-amber-300 via-yellow-200 to-pink-200 font-display text-lg text-[#2B2129] shadow-lg animate-bounce">
          🎉 恭喜升级！达到 Lv.{levelUpBanner} · 获得称号【{getHeroTitle(levelUpBanner).title}】！
        </div>
      )}

      {/* 顶部冒险状态栏 */}
      <header className="sticky top-0 z-30 bg-[#FFF9EE]/92 backdrop-blur-md border-b-[3px] border-[#2B2129]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* 左侧：英雄信息 */}
          <button
            type="button"
            onClick={() => switchTab('hero')}
            className="flex items-center gap-3 text-left cursor-pointer group"
          >
            <div
              className="w-12 h-12 rounded-2xl border-[2.5px] border-[#2B2129] shadow-[0_3px_0_#2B2129] flex items-center justify-center text-2xl relative group-hover:scale-105 transition-transform"
              style={{ backgroundColor: avatar.bg }}
            >
              {avatar.emoji}
              {pet && pet.id !== 'pet_none' && (
                <span className="absolute -bottom-1.5 -right-1.5 text-sm bg-white rounded-full border border-[#2B2129] w-5 h-5 flex items-center justify-center">
                  {pet.emoji}
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg sm:text-xl text-[#2B2129] leading-none">
                  {profile.heroName}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-violet-200 border border-[#2B2129] text-[11px] font-extrabold text-[#2B2129]">
                  Lv.{profile.level} {heroTitle.title}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="w-28 sm:w-36 h-2.5 rounded-full bg-[#EAE0D0] border border-[#2B2129] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-violet-500 transition-all duration-500"
                    style={{ width: `${expPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-extrabold text-[#635560]">
                  EXP {profile.exp}/{nextExp}
                </span>
              </div>
            </div>
          </button>

          {/* 右侧：金币 + 连胜 + 静音 + 家长入口 */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => switchTab('bag')}
              className="toy-btn px-3 py-1.5 bg-amber-300 text-[#2B2129] text-xs sm:text-sm font-extrabold flex items-center gap-1.5"
              title="点击前往宝石背包与金币兑换"
            >
              <Coins className="w-4 h-4" />
              <span>{profile.coins}</span>
            </button>

            <div
              className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-orange-100 border-[2.5px] border-[#2B2129] text-xs font-extrabold text-orange-950"
              title="连续满勤斩杀阅读大BOSS天数"
            >
              <Flame className="w-4 h-4 text-orange-500" />
              <span>连胜 {profile.streakDays} 天</span>
            </div>

            <button
              type="button"
              onClick={toggleSound}
              className="toy-btn p-2 bg-white text-[#2B2129]"
              title={settings.soundEnabled ? '点击静音' : '点击开启音效'}
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 text-rose-500" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setParentOpen(true);
              }}
              className="toy-btn px-3 py-1.5 bg-white text-[#2B2129] text-xs font-extrabold flex items-center gap-1"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">家长后台</span>
            </button>
          </div>
        </div>

        {/* 桌面端主导航 */}
        <div className="hidden sm:block border-t-2 border-dashed border-[#E6DAC8] bg-[#FFFDF9]">
          <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between">
            <nav className="flex items-center gap-2">
              {(
                [
                  { id: 'battle', label: '每日打怪战场', icon: Swords },
                  { id: 'bag', label: '宝石换金币', icon: Gem, badge: totalGemsInBag },
                  { id: 'shop', label: '心愿与装备商店', icon: Store },
                  { id: 'hero', label: '英雄与怪兽图鉴', icon: Trophy },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchTab(item.id)}
                    className={`toy-btn px-4 py-2 text-sm font-extrabold flex items-center gap-1.5 ${
                      active ? 'bg-[#2B2129] text-white' : 'bg-white text-[#2B2129]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    {'badge' in item && item.badge > 0 && (
                      <span className="ml-0.5 px-2 py-0.5 rounded-full bg-pink-500 text-white text-[11px] leading-none">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="text-xs font-extrabold text-[#635560]">
              📅 今日副本：{todayState.date}
            </div>
          </div>
        </div>
      </header>

      {/* 主内容区域 */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === 'battle' && (
          <div className="space-y-6">
            {/* 每日终极大 BOSS：阅读 */}
            <ReadingBossCard
              bossState={todayState.readingBoss}
              readingProgress={readingProgress}
              allThreeFactionsCleared={allThreeFactionsCleared}
              factionClearedMap={factionClearedMap}
              requireParentApproval={settings.requireParentApproval}
              streakDays={profile.streakDays}
              onToggleReadingTask={toggleReadingTask}
              onAddReadingMinutes={addReadingMinutes}
              onUnleashFinisher={unleashBossFinisher}
            />

            {/* 三大学科阵营毛毛团怪兽 */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-2xl text-[#2B2129] flex items-center gap-2">
                  ⚔️ 语 · 数 · 英 三阵营毛毛团怪兽
                </h2>
                <span className="text-xs font-extrabold text-[#635560]">
                  每勾选 1 项作业，攻击怪兽一次！
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {(['chinese', 'math', 'english'] as const).map((fid) => (
                  <FactionCard
                    key={fid}
                    factionId={fid}
                    factionState={todayState.factions[fid]}
                    equippedWeaponId={profile.equippedWeapon}
                    lockChildTaskEdit={settings.lockChildTaskEdit}
                    requireParentApproval={settings.requireParentApproval}
                    onToggleTask={toggleFactionTask}
                    onAddTask={addTodayTask}
                    onRemoveTask={removeTodayTask}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'bag' && (
          <GemBagView
            gemBag={profile.gemBag}
            coins={profile.coins}
            onExchangeOne={exchangeOneGem}
            onExchangeAll={exchangeAllGems}
            onGoShop={() => switchTab('shop')}
          />
        )}

        {activeTab === 'shop' && (
          <ShopView
            profile={profile}
            realRewards={state.shop.realRewards}
            vouchers={state.shop.vouchers}
            onRedeemRealReward={redeemRealReward}
            onBuyOrEquipVirtual={buyOrEquipVirtualItem}
          />
        )}

        {activeTab === 'hero' && (
          <HeroBestiaryView
            profile={profile}
            bestiary={state.bestiary}
            unlockedAchievements={state.unlockedAchievements}
            onUpdateIdentity={updateHeroIdentity}
          />
        )}
      </main>

      {/* 移动端底部固定导航栏 */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFDF9] border-t-[3px] border-[#2B2129] px-2 py-2 grid grid-cols-4 gap-1.5">
        {(
          [
            { id: 'battle', label: '打怪', icon: Swords },
            { id: 'bag', label: '宝石', icon: Gem, badge: totalGemsInBag },
            { id: 'shop', label: '商店', icon: Store },
            { id: 'hero', label: '图鉴', icon: Trophy },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => switchTab(item.id)}
              className={`relative py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold border-2 transition-colors ${
                active
                  ? 'bg-[#2B2129] text-white border-[#2B2129]'
                  : 'bg-white text-[#2B2129] border-transparent'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
              {'badge' in item && item.badge > 0 && (
                <span className="absolute top-1 right-3 px-1.5 py-0.2 rounded-full bg-pink-500 text-white text-[10px]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* 击败怪兽结算弹窗 */}
      <RewardModal
        popup={rewardPopup}
        onClose={() => setRewardPopup(null)}
        onGoToBag={() => switchTab('bag')}
      />

      {/* 家长后台弹窗 */}
      <ParentModal
        open={parentOpen}
        state={state}
        onClose={() => setParentOpen(false)}
        onApproveMonster={parentApproveMonster}
        onRevokeTodayMonster={parentRevokeTodayMonster}
        onUseVoucher={parentUseVoucher}
        onSaveRealRewards={parentSaveRealRewards}
        onSaveTemplates={parentSaveTemplates}
        onUpdateSettings={parentUpdateSettings}
        onAdjustCoins={parentAdjustCoins}
        onExportJson={exportSaveJson}
        onImportJson={importSaveJson}
        onResetAll={resetAllData}
      />
    </div>
  );
}

export default App;
