import React, { useState } from 'react';
import {
  X,
  Lock,
  CheckCircle2,
  RotateCcw,
  Plus,
  Trash2,
  Download,
  Upload,
  ShieldCheck,
  Cloud,
  RefreshCw,
  Copy,
  Sparkles,
} from 'lucide-react';
import type {
  FactionId,
  GameState,
  MonsterId,
  RealReward,
  SeasonId,
  TemplatesConfig,
} from '../types';
import {
  MONSTER_META,
  QUALITY_BONUSES,
  SEASONS,
  SEASON_ORDER,
} from '../data/gameConfig';
import { SUPABASE_SETUP_SQL } from '../utils/cloudSync';

interface ParentModalProps {
  open: boolean;
  state: GameState;
  syncStatus: 'idle' | 'syncing' | 'ok' | 'error';
  syncMessage: string;
  onClose: () => void;
  onApproveMonster: (monsterId: MonsterId) => void;
  onGrantQualityBonus: (bonusId: 'neat' | 'perfect' | 'focused') => void;
  onToggleRestDay: () => void;
  onGrantShield: () => void;
  onRevokeTodayMonster: (monsterId: MonsterId) => void;
  onUseVoucher: (voucherId: string) => void;
  onSaveRealRewards: (rewards: RealReward[]) => void;
  onSaveTemplates: (templates: TemplatesConfig, applyToday: boolean) => void;
  onUpdateSettings: (patch: Partial<GameState['settings']>) => void;
  onAdjustCoins: (delta: number, reason: string) => void;
  onSyncNow: (forcePull: boolean) => Promise<{ ok: boolean; msg: string }>;
  onExportJson: () => string;
  onImportJson: (raw: string) => boolean;
  onResetAll: () => void;
}

