import React from 'react';
import type { MonsterId, MonsterStage } from '../types';
import { MONSTER_META } from '../data/gameConfig';

interface MonsterAvatarProps {
  monsterId: MonsterId;
  stage: MonsterStage;
  isHit?: boolean;
  hasShield?: boolean;
  size?: number;
}

export const MonsterAvatar: React.FC<MonsterAvatarProps> = ({
  monsterId,
  stage,
  isHit = false,
  hasShield = false,
  size = 152,
}) => {
  const meta = MONSTER_META[monsterId];
  const isBoss = monsterId === 'reading';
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

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      {/* 阅读大 BOSS 护盾光环 */}
      {isBoss && hasShield && !isDefeated && (
        <div
          className="absolute inset-1 rounded-full border-[3px] border-dashed border-violet-400/80 bg-violet-200/20 animate-pulse pointer-events-none"
          title="完成语数英三阵营即可破除护盾"
        />
      )}

      <svg
        viewBox="0 0 180 180"
        width={size}
        height={size}
        className={`overflow-visible ${stageAnimClass}`}
      >
        {/* 地面投影 */}
        <ellipse
          cx="90"
          cy="154"
          rx={isDefeated ? 56 : isBoss ? 48 : 42}
          ry={isDefeated ? 10 : 8}
          fill="#2B2129"
          opacity="0.14"
        />

        {/* 灵魂出窍：半透明小毛毛幽灵缓缓升空 */}
        {isDefeated && (
          <g className="anim-soul">
            <path
              d="M78 72 C78 55 102 55 102 72 L102 90 Q96 84 90 90 Q84 84 78 90 Z"
              fill="#FFFFFF"
              fillOpacity="0.88"
              stroke="#8B5CF6"
              strokeWidth="2.5"
            />
            <circle cx="85" cy="70" r="2.6" fill="#4C1D95" />
            <circle cx="95" cy="70" r="2.6" fill="#4C1D95" />
            <ellipse cx="90" cy="77" rx="3" ry="4" fill="#A78BFA" />
            {/* 头顶小光环 */}
            <ellipse
              cx="90"
              cy="52"
              rx="10"
              ry="3"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.2"
            />
          </g>
        )}

        {/* 怪兽主体（倒地时压扁成软绵绵毛毛团） */}
        <g
          transform={
            isDefeated
              ? 'translate(0, 42) scale(1.14, 0.56)'
              : 'translate(0, 0) scale(1, 1)'
          }
          style={{ transformOrigin: '90px 145px', transition: 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        >
          {/* 阅读大 BOSS 小翅膀 */}
          {isBoss && (
            <g>
              <path
                d="M36 96 C14 78 16 116 38 118 Z"
                fill="#C4B5FD"
                stroke="#2B2129"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path
                d="M144 96 C166 78 164 116 142 118 Z"
                fill="#C4B5FD"
                stroke="#2B2129"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* 毛毛团蓬松锯齿身体 */}
          <path
            d="M90 42
               C102 36, 114 44, 121 52
               C133 50, 142 62, 141 74
               C152 83, 151 98, 143 108
               C148 121, 138 135, 125 137
               C118 148, 102 150, 90 146
               C78 150, 62 148, 55 137
               C42 135, 32 121, 37 108
               C29 98, 28 83, 39 74
               C38 62, 47 50, 59 52
               C66 44, 78 36, 90 42 Z"
            fill={meta.bodyColor}
            stroke="#2B2129"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />

          {/* 肚子高光毛团 */}
          <ellipse cx="90" cy="116" rx="28" ry="18" fill="#FFFFFF" opacity="0.22" />

          {/* 阵营专属头饰 */}
          {monsterId === 'chinese' && (
            <g>
              {/* 毛笔呆毛 */}
              <path
                d="M88 42 C82 22 96 14 102 24 C106 31 97 39 92 42 Z"
                fill="#2B2129"
                stroke="#2B2129"
                strokeWidth="2.5"
              />
              <circle cx="52" cy="80" r="4" fill="#2B2129" opacity="0.25" />
              <circle cx="128" cy="118" r="5" fill="#2B2129" opacity="0.2" />
            </g>
          )}

          {monsterId === 'math' && (
            <g>
              {/* 黄色三角尺小帽 */}
              <polygon
                points="72,46 92,16 112,46"
                fill="#FACC15"
                stroke="#2B2129"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <polygon points="84,41 92,28 100,41" fill="#FFF9EE" stroke="#2B2129" strokeWidth="2" />
            </g>
          )}

          {monsterId === 'english' && (
            <g>
              {/* ABC 小触角 */}
              <path d="M72 47 Q62 24 54 28" fill="none" stroke="#2B2129" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="52" cy="27" r="9" fill="#FDE047" stroke="#2B2129" strokeWidth="2.5" />
              <text x="52" y="31" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2B2129">A</text>

              <path d="M108 47 Q118 24 126 28" fill="none" stroke="#2B2129" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="128" cy="27" r="9" fill="#FDE047" stroke="#2B2129" strokeWidth="2.5" />
              <text x="128" y="31" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2B2129">B</text>
            </g>
          )}

          {monsterId === 'reading' && (
            <g>
              {/* 金色大BOSS皇冠 + 额头粉宝石 */}
              <polygon
                points="64,46 70,22 83,34 90,16 97,34 110,22 116,46"
                fill="#FBBF24"
                stroke="#2B2129"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <polygon
                points="90,26 95,33 90,40 85,33"
                fill="#EC4899"
                stroke="#2B2129"
                strokeWidth="1.8"
              />
            </g>
          )}

          {/* 腮红 */}
          <ellipse cx="56" cy="100" rx="8" ry="5" fill={meta.cheekColor} opacity="0.85" />
          <ellipse cx="124" cy="100" rx="8" ry="5" fill={meta.cheekColor} opacity="0.85" />

          {/* ====== 5 阶段动态表情层 ====== */}

          {/* 阶段 1: 凶神恶煞 (0%) */}
          {stage === 'fierce' && (
            <g>
              {/* 怒眼 */}
              <circle cx="70" cy="86" r="10" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="110" cy="86" r="10" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="72" cy="87" r="4.5" fill="#2B2129" />
              <circle cx="108" cy="87" r="4.5" fill="#2B2129" />
              {/* 倒八字浓眉 */}
              <path d="M56 72 L82 80" stroke="#2B2129" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M124 72 L98 80" stroke="#2B2129" strokeWidth="4.5" strokeLinecap="round" />
              {/* 张大嘴 + 两颗尖牙 */}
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

          {/* 阶段 2: 警觉吃惊 (1% ~ 33%) */}
          {stage === 'alert' && (
            <g>
              <circle cx="70" cy="86" r="10.5" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="110" cy="86" r="10.5" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="71" cy="86" r="4.2" fill="#2B2129" />
              <circle cx="109" cy="86" r="4.2" fill="#2B2129" />
              <path d="M58 72 Q70 67 80 73" fill="none" stroke="#2B2129" strokeWidth="3.8" strokeLinecap="round" />
              <path d="M100 76 L122 70" stroke="#2B2129" strokeWidth="3.8" strokeLinecap="round" />
              {/* 惊讶小嘴 */}
              <ellipse cx="90" cy="110" rx="8" ry="9" fill="#4A1525" stroke="#2B2129" strokeWidth="3" />
              {/* 问号 */}
              <text x="142" y="54" fontSize="24" fontWeight="700" fill="#FF6B4A" stroke="#2B2129" strokeWidth="1">?</text>
            </g>
          )}

          {/* 阶段 3: 冒汗发抖 (34% ~ 66%) */}
          {stage === 'scared' && (
            <g>
              <circle cx="70" cy="87" r="11" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="110" cy="87" r="11" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="70" cy="88" r="3" fill="#2B2129" />
              <circle cx="110" cy="88" r="3" fill="#2B2129" />
              {/* 八字害怕眉 */}
              <path d="M57 77 Q70 72 80 68" fill="none" stroke="#2B2129" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M123 77 Q110 72 100 68" fill="none" stroke="#2B2129" strokeWidth="3.5" strokeLinecap="round" />
              {/* 波浪发抖嘴 */}
              <path
                d="M73 111 Q79 105 85 111 Q90 116 95 111 Q101 105 107 111"
                fill="none"
                stroke="#2B2129"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* 动态蓝汗珠 */}
              <path
                className="anim-sweat"
                d="M132 56 C132 56 138 66 138 70 A6 6 0 1 1 126 70 C126 66 132 56 132 56 Z"
                fill="#38BDF8"
                stroke="#2B2129"
                strokeWidth="2"
              />
            </g>
          )}

          {/* 阶段 4: 非常害怕求饶 (67% ~ 99%) */}
          {stage === 'begging' && (
            <g>
              {/* 水汪汪大泪眼 */}
              <circle cx="70" cy="88" r="12" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="110" cy="88" r="12" fill="#FFFFFF" stroke="#2B2129" strokeWidth="3" />
              <circle cx="70" cy="88" r="6" fill="#2B2129" />
              <circle cx="110" cy="88" r="6" fill="#2B2129" />
              <circle cx="67" cy="85" r="2.8" fill="#FFFFFF" />
              <circle cx="107" cy="85" r="2.8" fill="#FFFFFF" />
              <circle cx="73" cy="91" r="1.6" fill="#FFFFFF" />
              <circle cx="113" cy="91" r="1.6" fill="#FFFFFF" />
              {/* 眼泪汪汪 */}
              <path d="M58 98 Q62 110 66 100" fill="#7DD3FC" stroke="#2B2129" strokeWidth="1.6" />
              <path d="M122 98 Q118 110 114 100" fill="#7DD3FC" stroke="#2B2129" strokeWidth="1.6" />
              {/* 委屈求饶嘴 */}
              <path
                d="M78 114 Q90 104 102 114"
                fill="none"
                stroke="#2B2129"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* 举起摇晃的小白旗 */}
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

          {/* 阶段 5: 死亡倒地毛毛团 (100%) */}
          {stage === 'defeated' && (
            <g>
              {/* 叉叉眼 */}
              <path d="M62 82 L78 96 M78 82 L62 96" stroke="#2B2129" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M102 82 L118 96 M118 82 L102 96" stroke="#2B2129" strokeWidth="4.2" strokeLinecap="round" />
              {/* 吐舌头晕倒嘴 */}
              <path d="M78 110 Q90 116 102 110" fill="none" stroke="#2B2129" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M88 113 Q93 128 98 113" fill="#FB7185" stroke="#2B2129" strokeWidth="2.5" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
