import React, { useState } from 'react';
import { BarChart3, Download } from 'lucide-react';
import type { DailyHistoryRecord, HeroProfile, TodayState } from '../types';
import { GEM_CONFIG, getHeroTitle } from '../data/gameConfig';

interface GrowthReportCardProps {
  profile: HeroProfile;
  todayState: TodayState;
  dailyHistory: DailyHistoryRecord[];
}

export const GrowthReportCard: React.FC<GrowthReportCardProps> = ({
  profile,
  todayState,
  dailyHistory,
}) => {
  const [range, setRange] = useState<'week' | 'month'>('week');

  // 把今天的数据也实时并入统计
  const todaySmallDefeated = (['chinese', 'math', 'english'] as const).filter(
    (fid) => todayState.factions[fid].tasks.length > 0 && todayState.factions[fid].defeated
  ).length;
  const todayGems = [
    ...todayState.factions.chinese.droppedGems,
    ...todayState.factions.math.droppedGems,
    ...todayState.factions.english.droppedGems,
    ...todayState.readingBoss.droppedGems,
  ];
  const todayRecord: DailyHistoryRecord = {
    date: todayState.date,
    seasonId: todayState.seasonId,
    defeatedMonsters: todaySmallDefeated + (todayState.readingBoss.defeated ? 1 : 0),
    bossCleared: todayState.readingBoss.defeated,
    readingMinutes: todayState.readingBoss.minutesCompleted,
    coinsEarned: todayGems.reduce((s, g) => s + GEM_CONFIG[g].coins, 0),
    isRestDay: todayState.isRestDay,
    shieldUsed: false,
  };

  const daysLimit = range === 'week' ? 7 : 30;
  const combined = [
    todayRecord,
    ...dailyHistory.filter((h) => h.date !== todayRecord.date),
  ].slice(0, daysLimit);

  const totalMonsters = combined.reduce((s, r) => s + r.defeatedMonsters, 0);
  const totalReadingMin = combined.reduce((s, r) => s + r.readingMinutes, 0);
  const totalBossKills = combined.reduce((s, r) => s + (r.bossCleared ? 1 : 0), 0);
  const totalCoins = combined.reduce((s, r) => s + r.coinsEarned, 0);

  /** 使用原生 Canvas 一键生成可分享朋友圈的精美战报 PNG 图片 */
  const handleDownloadPoster = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 960;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 暖色纸张底
    ctx.fillStyle = '#FFF9EE';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 外框
    ctx.strokeStyle = '#2B2129';
    ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    // 顶部标题条
    ctx.fillStyle = '#FF7A59';
    ctx.fillRect(29, 29, canvas.width - 58, 150);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 46px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 作业打怪大作战 · 成长战报', canvas.width / 2, 102);
    ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
    ctx.fillText(
      range === 'week' ? '最近 7 天冒险勋章汇总' : '最近 30 天自律成长汇总',
      canvas.width / 2,
      148
    );

    // 勇士名片
    const titleObj = getHeroTitle(profile.level);
    ctx.fillStyle = '#2B2129';
    ctx.font = 'bold 38px "Microsoft YaHei", sans-serif';
    ctx.fillText(`${profile.heroName}`, canvas.width / 2, 245);
    ctx.fillStyle = '#6D28D9';
    ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
    ctx.fillText(
      `Lv.${profile.level} ${titleObj.title}  ·  当前连胜 ${profile.streakDays} 天`,
      canvas.width / 2,
      292
    );

    // 4 宫格战绩
    const stats = [
      { label: '累计击败怪兽', val: `${totalMonsters} 只`, bg: '#FFF0EB' },
      { label: '斩杀阅读大BOSS', val: `${totalBossKills} 次`, bg: '#F3EEFF' },
      { label: '累计专注阅读', val: `${totalReadingMin} 分钟`, bg: '#ECF4FF' },
      { label: '宝石产出金币', val: `${totalCoins} 枚`, bg: '#FEF3C7' },
    ];

    stats.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 66 + col * 324;
      const y = 345 + row * 190;
      ctx.fillStyle = st.bg;
      ctx.fillRect(x, y, 300, 160);
      ctx.strokeStyle = '#2B2129';
      ctx.lineWidth = 5;
      ctx.strokeRect(x, y, 300, 160);

      ctx.fillStyle = '#635560';
      ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
      ctx.fillText(st.label, x + 150, y + 58);

      ctx.fillStyle = '#2B2129';
      ctx.font = 'bold 46px "Microsoft YaHei", sans-serif';
      ctx.fillText(st.val, x + 150, y + 122);
    });

    // 底部鼓励语
    ctx.fillStyle = '#2B2129';
    ctx.font = 'bold 28px "Microsoft YaHei", sans-serif';
    ctx.fillText('“每天打败作业小怪兽，养成自律好习惯！”', canvas.width / 2, 810);

    ctx.fillStyle = '#635560';
    ctx.font = '20px "Microsoft YaHei", sans-serif';
    ctx.fillText(`生成日期：${todayState.date}`, canvas.width / 2, 875);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `作业打怪成长战报-${profile.heroName}-${todayState.date}.png`;
    a.click();
  };

  return (
    <div className="toy-card p-5 bg-white space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-violet-600" />
          <h3 className="font-display text-2xl text-[#2B2129]">
            {range === 'week' ? '本周成长战报' : '本月成长战报'}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRange('week')}
            className={`toy-btn px-3 py-1.5 text-xs font-extrabold ${
              range === 'week' ? 'bg-violet-500 text-white' : 'bg-white text-[#2B2129]'
            }`}
          >
            近 7 天
          </button>
          <button
            type="button"
            onClick={() => setRange('month')}
            className={`toy-btn px-3 py-1.5 text-xs font-extrabold ${
              range === 'month' ? 'bg-violet-500 text-white' : 'bg-white text-[#2B2129]'
            }`}
          >
            近 30 天
          </button>
          <button
            type="button"
            onClick={handleDownloadPoster}
            className="toy-btn px-3.5 py-1.5 bg-amber-300 text-xs font-extrabold text-[#2B2129] flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            保存分享战报图
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-[#FFF0EB] border-2 border-[#2B2129] text-center">
          <div className="text-xs font-bold text-[#635560]">击败毛毛怪</div>
          <div className="font-display text-2xl text-[#2B2129] mt-1">{totalMonsters} 只</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-[#F3EEFF] border-2 border-[#2B2129] text-center">
          <div className="text-xs font-bold text-[#635560]">斩杀阅读大BOSS</div>
          <div className="font-display text-2xl text-violet-700 mt-1">{totalBossKills} 次</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-[#ECF4FF] border-2 border-[#2B2129] text-center">
          <div className="text-xs font-bold text-[#635560]">专注阅读时长</div>
          <div className="font-display text-2xl text-blue-700 mt-1">{totalReadingMin} 分</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-[#FEF3C7] border-2 border-[#2B2129] text-center">
          <div className="text-xs font-bold text-[#635560]">宝石产出金币</div>
          <div className="font-display text-2xl text-amber-700 mt-1">{totalCoins} 币</div>
        </div>
      </div>

      {/* 最近 7 天每日打卡小条 */}
      <div className="flex flex-wrap gap-2 pt-1">
        {combined.slice(0, 7).map((rec) => (
          <div
            key={rec.date}
            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold flex items-center gap-1.5 ${
              rec.bossCleared
                ? 'bg-emerald-100 border-emerald-600 text-emerald-950'
                : rec.isRestDay
                ? 'bg-sky-100 border-sky-500 text-sky-950'
                : 'bg-[#FFFDF9] border-[#D8CBB8] text-[#635560]'
            }`}
          >
            <span>{rec.date.slice(5)}</span>
            <span>
              {rec.bossCleared
                ? '👑 满勤'
                : rec.isRestDay
                ? '🌿 免战'
                : rec.shieldUsed
                ? '🛡️ 护盾'
                : `打败 ${rec.defeatedMonsters} 只`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
