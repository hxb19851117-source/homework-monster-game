import React from 'react';
import type { MonsterId, MonsterSpeciesId, MonsterStage, SeasonId } from '../types';
import { MONSTER_SPECIES, SEASONS } from '../data/gameConfig';

interface MonsterAvatarProps {
  monsterId: MonsterId;
  speciesId?: MonsterSpeciesId;
  stage: MonsterStage;
  seasonId?: SeasonId;
  isHit?: boolean;
  hasShield?: boolean;
  size?: number;
}

const DEFAULT_SPECIES_MAP: Record<MonsterId, MonsterSpeciesId> = {
  chinese: 'ink_fluff',
  math: 'math_fluff',
  english: 'abc_fluff',
  reading: 'book_dragon',
};

export const MonsterAvatar: React.FC<MonsterAvatarProps> = ({
  monsterId,
  speciesId,
  stage,
  seasonId = 'classic',
  isHit = false,
  hasShield = false,
  size = 152,
}) => {
  const resolvedSpecies = speciesId || DEFAULT_SPECIES_MAP[monsterId];
  const spMeta = MONSTER_SPECIES[resolvedSpecies] || MONSTER_SPECIES.ink_fluff;
  const seasonMeta = SEASONS[seasonId] || SEASONS.classic;

  // 经典季显示物种专属原色；其他赛季给 4 只元老怪套用赛季主题色，新增怪兽保留个性色并叠加赛季小饰品
  const useSeasonTint = seasonId !== 'classic' && spMeta.isOriginal;
  const bodyColor = useSeasonTint ? seasonMeta.bodyTint[monsterId] : spMeta.bodyColor;
  const bodyShadow = spMeta.bodyShadow;
  const cheekColor = spMeta.cheekColor;

  const isBoss = resolvedSpecies === 'book_dragon' || monsterId === 'reading';
  const isDefeated = stage === 'defeated';

  const stageAnimClass = isHit
    ? 'anim-hit'
    : stage === 'fierce'
    ? 'anim-fierce'
    : stage === 'alert'
    ? 'anim-alert'
    : stage === 'scared'
    ? 'anim-scared'
    : stage === 'begging'
    ? 'anim-begging'
    : '';

  const gradId = `fluff_${resolvedSpecies}_${monsterId}_${seasonId}`;

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      {/* 阅读大 BOSS 护盾光环 */}
      {isBoss && hasShield && !isDefeated && (
        <div
          className="absolute inset-1 rounded-full border-[3px] border-dashed border-violet-400/80 bg-violet-200/20 animate-pulse pointer-events-none"
          title="完成语数英三阵营全部小怪即可破除护盾"
        />
      )}

      <svg
        viewBox="0 0 180 180"
        width={size}
        height={size}
        className={`overflow-visible ${stageAnimClass}`}
      >
        <defs>
          <radialGradient id={gradId} cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
            <stop offset="45%" stopColor={bodyColor} stopOpacity="1" />
            <stop offset="100%" stopColor={bodyShadow} stopOpacity="0.88" />
          </radialGradient>
        </defs>

        {/* 地面投影 */}
        <ellipse
          cx="90"
          cy="154"
          rx={isDefeated ? 58 : isBoss ? 49 : 42}
          ry={isDefeated ? 10 : 8}
          fill="#2B2129"
          opacity="0.16"
        />

        {/* 深海季漂浮小泡泡 */}
        {seasonId === 'ocean' && !isDefeated && (
          <g opacity="0.9">
            <circle cx="24" cy="54" r="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
            <circle cx="155" cy="44" r="4.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
            <circle cx="160" cy="64" r="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.5" />
          </g>
        )}

        {/* 灵魂出窍：半透明小毛毛幽灵缓缓升空 */}
        {isDefeated && (
          <g className="anim-soul">
            <path
              d="M78 72 C78 55 102 55 102 72 L102 90 Q96 84 90 90 Q84 84 78 90 Z"
              fill="#FFFFFF"
              fillOpacity="0.92"
              stroke="#8B5CF6"
              strokeWidth="2.5"
            />
            <circle cx="85" cy="70" r="2.6" fill="#4C1D95" />
            <circle cx="95" cy="70" r="2.6" fill="#4C1D95" />
            <ellipse cx="90" cy="77" rx="3" ry="4" fill="#A78BFA" />
            <ellipse cx="90" cy="52" rx="10" ry="3" fill="none" stroke="#F59E0B" strokeWidth="2.2" />
          </g>
        )}

        {/* 怪兽主体（倒地时压扁成软绵绵毛毛团） */}
        <g
          transform={
            isDefeated
              ? 'translate(0, 42) scale(1.15, 0.54)'
              : 'translate(0, 0) scale(1, 1)'
          }
          style={{
            transformOrigin: '90px 145px',
            transition: 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          {/* ====== 后景配饰层 ====== */}

          {/* 刺猬球毛怪：一圈尖刺背冠 */}
          {resolvedSpecies === 'hedgehog_fluff' && (
            <g fill="#78350F" stroke="#2B2129" strokeWidth="2.6" strokeLinejoin="round">
              <polygon points="36,88 14,76 32,102" />
              <polygon points="38,68 18,48 48,58" />
              <polygon points="62,48 56,22 78,44" />
              <polygon points="90,42 90,14 102,42" />
              <polygon points="118,48 128,22 106,46" />
              <polygon points="142,68 162,48 134,58" />
              <polygon points="144,88 166,76 148,102" />
            </g>
          )}

          {/* 机械齿轮毛怪：发条钥匙 */}
          {resolvedSpecies === 'gear_fluff' && (
            <g stroke="#2B2129" strokeWidth="2.8" fill="#F59E0B">
              <rect x="136" y="92" width="16" height="8" rx="3" />
              <circle cx="156" cy="88" r="8" />
              <circle cx="156" cy="104" r="8" />
              <circle cx="156" cy="88" r="3" fill="#FFF9EE" />
              <circle cx="156" cy="104" r="3" fill="#FFF9EE" />
            </g>
          )}

          {/* 猫咪尾毛怪：卷卷橘尾巴 */}
          {resolvedSpecies === 'cat_tail_fluff' && (
            <path
              d="M132 126 C158 130 166 102 152 88 C144 80 138 92 146 98"
              fill="none"
              stroke="#2B2129"
              strokeWidth="12"
              strokeLinecap="round"
            />
          )}
          {resolvedSpecies === 'cat_tail_fluff' && (
            <path
              d="M132 126 C158 130 166 102 152 88 C144 80 138 92 146 98"
              fill="none"
              stroke={bodyColor}
              strokeWidth="7"
              strokeLinecap="round"
            />
          )}

          {/* 恐龙季背刺/侧刺 */}
          {seasonId === 'dino' && (
            <g>
              <polygon points="36,78 18,68 32,96" fill="#FDE047" stroke="#2B2129" strokeWidth="2.8" strokeLinejoin="round" />
              <polygon points="144,78 162,68 148,96" fill="#FDE047" stroke="#2B2129" strokeWidth="2.8" strokeLinejoin="round" />
              <polygon points="44,58 34,42 54,50" fill="#FDE047" stroke="#2B2129" strokeWidth="2.6" strokeLinejoin="round" />
              <polygon points="136,58 146,42 126,50" fill="#FDE047" stroke="#2B2129" strokeWidth="2.6" strokeLinejoin="round" />
            </g>
          )}

          {/* 深海季鱼鳍 */}
          {seasonId === 'ocean' && (
            <g>
              <path d="M35 96 C12 88 14 118 38 114 Z" fill="#7DD3FC" stroke="#2B2129" strokeWidth="3" strokeLinejoin="round" />
              <path d="M145 96 C168 88 166 118 142 114 Z" fill="#7DD3FC" stroke="#2B2129" strokeWidth="3" strokeLinejoin="round" />
            </g>
          )}

          {/* 书海巨毛龙（升级版）：分节立体飞龙翅 */}
          {isBoss && seasonId !== 'ocean' && (
            <g>
              <path
                d="M40 94 C10 66 8 110 24 118 C28 110 34 112 38 118 Z"
                fill="#C4B5FD"
                stroke="#2B2129"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path d="M36 96 L18 82" stroke="#6D28D9" strokeWidth="2" opacity="0.6" />
              <path
                d="M140 94 C170 66 172 110 156 118 C152 110 146 112 142 118 Z"
                fill="#C4B5FD"
                stroke="#2B2129"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path d="M144 96 L162 82" stroke="#6D28D9" strokeWidth="2" opacity="0.6" />
            </g>
          )}

          {/* 水晶龙毛怪：两侧晶莹水晶翼 */}
          {resolvedSpecies === 'crystal_fluff' && (
            <g fill="#67E8F9" stroke="#2B2129" strokeWidth="2.6" strokeLinejoin="round">
              <polygon points="38,94 12,80 28,112 42,108" />
              <polygon points="142,94 168,80 152,112 138,108" />
            </g>
          )}

          {/* 长耳兔毛怪：超长毛绒兔耳朵 */}
          {resolvedSpecies === 'bunny_fluff' && (
            <g>
              <ellipse cx="64" cy="30" rx="12" ry="26" transform="rotate(-14 64 30)" fill={bodyColor} stroke="#2B2129" strokeWidth="3.2" />
              <ellipse cx="64" cy="31" rx="6" ry="17" transform="rotate(-14 64 31)" fill="#FBCFE8" />
              <ellipse cx="116" cy="30" rx="12" ry="26" transform="rotate(14 116 30)" fill={bodyColor} stroke="#2B2129" strokeWidth="3.2" />
              <ellipse cx="116" cy="31" rx="6" ry="17" transform="rotate(14 116 31)" fill="#FBCFE8" />
            </g>
          )}

          {/* 呆萌小脚丫（幽灵除外） */}
          {resolvedSpecies !== 'ghost_fluff' && (
            <g>
              <ellipse cx="68" cy="146" rx="12" ry="7.5" fill={bodyShadow} stroke="#2B2129" strokeWidth="3" />
              <ellipse cx="112" cy="146" rx="12" ry="7.5" fill={bodyShadow} stroke="#2B2129" strokeWidth="3" />
            </g>
          )}

          {/* ====== 蓬松毛毛团主体 ====== */}
          {resolvedSpecies === 'ghost_fluff' ? (
            /* 小幽灵毛怪：波浪飘逸裙摆身体 */
            <path
              d="M90 38 C122 38 142 62 142 96 L142 138 Q130 126 118 139 Q104 127 90 140 Q76 127 62 139 Q50 126 38 138 L38 96 C38 62 58 38 90 38 Z"
              fill={bodyColor}
              fillOpacity="0.92"
              stroke="#2B2129"
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M90 40
                 C102 33, 114 42, 122 50
                 C134 48, 144 60, 142 73
                 C154 82, 153 98, 144 109
                 C150 122, 139 136, 126 138
                 C118 149, 102 151, 90 146
                 C78 151, 62 149, 54 138
                 C41 136, 30 122, 36 109
                 C27 98, 26 82, 38 73
                 C36 60, 46 48, 58 50
                 C66 42, 78 33, 90 40 Z"
              fill={bodyColor}
              stroke="#2B2129"
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
          )}

          {/* 体积高光渐变叠加层，增强毛绒立体感 */}
          {resolvedSpecies !== 'ghost_fluff' && (
            <path
              d="M90 40
                 C102 33, 114 42, 122 50
                 C134 48, 144 60, 142 73
                 C154 82, 153 98, 144 109
                 C150 122, 139 136, 126 138
                 C118 149, 102 151, 90 146
                 C78 151, 62 149, 54 138
                 C41 136, 30 122, 36 109
                 C27 98, 26 82, 38 73
                 C36 60, 46 48, 58 50
                 C66 42, 78 33, 90 40 Z"
              fill={`url(#${gradId})`}
              opacity="0.72"
            />
          )}

          {/* 蓬松绒毛纹理小弧线 + 肚子柔光 */}
          <ellipse cx="90" cy="119" rx="30" ry="18" fill="#FFFFFF" opacity="0.25" />
          <path d="M46 84 Q50 78 55 84" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
          <path d="M126 82 Q130 76 135 82" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
          <path d="M74 132 Q80 128 86 132" fill="none" stroke="#2B2129" strokeWidth="1.8" strokeLinecap="round" opacity="0.16" />

          {/* ====== 16 种物种专属头饰与特色配件 ====== */}

          {/* 1. 升级版 墨汁毛毛怪：带金箍毛笔呆毛 + 墨点 */}
          {resolvedSpecies === 'ink_fluff' && seasonId !== 'dessert' && (
            <g>
              <rect x="84" y="34" width="12" height="9" rx="2" fill="#FBBF24" stroke="#2B2129" strokeWidth="2.2" />
              <path
                d="M84 35 C78 16 96 10 102 22 C106 30 98 35 96 35 Z"
                fill="#2B2129"
                stroke="#2B2129"
                strokeWidth="2.4"
              />
              <circle cx="51" cy="79" r="4.5" fill="#2B2129" opacity="0.28" />
              <circle cx="129" cy="118" r="5" fill="#2B2129" opacity="0.22" />
              <circle cx="122" cy="65" r="2.8" fill="#2B2129" opacity="0.22" />
            </g>
          )}

          {/* 2. 升级版 算术毛毛怪：带刻度三角尺帽 */}
          {resolvedSpecies === 'math_fluff' && seasonId !== 'dessert' && (
            <g>
              <polygon
                points="68,46 92,12 116,46"
                fill="#FACC15"
                stroke="#2B2129"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <polygon points="82,40 92,24 102,40" fill="#FFF9EE" stroke="#2B2129" strokeWidth="2.2" />
              <line x1="76" y1="46" x2="76" y2="41" stroke="#2B2129" strokeWidth="1.8" />
              <line x1="86" y1="46" x2="86" y2="41" stroke="#2B2129" strokeWidth="1.8" />
              <line x1="96" y1="46" x2="96" y2="41" stroke="#2B2129" strokeWidth="1.8" />
              <line x1="106" y1="46" x2="106" y2="41" stroke="#2B2129" strokeWidth="1.8" />
            </g>
          )}

          {/* 3. 升级版 字母毛毛怪：立体发光 ABC 双触角 */}
          {resolvedSpecies === 'abc_fluff' && seasonId !== 'dessert' && (
            <g>
              <path d="M72 47 Q60 22 50 26" fill="none" stroke="#2B2129" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="48" cy="25" r="10.5" fill="#FDE047" stroke="#2B2129" strokeWidth="2.6" />
              <text x="48" y="29" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2B2129">A</text>

              <path d="M108 47 Q120 22 130 26" fill="none" stroke="#2B2129" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="132" cy="25" r="10.5" fill="#FDE047" stroke="#2B2129" strokeWidth="2.6" />
              <text x="132" y="29" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2B2129">B</text>
            </g>
          )}

          {/* 4. 升级版 书海巨毛龙：宝石皇冠 + 额头星芒 */}
          {resolvedSpecies === 'book_dragon' && seasonId !== 'dessert' && (
            <g>
              <polygon
                points="60,46 67,18 82,33 90,12 98,33 113,18 120,46"
                fill="#FBBF24"
                stroke="#2B2129"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <polygon points="90,24 96,32 90,40 84,32" fill="#EC4899" stroke="#2B2129" strokeWidth="1.8" />
              <circle cx="67" cy="18" r="3" fill="#FFFFFF" stroke="#2B2129" strokeWidth="1.5" />
              <circle cx="113" cy="18" r="3" fill="#FFFFFF" stroke="#2B2129" strokeWidth="1.5" />
            </g>
          )}

          {/* 5. 独角毛毛怪：彩虹螺旋独角 */}
          {resolvedSpecies === 'unicorn_fluff' && (
            <g>
              <polygon points="82,42 90,8 98,42" fill="#FDE047" stroke="#2B2129" strokeWidth="2.8" strokeLinejoin="round" />
              <line x1="85" y1="30" x2="95" y2="27" stroke="#EC4899" strokeWidth="2.8" />
              <line x1="87" y1="21" x2="93" y2="19" stroke="#38BDF8" strokeWidth="2.5" />
              <circle cx="72" cy="44" r="9" fill="#C084FC" stroke="#2B2129" strokeWidth="2.5" />
              <circle cx="108" cy="44" r="9" fill="#67E8F9" stroke="#2B2129" strokeWidth="2.5" />
            </g>
          )}

          {/* 6. 闪电云毛怪：金色霹雳闪电 */}
          {resolvedSpecies === 'thunder_cloud' && (
            <g>
              <polygon
                points="94,8 78,30 90,30 84,48 106,24 94,24"
                fill="#FDE047"
                stroke="#2B2129"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* 7. 蘑菇帽毛怪：大红底白点蘑菇伞 */}
          {resolvedSpecies === 'mushroom_fluff' && (
            <g>
              <path
                d="M42 64 C46 22 134 22 138 64 Q90 74 42 64 Z"
                fill="#EF4444"
                stroke="#2B2129"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <circle cx="68" cy="44" r="7" fill="#FFFFFF" />
              <circle cx="96" cy="36" r="9" fill="#FFFFFF" />
              <circle cx="118" cy="50" r="6" fill="#FFFFFF" />
            </g>
          )}

          {/* 8. 机械齿轮毛怪：头顶小齿轮 */}
          {resolvedSpecies === 'gear_fluff' && (
            <g>
              <circle cx="90" cy="32" r="14" fill="#F59E0B" stroke="#2B2129" strokeWidth="2.8" />
              <circle cx="90" cy="32" r="5" fill="#FFF9EE" stroke="#2B2129" strokeWidth="2" />
              <rect x="86" y="13" width="8" height="7" rx="1.5" fill="#F59E0B" stroke="#2B2129" strokeWidth="2" />
              <rect x="86" y="44" width="8" height="7" rx="1.5" fill="#F59E0B" stroke="#2B2129" strokeWidth="2" />
            </g>
          )}

          {/* 9. 糖果卷毛怪：头顶彩虹棒棒糖 */}
          {resolvedSpecies === 'candy_fluff' && (
            <g>
              <line x1="90" y1="42" x2="90" y2="28" stroke="#FFFFFF" strokeWidth="5" />
              <circle cx="90" cy="22" r="13" fill="#F472B6" stroke="#2B2129" strokeWidth="2.8" />
              <path d="M90 22 m-6 0 a6 6 0 1 0 12 0 a3 3 0 1 0 -6 0" fill="none" stroke="#FDE047" strokeWidth="2.6" strokeLinecap="round" />
            </g>
          )}

          {/* 10. 火山怒毛怪：跳动双层小火苗 */}
          {resolvedSpecies === 'volcano_fluff' && (
            <g>
              <path
                d="M90 10 C102 22 108 32 102 44 C96 46 84 46 78 44 C72 32 78 22 90 10 Z"
                fill="#F97316"
                stroke="#2B2129"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path
                d="M90 22 C96 30 98 36 94 43 L86 43 C82 36 84 30 90 22 Z"
                fill="#FDE047"
              />
            </g>
          )}

          {/* 11. 大嘴花毛怪：嫩绿双叶片 */}
          {resolvedSpecies === 'chomp_fluff' && (
            <g>
              <path d="M90 42 C72 36 66 20 82 18 C90 18 90 34 90 42 Z" fill="#4ADE80" stroke="#2B2129" strokeWidth="2.6" />
              <path d="M90 42 C108 36 114 20 98 18 C90 18 90 34 90 42 Z" fill="#22C55E" stroke="#2B2129" strokeWidth="2.6" />
              <circle cx="54" cy="116" r="5" fill="#FFFFFF" opacity="0.55" />
              <circle cx="126" cy="114" r="6" fill="#FFFFFF" opacity="0.55" />
            </g>
          )}

          {/* 12. 猫咪尾毛怪：毛绒三角猫耳 + 胡须 */}
          {resolvedSpecies === 'cat_tail_fluff' && (
            <g>
              <polygon points="52,58 46,24 76,46" fill={bodyColor} stroke="#2B2129" strokeWidth="3.2" strokeLinejoin="round" />
              <polygon points="54,50 51,34 68,45" fill="#FBCFE8" />
              <polygon points="128,58 134,24 104,46" fill={bodyColor} stroke="#2B2129" strokeWidth="3.2" strokeLinejoin="round" />
              <polygon points="126,50 129,34 112,45" fill="#FBCFE8" />
              <path d="M36 96 L52 99 M34 105 L51 105" stroke="#2B2129" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M144 96 L128 99 M146 105 L129 105" stroke="#2B2129" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          )}

          {/* 13. 水晶龙毛怪：闪耀冰晶角 + 胸前菱晶 */}
          {resolvedSpecies === 'crystal_fluff' && (
            <g fill="#E0F2FE" stroke="#2B2129" strokeWidth="2.4" strokeLinejoin="round">
              <polygon points="74,44 64,14 84,38" />
              <polygon points="106,44 116,14 96,38" />
              <polygon points="90,118 98,128 90,138 82,128" fill="#38BDF8" />
            </g>
          )}

          {/* 甜品季奶油糖霜帽子（覆盖部分常规头饰） */}
          {seasonId === 'dessert' && (
            <g>
              <path
                d="M52 62 Q62 42 90 42 Q118 42 128 62 Q122 72 114 63 Q104 75 94 64 Q84 74 74 63 Q62 74 52 62 Z"
                fill="#FFFDF9"
                stroke="#2B2129"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <circle cx="90" cy="36" r="8.5" fill="#EF4444" stroke="#2B2129" strokeWidth="2.5" />
              <circle cx="87" cy="33" r="2.2" fill="#FFFFFF" />
              <path d="M90 27 Q96 18 103 21" fill="none" stroke="#16A34A" strokeWidth="2.6" strokeLinecap="round" />
            </g>
          )}

          {/* 腮红 */}
          <ellipse cx="56" cy="100" rx="8.5" ry="5" fill={cheekColor} opacity="0.9" />
          <ellipse cx="124" cy="100" rx="8.5" ry="5" fill={cheekColor} opacity="0.9" />

          {/* ====== 5 阶段动态表情层 ====== */}
          {stage === 'fierce' && (
            <g>
              <circle cx="70" cy="86" r="10.5" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="110" cy="86" r="10.5" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="72" cy="87" r="4.5" fill="#2B2129" />
              <circle cx="108" cy="87" r="4.5" fill="#2B2129" />
              <circle cx="74" cy="85" r="1.5" fill="#FFFFFF" />
              <circle cx="110" cy="85" r="1.5" fill="#FFFFFF" />
              <path d="M56 72 L82 80" stroke="#2B2129" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M124 72 L98 80" stroke="#2B2129" strokeWidth="4.5" strokeLinecap="round" />
              <path
                d="M68 106 Q90 128 112 106 Q90 100 68 106 Z"
                fill="#4A1525"
                stroke="#2B2129"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <polygon points="75,106 81,106 78,114" fill="#FFFFFF" />
              <polygon points="99,106 105,106 102,114" fill="#FFFFFF" />
            </g>
          )}

          {stage === 'alert' && (
            <g>
              <circle cx="70" cy="86" r="10.5" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="110" cy="86" r="10.5" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="71" cy="86" r="4.2" fill="#2B2129" />
              <circle cx="109" cy="86" r="4.2" fill="#2B2129" />
              <path d="M58 72 Q70 67 80 73" fill="none" stroke="#2B2129" strokeWidth="3.8" strokeLinecap="round" />
              <path d="M100 76 L122 70" stroke="#2B2129" strokeWidth="3.8" strokeLinecap="round" />
              <ellipse cx="90" cy="110" rx="8" ry="9" fill="#4A1525" stroke="#2B2129" strokeWidth="3" />
              <text x="142" y="54" fontSize="24" fontWeight="700" fill="#FF6B4A" stroke="#2B2129" strokeWidth="1">?</text>
            </g>
          )}

          {stage === 'scared' && (
            <g>
              <circle cx="70" cy="87" r="11" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="110" cy="87" r="11" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="70" cy="88" r="3" fill="#2B2129" />
              <circle cx="110" cy="88" r="3" fill="#2B2129" />
              <path d="M57 77 Q70 72 80 68" fill="none" stroke="#2B2129" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M123 77 Q110 72 100 68" fill="none" stroke="#2B2129" strokeWidth="3.5" strokeLinecap="round" />
              <path
                d="M73 111 Q79 105 85 111 Q90 116 95 111 Q101 105 107 111"
                fill="none"
                stroke="#2B2129"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                className="anim-sweat"
                d="M132 56 C132 56 138 66 138 70 A6 6 0 1 1 126 70 C126 66 132 56 132 56 Z"
                fill="#38BDF8"
                stroke="#2B2129"
                strokeWidth="2"
              />
            </g>
          )}

          {stage === 'begging' && (
            <g>
              <circle cx="70" cy="88" r="12" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="110" cy="88" r="12" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="70" cy="88" r="6" fill="#2B2129" />
              <circle cx="110" cy="88" r="6" fill="#2B2129" />
              <circle cx="67" cy="85" r="2.8" fill="#FFFFFF" />
              <circle cx="107" cy="85" r="2.8" fill="#FFFFFF" />
              <circle cx="73" cy="91" r="1.6" fill="#FFFFFF" />
              <circle cx="113" cy="91" r="1.6" fill="#FFFFFF" />
              <path d="M58 98 Q62 110 66 100" fill="#7DD3FC" stroke="#2B2129" strokeWidth="1.6" />
              <path d="M122 98 Q118 110 114 100" fill="#7DD3FC" stroke="#2B2129" strokeWidth="1.6" />
              <path d="M78 114 Q90 104 102 114" fill="none" stroke="#2B2129" strokeWidth="3.5" strokeLinecap="round" />
              <g className="anim-flag">
                <line x1="140" y1="106" x2="152" y2="56" stroke="#2B2129" strokeWidth="3.2" strokeLinecap="round" />
                <path
                  d="M152 56 L174 62 L168 78 L148 72 Z"
                  fill="#FFFFFF"
                  stroke="#2B2129"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          )}

          {stage === 'defeated' && (
            <g>
              <path d="M62 82 L78 96 M78 82 L62 96" stroke="#2B2129" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M102 82 L118 96 M118 82 L102 96" stroke="#2B2129" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M78 110 Q90 116 102 110" fill="none" stroke="#2B2129" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M88 113 Q93 128 98 113" fill="#FB7185" stroke="#2B2129" strokeWidth="2.5" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