export const ParentModal: React.FC<ParentModalProps> = ({
  open,
  state,
  syncStatus,
  syncMessage,
  onClose,
  onApproveMonster,
  onGrantQualityBonus,
  onToggleRestDay,
  onGrantShield,
  onRevokeTodayMonster,
  onUseVoucher,
  onSaveRealRewards,
  onSaveTemplates,
  onUpdateSettings,
  onAdjustCoins,
  onSyncNow,
  onExportJson,
  onImportJson,
  onResetAll,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [tab, setTab] = useState<'approve' | 'templates' | 'rewards' | 'cloud' | 'settings'>('approve');

  const [tplMode, setTplMode] = useState<'weekday' | 'weekend'>('weekday');
  const [tplDraft, setTplDraft] = useState<TemplatesConfig>(state.templates);
  const [rewardsDraft, setRewardsDraft] = useState<RealReward[]>(state.shop.realRewards);
  const [newRewardTitle, setNewRewardTitle] = useState('');
  const [newRewardCost, setNewRewardCost] = useState('20');
  const [newRewardEmoji, setNewRewardEmoji] = useState('🎁');
  const [coinDelta, setCoinDelta] = useState('5');
  const [coinReason, setCoinReason] = useState('');
  const [newPin, setNewPin] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  // 云同步配置草稿
  const [cloudUrl, setCloudUrl] = useState(state.settings.cloudSync.supabaseUrl);
  const [cloudKey, setCloudKey] = useState(state.settings.cloudSync.supabaseAnonKey);
  const [familyCode, setFamilyCode] = useState(state.settings.cloudSync.familyCode);

  if (!open) return null;

  const showNotice = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3200);
  };

  const handleClose = () => {
    setUnlocked(false);
    setPinInput('');
    setPinError('');
    onClose();
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === state.settings.parentPin) {
      setUnlocked(true);
      setPinError('');
      setTplDraft(state.templates);
      setRewardsDraft(state.shop.realRewards);
      setCloudUrl(state.settings.cloudSync.supabaseUrl);
      setCloudKey(state.settings.cloudSync.supabaseAnonKey);
      setFamilyCode(state.settings.cloudSync.familyCode);
    } else {
      setPinError('密码不正确（默认初始密码为 1234）');
    }
  };

  const handleExportDownload = () => {
    const data = onExportJson();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `homework-monster-save-${state.todayState.date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('存档已导出为 JSON 文件！');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result || ''));
      showNotice(ok ? '存档恢复成功！' : '存档文件格式不正确，导入失败');
    };
    reader.readAsText(file);
  };

  const pendingApprovals: MonsterId[] = [];
  (['chinese', 'math', 'english'] as FactionId[]).forEach((fid) => {
    const f = state.todayState.factions[fid];
    if (f.tasks.length > 0 && f.tasks.every((t) => t.done) && !f.approved) {
      pendingApprovals.push(fid);
    }
  });
  const rb = state.todayState.readingBoss;
  if (
    state.settings.requireParentApproval &&
    !rb.approved &&
    (rb.minutesCompleted >= rb.targetMinutes || (rb.tasks.length > 0 && rb.tasks.every((t) => t.done)))
  ) {
    pendingApprovals.push('reading');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#2B2129]/60 backdrop-blur-xs">
      <div className="toy-card w-full max-w-3xl max-h-[90vh] bg-[#FFFDF9] flex flex-col overflow-hidden">
        {/* 顶栏 */}
        <div className="px-5 py-3.5 bg-[#2B2129] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-300" />
            <h3 className="font-display text-xl">家长管理后台</h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlockSubmit} className="p-8 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-200 border-2 border-[#2B2129] flex items-center justify-center mb-3">
              <Lock className="w-8 h-8 text-[#2B2129]" />
            </div>
            <h4 className="font-display text-2xl text-[#2B2129]">请输入 4 位家长密码</h4>
            <p className="text-xs font-bold text-[#635560] mt-1">
              保护作业模板、质量暴击奖励、心愿定价与云端同步（初始默认密码：1234）
            </p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="mt-4 w-44 text-center tracking-[0.5em] text-2xl font-extrabold py-2.5 rounded-2xl border-[3px] border-[#2B2129] bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              autoFocus
            />
            {pinError && <div className="mt-2 text-xs font-bold text-rose-600">{pinError}</div>}
            <button
              type="submit"
              className="toy-btn mt-5 px-8 py-2.5 bg-amber-300 text-sm font-extrabold text-[#2B2129]"
            >
              解锁进入后台
            </button>
          </form>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* 后台导航 */}
            <div className="px-5 py-3 bg-[#FFF6E8] border-b-2 border-[#2B2129] flex flex-wrap gap-2">
              {(
                [
                  { id: 'approve', label: `验收与暴击${pendingApprovals.length ? ` (${pendingApprovals.length})` : ''}` },
                  { id: 'templates', label: '作业模板' },
                  { id: 'rewards', label: '心愿与核销' },
                  { id: 'cloud', label: '☁️ 云端多端同步' },
                  { id: 'settings', label: '赛季与设置' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`toy-btn px-3.5 py-1.5 text-xs font-extrabold ${
                    tab === t.id ? 'bg-amber-300 text-[#2B2129]' : 'bg-white text-[#635560]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {feedback && (
              <div className="mx-5 mt-3 px-4 py-2 rounded-xl bg-emerald-100 border-2 border-emerald-600 text-emerald-950 text-xs font-extrabold">
                {feedback}
              </div>
            )}

            <div className="p-5 overflow-y-auto flex-1 space-y-5">
              {/* TAB 1: 验收、质量暴击与免战纠错 */}
              {tab === 'approve' && (
                <div className="space-y-4">
                  {/* 作业质量暴击加分 */}
                  <div className="toy-card-sm p-4 bg-gradient-to-r from-amber-50 to-pink-50 space-y-2.5">
                    <h4 className="font-extrabold text-sm text-[#2B2129] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      颁发「作业质量暴击奖」（鼓励写得工整、全对、专注！）
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {QUALITY_BONUSES.map((qb) => (
                        <button
                          key={qb.id}
                          type="button"
                          onClick={() => {
                            onGrantQualityBonus(qb.id);
                            showNotice(`已颁发「${qb.label}」，孩子将收到暴击礼花与宝石！`);
                          }}
                          className="toy-btn p-3 bg-white text-left"
                        >
                          <div className="text-sm font-extrabold text-[#2B2129]">
                            {qb.emoji} {qb.label}
                          </div>
                          <div className="text-[11px] font-bold text-amber-700 mt-0.5">{qb.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 请假免战牌与连胜保护 */}
                  <div className="toy-card-sm p-4 bg-sky-50 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="font-extrabold text-sm text-sky-950">
                        🌿 请假免战牌 & 连胜保护（当前连胜 {state.profile.streakDays} 天 · 保护卡 {state.profile.streakShields} 张）
                      </h4>
                      <p className="text-xs font-semibold text-sky-800 mt-0.5">
                        孩子生病、外出或学校无作业时，开启今日免战牌即可安全保住连胜不断档！
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onToggleRestDay();
                          showNotice(
                            state.todayState.isRestDay ? '已取消今日请假免战牌' : '🌿 已开启今日请假免战牌，连胜已保护！'
                          );
                        }}
                        className={`toy-btn px-3.5 py-2 text-xs font-extrabold ${
                          state.todayState.isRestDay ? 'bg-emerald-400 text-[#2B2129]' : 'bg-white text-[#2B2129]'
                        }`}
                      >
                        {state.todayState.isRestDay ? '✓ 今日免战中（点击取消）' : '开启今日请假免战'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onGrantShield();
                          showNotice('🛡️ 已赠送 1 张连胜保护卡给孩子！');
                        }}
                        className="toy-btn px-3.5 py-2 bg-amber-300 text-xs font-extrabold"
                      >
                        赠送 1 张保护卡
                      </button>
                    </div>
                  </div>

                  {pendingApprovals.length > 0 && (
                    <div className="toy-card-sm p-4 bg-amber-50 space-y-2.5">
                      <h4 className="font-extrabold text-sm text-amber-950">
                        ⏳ 待家长验收封印的怪兽（验收后立即灵魂出窍并结算宝石）
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {pendingApprovals.map((mid) => (
                          <button
                            key={mid}
                            type="button"
                            onClick={() => {
                              onApproveMonster(mid);
                              showNotice(`已验收通过「${MONSTER_META[mid].name}」！`);
                            }}
                            className="toy-btn px-3.5 py-2 bg-emerald-400 text-xs font-extrabold text-[#2B2129] flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            验收通过：{MONSTER_META[mid].factionLabel}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 撤销误点 */}
                  <div className="toy-card-sm p-4 bg-white space-y-2.5">
                    <h4 className="font-extrabold text-sm text-[#2B2129]">
                      🔄 重置今日某阵营进度（孩子误点时可用）
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {(['chinese', 'math', 'english', 'reading'] as MonsterId[]).map((mid) => (
                        <button
                          key={mid}
                          type="button"
                          onClick={() => {
                            onRevokeTodayMonster(mid);
                            showNotice(`已重置今日「${MONSTER_META[mid].factionLabel}」进度`);
                          }}
                          className="toy-btn px-3 py-1.5 bg-white text-xs font-bold text-[#2B2129] flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          重置 {MONSTER_META[mid].factionLabel}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 手动调整金币 */}
                  <div className="toy-card-sm p-4 bg-white space-y-2.5">
                    <h4 className="font-extrabold text-sm text-[#2B2129]">
                      🪙 手动奖惩金币（当前金币：{state.profile.coins}）
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="number"
                        value={coinDelta}
                        onChange={(e) => setCoinDelta(e.target.value)}
                        className="w-24 px-3 py-1.5 rounded-xl border-2 border-[#2B2129] text-sm font-bold"
                        placeholder="如 5 或 -5"
                      />
                      <input
                        type="text"
                        value={coinReason}
                        onChange={(e) => setCoinReason(e.target.value)}
                        className="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl border-2 border-[#2B2129] text-sm font-medium"
                        placeholder="原因（如：主动整理书包奖励）"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const num = parseInt(coinDelta, 10);
                          if (!isNaN(num) && num !== 0) {
                            onAdjustCoins(num, coinReason);
                            setCoinReason('');
                            showNotice(`金币已调整 ${num > 0 ? `+${num}` : num}`);
                          }
                        }}
                        className="toy-btn px-4 py-1.5 bg-amber-300 text-xs font-extrabold"
                      >
                        确认调整
                      </button>
                    </div>
                  </div>

                  {/* 最近操作日志 */}
                  <div className="toy-card-sm p-4 bg-white space-y-2">
                    <h4 className="font-extrabold text-sm text-[#2B2129]">📋 近期记录日志</h4>
                    {state.auditLogs.length === 0 ? (
                      <p className="text-xs text-[#635560]">暂无记录</p>
                    ) : (
                      <ul className="space-y-1.5 max-h-36 overflow-y-auto text-xs font-medium text-[#635560]">
                        {state.auditLogs.map((log) => (
                          <li key={log.id} className="flex justify-between gap-2 border-b border-dashed border-[#EFE7DA] pb-1">
                            <span className="text-[#2B2129]">{log.message}</span>
                            <span className="shrink-0 opacity-75">{log.timestamp}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: 作业模板 */}
              {tab === 'templates' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setTplMode('weekday')}
                        className={`toy-btn px-3 py-1.5 text-xs font-extrabold ${
                          tplMode === 'weekday' ? 'bg-blue-500 text-white' : 'bg-white'
                        }`}
                      >
                        周一至周五模板
                      </button>
                      <button
                        type="button"
                        onClick={() => setTplMode('weekend')}
                        className={`toy-btn px-3 py-1.5 text-xs font-extrabold ${
                          tplMode === 'weekend' ? 'bg-orange-500 text-white' : 'bg-white'
                        }`}
                      >
                        周末模板
                      </button>
                    </div>
                    <span className="text-xs font-bold text-[#635560]">每行填写一项作业任务</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {(['chinese', 'math', 'english', 'reading'] as MonsterId[]).map((mid) => (
                      <div key={mid} className="toy-card-sm p-3 bg-white">
                        <label className="block text-xs font-extrabold text-[#2B2129] mb-1.5">
                          {MONSTER_META[mid].factionLabel}
                        </label>
                        <textarea
                          rows={4}
                          value={tplDraft[tplMode][mid].join('\n')}
                          onChange={(e) => {
                            const lines = e.target.value.split('\n');
                            setTplDraft((prev) => ({
                              ...prev,
                              [tplMode]: { ...prev[tplMode], [mid]: lines },
                            }));
                          }}
                          className="w-full p-2 text-xs font-semibold rounded-xl border-2 border-[#2B2129] bg-[#FFFDF9] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const cleaned: TemplatesConfig = {
                          weekday: {
                            chinese: tplDraft.weekday.chinese.map((s) => s.trim()).filter(Boolean),
                            math: tplDraft.weekday.math.map((s) => s.trim()).filter(Boolean),
                            english: tplDraft.weekday.english.map((s) => s.trim()).filter(Boolean),
                            reading: tplDraft.weekday.reading.map((s) => s.trim()).filter(Boolean),
                          },
                          weekend: {
                            chinese: tplDraft.weekend.chinese.map((s) => s.trim()).filter(Boolean),
                            math: tplDraft.weekend.math.map((s) => s.trim()).filter(Boolean),
                            english: tplDraft.weekend.english.map((s) => s.trim()).filter(Boolean),
                            reading: tplDraft.weekend.reading.map((s) => s.trim()).filter(Boolean),
                          },
                        };
                        onSaveTemplates(cleaned, false);
                        showNotice('模板已保存（次日自动生效）！');
                      }}
                      className="toy-btn px-4 py-2 bg-white text-xs font-extrabold"
                    >
                      仅保存模板
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const cleaned: TemplatesConfig = {
                          weekday: {
                            chinese: tplDraft.weekday.chinese.map((s) => s.trim()).filter(Boolean),
                            math: tplDraft.weekday.math.map((s) => s.trim()).filter(Boolean),
                            english: tplDraft.weekday.english.map((s) => s.trim()).filter(Boolean),
                            reading: tplDraft.weekday.reading.map((s) => s.trim()).filter(Boolean),
                          },
                          weekend: {
                            chinese: tplDraft.weekend.chinese.map((s) => s.trim()).filter(Boolean),
                            math: tplDraft.weekend.math.map((s) => s.trim()).filter(Boolean),
                            english: tplDraft.weekend.english.map((s) => s.trim()).filter(Boolean),
                            reading: tplDraft.weekend.reading.map((s) => s.trim()).filter(Boolean),
                          },
                        };
                        onSaveTemplates(cleaned, true);
                        showNotice('模板已保存并刷新了今日副本！');
                      }}
                      className="toy-btn px-4 py-2 bg-amber-300 text-xs font-extrabold"
                    >
                      保存并立即刷新今日副本
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: 心愿与核销 */}
              {tab === 'rewards' && (
                <div className="space-y-5">
                  <div className="toy-card-sm p-4 bg-amber-50 space-y-2.5">
                    <h4 className="font-extrabold text-sm text-[#2B2129]">
                      🎫 孩子已兑换的现实心愿券（待核销：{state.shop.vouchers.filter((v) => !v.used).length}）
                    </h4>
                    {state.shop.vouchers.length === 0 ? (
                      <p className="text-xs text-[#635560]">孩子还没有兑换心愿券</p>
                    ) : (
                      <div className="space-y-2">
                        {state.shop.vouchers.map((v) => (
                          <div
                            key={v.id}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border-2 border-[#2B2129]"
                          >
                            <div className="text-xs font-bold">
                              <span>
                                {v.emoji} {v.rewardTitle}
                              </span>
                              <span className="ml-2 text-[#635560]">({v.redeemedAt})</span>
                            </div>
                            {v.used ? (
                              <span className="text-xs font-extrabold text-emerald-700">✓ 已核销</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  onUseVoucher(v.id);
                                  showNotice(`已核销心愿券「${v.rewardTitle}」！`);
                                }}
                                className="toy-btn px-3 py-1 bg-emerald-400 text-xs font-extrabold"
                              >
                                确认兑现核销
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="toy-card-sm p-4 bg-white space-y-3">
                    <h4 className="font-extrabold text-sm text-[#2B2129]">🎁 编辑现实心愿单商品</h4>
                    <div className="space-y-2">
                      {rewardsDraft.map((r, idx) => (
                        <div key={r.id} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={r.emoji}
                            onChange={(e) => {
                              const next = [...rewardsDraft];
                              next[idx] = { ...r, emoji: e.target.value };
                              setRewardsDraft(next);
                            }}
                            className="w-12 text-center py-1 rounded-xl border-2 border-[#2B2129] text-sm"
                          />
                          <input
                            type="text"
                            value={r.title}
                            onChange={(e) => {
                              const next = [...rewardsDraft];
                              next[idx] = { ...r, title: e.target.value };
                              setRewardsDraft(next);
                            }}
                            className="flex-1 px-2.5 py-1 rounded-xl border-2 border-[#2B2129] text-xs font-bold"
                          />
                          <input
                            type="number"
                            min={1}
                            value={r.cost}
                            onChange={(e) => {
                              const next = [...rewardsDraft];
                              next[idx] = { ...r, cost: Math.max(1, Number(e.target.value) || 1) };
                              setRewardsDraft(next);
                            }}
                            className="w-20 px-2 py-1 rounded-xl border-2 border-[#2B2129] text-xs font-bold"
                          />
                          <span className="text-xs font-bold text-[#635560]">币</span>
                          <button
                            type="button"
                            onClick={() => setRewardsDraft(rewardsDraft.filter((x) => x.id !== r.id))}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-dashed border-[#E5D5BC] flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={newRewardEmoji}
                        onChange={(e) => setNewRewardEmoji(e.target.value)}
                        className="w-12 text-center py-1 rounded-xl border-2 border-[#2B2129] text-sm"
                      />
                      <input
                        type="text"
                        value={newRewardTitle}
                        onChange={(e) => setNewRewardTitle(e.target.value)}
                        placeholder="新增心愿名称..."
                        className="flex-1 min-w-[140px] px-2.5 py-1 rounded-xl border-2 border-[#2B2129] text-xs font-bold"
                      />
                      <input
                        type="number"
                        min={1}
                        value={newRewardCost}
                        onChange={(e) => setNewRewardCost(e.target.value)}
                        className="w-20 px-2 py-1 rounded-xl border-2 border-[#2B2129] text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newRewardTitle.trim()) return;
                          setRewardsDraft([
                            ...rewardsDraft,
                            {
                              id: `rw_${Date.now()}`,
                              title: newRewardTitle.trim(),
                              cost: Math.max(1, Number(newRewardCost) || 10),
                              emoji: newRewardEmoji || '🎁',
                            },
                          ]);
                          setNewRewardTitle('');
                        }}
                        className="toy-btn px-3 py-1 bg-white text-xs font-extrabold flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> 添加
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onSaveRealRewards(rewardsDraft);
                        showNotice('现实心愿单配置已保存！');
                      }}
                      className="toy-btn px-4 py-2 bg-amber-300 text-xs font-extrabold"
                    >
                      保存心愿单配置
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 4: 免费 Supabase 云端多端同步 */}
              {tab === 'cloud' && (
                <div className="space-y-4">
                  <div className="toy-card-sm p-4 bg-sky-50 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-sm text-sky-950 flex items-center gap-1.5">
                        <Cloud className="w-4 h-4 text-sky-600" />
                        家长手机 + 孩子平板免费云端实时同步（基于 Supabase）
                      </h4>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold border border-[#2B2129] ${
                          state.settings.cloudSync.enabled ? 'bg-emerald-300' : 'bg-white'
                        }`}
                      >
                        {state.settings.cloudSync.enabled ? '已开启' : '未开启（仅本机）'}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-sky-900 leading-relaxed">
                      在免费的 <strong>supabase.com</strong> 新建一个项目，在 SQL Editor 运行下方 6 行建表语句，再把 Project URL、Anon Key 和自定义的“家庭同步码”填到家长手机与孩子平板上，即可实现双端自动同步！
                    </p>
                  </div>

                  <div className="toy-card-sm p-4 bg-white space-y-3">
                    <div>
                      <label className="block text-xs font-extrabold text-[#2B2129] mb-1">
                        Supabase Project URL
                      </label>
                      <input
                        type="url"
                        value={cloudUrl}
                        onChange={(e) => setCloudUrl(e.target.value)}
                        placeholder="https://xxxxxxxx.supabase.co"
                        className="w-full px-3 py-1.5 rounded-xl border-2 border-[#2B2129] text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-[#2B2129] mb-1">
                        Supabase Anon Public Key
                      </label>
                      <input
                        type="password"
                        value={cloudKey}
                        onChange={(e) => setCloudKey(e.target.value)}
                        placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                        className="w-full px-3 py-1.5 rounded-xl border-2 border-[#2B2129] text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-[#2B2129] mb-1">
                        家庭专属同步码（家长手机与孩子平板填写相同的暗号即可）
                      </label>
                      <input
                        type="text"
                        value={familyCode}
                        onChange={(e) => setFamilyCode(e.target.value)}
                        placeholder="例如：xiaoming2026"
                        className="w-full px-3 py-1.5 rounded-xl border-2 border-[#2B2129] text-xs font-semibold"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (!cloudUrl.trim() || !cloudKey.trim() || !familyCode.trim()) {
                            showNotice('请先把 URL、Anon Key 和家庭同步码填写完整');
                            return;
                          }
                          onUpdateSettings({
                            cloudSync: {
                              enabled: true,
                              supabaseUrl: cloudUrl.trim(),
                              supabaseAnonKey: cloudKey.trim(),
                              familyCode: familyCode.trim(),
                              lastSyncedAt: state.settings.cloudSync.lastSyncedAt,
                            },
                          });
                          showNotice('☁️ 云端同步配置已保存并开启！');
                        }}
                        className="toy-btn px-4 py-2 bg-amber-300 text-xs font-extrabold"
                      >
                        保存并开启云同步
                      </button>

                      {state.settings.cloudSync.enabled && (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await onSyncNow(false);
                              showNotice(res.msg);
                            }}
                            className="toy-btn px-3.5 py-2 bg-emerald-300 text-xs font-extrabold flex items-center gap-1"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                            立即双向同步
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateSettings({
                                cloudSync: { ...state.settings.cloudSync, enabled: false },
                              });
                              showNotice('已关闭云端同步，恢复为纯本机模式');
                            }}
                            className="toy-btn px-3 py-2 bg-white text-xs font-bold text-rose-700"
                          >
                            关闭云同步
                          </button>
                        </>
                      )}
                    </div>

                    {syncMessage && (
                      <div className="text-xs font-bold text-sky-700">状态：{syncMessage}</div>
                    )}
                  </div>

                  {/* 一键复制建表 SQL */}
                  <div className="toy-card-sm p-3.5 bg-[#FFFDF9] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#2B2129]">
                        Supabase 一键建表 SQL（仅首次配置执行一次）
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(SUPABASE_SETUP_SQL);
                          showNotice('建表 SQL 已复制到剪贴板！');
                        }}
                        className="toy-btn px-2.5 py-1 bg-white text-[11px] font-extrabold flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" /> 复制 SQL
                      </button>
                    </div>
                    <pre className="p-2.5 rounded-xl bg-[#2B2129] text-emerald-300 text-[11px] overflow-x-auto leading-relaxed">
                      {SUPABASE_SETUP_SQL}
                    </pre>
                  </div>
                </div>
              )}

              {/* TAB 5: 赛季、系统与本地存档 */}
              {tab === 'settings' && (
                <div className="space-y-4">
                  {/* 主题赛季切换 */}
                  <div className="toy-card-sm p-4 bg-white space-y-2.5">
                    <h4 className="text-sm font-extrabold text-[#2B2129]">
                      🎨 毛毛团怪兽主题赛季设置（当前：{SEASONS[state.todayState.seasonId].name}）
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSettings({ seasonMode: 'auto' });
                          showNotice('已设为按自然周自动轮换主题赛季！');
                        }}
                        className={`toy-btn px-3 py-1.5 text-xs font-extrabold ${
                          state.settings.seasonMode === 'auto'
                            ? 'bg-violet-500 text-white'
                            : 'bg-white text-[#2B2129]'
                        }`}
                      >
                        🔄 每周自动轮换
                      </button>
                      {SEASON_ORDER.map((sid: SeasonId) => (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => {
                            onUpdateSettings({ seasonMode: sid });
                            showNotice(`已切换为「${SEASONS[sid].name}」！`);
                          }}
                          className={`toy-btn px-3 py-1.5 text-xs font-extrabold ${
                            state.settings.seasonMode === sid
                              ? 'bg-amber-300 text-[#2B2129]'
                              : 'bg-white text-[#2B2129]'
                          }`}
                        >
                          {SEASONS[sid].badge}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="toy-card-sm p-4 bg-white space-y-3">
                    <label className="flex items-center justify-between gap-3 cursor-pointer">
                      <div>
                        <div className="text-sm font-extrabold text-[#2B2129]">
                          开启“家长验收后才结算宝石”模式
                        </div>
                        <div className="text-xs font-medium text-[#635560]">
                          开启后，孩子打完怪兽停留在 99% 求饶态，需家长验收后才灵魂出窍发宝石
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={state.settings.requireParentApproval}
                        onChange={(e) =>
                          onUpdateSettings({ requireParentApproval: e.target.checked })
                        }
                        className="w-5 h-5 accent-violet-600"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-3 cursor-pointer pt-2 border-t border-dashed border-[#EFE7DA]">
                      <div>
                        <div className="text-sm font-extrabold text-[#2B2129]">
                          锁定今日作业列表（禁止孩子自行增删）
                        </div>
                        <div className="text-xs font-medium text-[#635560]">
                          开启后仅家长可在模板中管理作业项
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={state.settings.lockChildTaskEdit}
                        onChange={(e) => onUpdateSettings({ lockChildTaskEdit: e.target.checked })}
                        className="w-5 h-5 accent-violet-600"
                      />
                    </label>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-dashed border-[#EFE7DA]">
                      <div className="text-sm font-extrabold text-[#2B2129]">每日阅读目标时长（分钟）</div>
                      <input
                        type="number"
                        min={5}
                        max={120}
                        value={state.settings.readingTargetMinutes}
                        onChange={(e) =>
                          onUpdateSettings({
                            readingTargetMinutes: Math.max(5, Number(e.target.value) || 20),
                          })
                        }
                        className="w-24 px-3 py-1 rounded-xl border-2 border-[#2B2129] text-sm font-bold text-center"
                      />
                    </div>
                  </div>

                  {/* 修改密码 */}
                  <div className="toy-card-sm p-4 bg-white flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-extrabold text-[#2B2129]">修改 4 位家长密码</div>
                    <div className="flex items-center gap-2">
                      <input
                        type="password"
                        maxLength={4}
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                        placeholder="新4位数字"
                        className="w-28 px-3 py-1.5 rounded-xl border-2 border-[#2B2129] text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newPin.length !== 4) {
                            showNotice('请输入 4 位数字密码');
                            return;
                          }
                          onUpdateSettings({ parentPin: newPin });
                          setNewPin('');
                          showNotice('家长密码已更新！');
                        }}
                        className="toy-btn px-3.5 py-1.5 bg-amber-300 text-xs font-extrabold"
                      >
                        更新密码
                      </button>
                    </div>
                  </div>

                  {/* 存档备份与恢复 */}
                  <div className="toy-card-sm p-4 bg-white space-y-3">
                    <h4 className="text-sm font-extrabold text-[#2B2129]">💾 本地存档备份与恢复</h4>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={handleExportDownload}
                        className="toy-btn px-4 py-2 bg-blue-100 text-xs font-extrabold flex items-center gap-1.5"
                      >
                        <Download className="w-4 h-4" />
                        导出 JSON 存档
                      </button>
                      <label className="toy-btn px-4 py-2 bg-emerald-100 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-4 h-4" />
                        导入 JSON 存档
                        <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('确定要清空所有游戏进度、金币和图鉴吗？建议先导出备份！')) {
                            onResetAll();
                            showNotice('所有数据已重置为初始状态');
                          }
                        }}
                        className="toy-btn px-4 py-2 bg-rose-100 text-rose-800 text-xs font-extrabold ml-auto"
                      >
                        重置全部数据
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
