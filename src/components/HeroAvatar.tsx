import React from 'react';
import { PET_EVOLUTIONS } from '../data/gameConfig';
import type { HeroProfile } from '../types';

interface HeroAvatarProps {
  profile: Pick<
    HeroProfile,
    'equippedHair' | 'hairColor' | 'equippedHeadgear' | 'equippedSkin' | 'equippedWeapon' | 'equippedPet' | 'petProgress'
  >;
  size?: number;
  attacking?: boolean;
  showPet?: boolean;
  className?: string;
}

/** 拟人化 Q 版矢量小英雄（支持发型/发色、头饰/眼镜、服装/披风、手持武器、脚边萌宠 5 部位 DIY） */
export const HeroAvatar: React.FC<HeroAvatarProps> = ({
  profile,
  size = 136,
  attacking = false,
  showPet = true,
  className = '',
}) => {
  const hair = profile.equippedHair || 'hair_spiky';
  const hairColor = profile.hairColor || '#5C3D2E';
  const headgear = profile.equippedHeadgear || 'hg_none';
  const skin = profile.equippedSkin || 'skin_default';
  const weapon = profile.equippedWeapon || 'wood_sword';

  const petId = profile.equippedPet;
  const petProg = petId && petId !== 'pet_none' ? profile.petProgress?.[petId] : undefined;
  const petEvo =
    petId && petId !== 'pet_none' && PET_EVOLUTIONS[petId]
      ? PET_EVOLUTIONS[petId][petProg?.level || 1]
      : null;

  const outfitColor =
    skin === 'skin_cape'
      ? '#EF4444'
      : skin === 'skin_dino'
      ? '#22C55E'
      : skin === 'skin_crown'
      ? '#7C3AED'
      : '#3B82F6';

  const outfitTrim =
    skin === 'skin_dino'
      ? '#86EFAC'
      : skin === 'skin_crown'
      ? '#FDE047'
      : '#FFFFFF';

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 180 180" width={size} height={size} className="overflow-visible">
        {/* 地面投影 */}
        <ellipse cx="86" cy="158" rx="34" ry="8" fill="#2B2129" opacity="0.16" />

        {/* 背后红披风 / 法师斗篷 */}
        {(skin === 'skin_cape' || skin === 'skin_crown') && (
          <path
            d={attacking ? 'M70 98 Q30 112 18 140 Q52 146 78 134 Z' : 'M68 98 Q44 122 40 148 Q68 152 84 142 Z'}
            fill={skin === 'skin_cape' ? '#DC2626' : '#5B21B6'}
            stroke="#2B2129"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}

        {/* 后层头发（双马尾） */}
        {hair === 'hair_twin' && (
          <g fill={hairColor} stroke="#2B2129" strokeWidth="3" strokeLinejoin="round">
            <path d="M54 68 C26 70 22 108 42 114 C48 98 52 88 56 80 Z" />
            <path d="M118 68 C146 70 150 108 130 114 C124 98 120 88 116 80 Z" />
            {/* 蝴蝶结 */}
            <circle cx="52" cy="70" r="6" fill="#F472B6" />
            <circle cx="120" cy="70" r="6" fill="#F472B6" />
          </g>
        )}

        {/* 拟人化 Q 版双腿与小靴子 */}
        <g>
          <rect x="68" y="132" width="14" height="22" rx="6" fill="#334155" stroke="#2B2129" strokeWidth="2.8" />
          <rect x="90" y="132" width="14" height="22" rx="6" fill="#334155" stroke="#2B2129" strokeWidth="2.8" />
          <path d="M64 148 Q75 145 84 150 L84 156 Q72 158 64 156 Z" fill="#F59E0B" stroke="#2B2129" strokeWidth="2.4" />
          <path d="M88 148 Q99 145 110 150 L110 156 Q96 158 88 156 Z" fill="#F59E0B" stroke="#2B2129" strokeWidth="2.4" />
        </g>

        {/* 躯干服装 */}
        <path
          d="M62 98 Q86 92 110 98 L114 136 Q86 142 58 136 Z"
          fill={outfitColor}
          stroke="#2B2129"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* 衣服装饰徽章 */}
        <rect x="62" y="122" width="48" height="7" rx="3" fill="#2B2129" opacity="0.22" />
        {skin === 'skin_dino' ? (
          <ellipse cx="86" cy="116" rx="14" ry="12" fill={outfitTrim} stroke="#2B2129" strokeWidth="2" />
        ) : (
          <polygon points="86,105 90,113 98,113 92,118 94,125 86,120 78,125 80,118 74,113 82,113" fill="#FDE047" stroke="#2B2129" strokeWidth="1.8" />
        )}

        {/* 左臂（握拳加油） */}
        <path
          d="M64 104 Q48 112 46 122"
          fill="none"
          stroke="#2B2129"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M64 104 Q48 112 46 122"
          fill="none"
          stroke={outfitColor}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <circle cx="46" cy="122" r="7" fill="#FFE0C2" stroke="#2B2129" strokeWidth="2.6" />

        {/* 右臂 + 手持武器（攻击时挥舞前伸） */}
        <g
          transform={attacking ? 'rotate(24 108 106)' : 'rotate(-6 108 106)'}
          style={{ transition: 'transform 0.2s ease' }}
        >
          <path
            d="M108 106 Q124 104 132 96"
            fill="none"
            stroke="#2B2129"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M108 106 Q124 104 132 96"
            fill="none"
            stroke={outfitColor}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <circle cx="132" cy="96" r="7" fill="#FFE0C2" stroke="#2B2129" strokeWidth="2.6" />

          {/* 武器绘制 */}
          <g transform="translate(132, 92) rotate(-32)">
            {weapon === 'wood_sword' && (
              <g stroke="#2B2129" strokeWidth="2.4" strokeLinejoin="round">
                <rect x="-4" y="-8" width="8" height="16" rx="2" fill="#78350F" />
                <rect x="-12" y="-12" width="24" height="6" rx="2" fill="#F59E0B" />
                <polygon points="-5,-12 5,-12 4,-52 0,-60 -4,-52" fill="#D97706" />
              </g>
            )}
            {weapon === 'glow_stick' && (
              <g stroke="#2B2129" strokeWidth="2.4">
                <rect x="-4" y="-10" width="8" height="18" rx="3" fill="#475569" />
                <rect x="-6" y="-56" width="12" height="48" rx="6" fill="#FDE047" />
                <circle cx="0" cy="-42" r="4" fill="#FFFFFF" opacity="0.85" />
              </g>
            )}
            {weapon === 'magic_wand' && (
              <g stroke="#2B2129" strokeWidth="2.4" strokeLinejoin="round">
                <rect x="-3.5" y="-50" width="7" height="58" rx="3" fill="#EC4899" />
                <polygon points="0,-72 6,-56 22,-54 9,-44 13,-28 0,-38 -13,-28 -9,-44 -22,-54 -6,-56" fill="#FDE047" />
              </g>
            )}
            {weapon === 'laser_cannon' && (
              <g stroke="#2B2129" strokeWidth="2.6" strokeLinejoin="round" transform="rotate(42)">
                <rect x="-6" y="-22" width="38" height="20" rx="6" fill="#3B82F6" />
                <rect x="26" y="-25" width="10" height="26" rx="3" fill="#67E8F9" />
                <circle cx="12" cy="-12" r="5" fill="#FDE047" />
              </g>
            )}
            {weapon === 'holy_blade' && (
              <g stroke="#2B2129" strokeWidth="2.5" strokeLinejoin="round">
                <rect x="-4" y="-8" width="8" height="16" rx="2" fill="#5B21B6" />
                <polygon points="-16,-10 16,-10 10,-20 -10,-20" fill="#FBBF24" />
                <polygon points="-7,-18 7,-18 5,-64 0,-76 -5,-64" fill="#A78BFA" />
                <line x1="0" y1="-22" x2="0" y2="-66" stroke="#FFFFFF" strokeWidth="2.6" />
              </g>
            )}
          </g>
        </g>

        {/* ====== 拟人化 Q 版圆脸头部 ====== */}
        <circle cx="86" cy="70" r="30" fill="#FFE0C2" stroke="#2B2129" strokeWidth="3.4" />

        {/* 腮红 */}
        <ellipse cx="66" cy="78" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.85" />
        <ellipse cx="106" cy="78" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.85" />

        {/* 自信明亮的大眼睛 + 笑嘴 */}
        <g>
          <ellipse cx="74" cy="71" rx="4.5" ry="6" fill="#2B2129" />
          <ellipse cx="98" cy="71" rx="4.5" ry="6" fill="#2B2129" />
          <circle cx="75.5" cy="68.5" r="2" fill="#FFFFFF" />
          <circle cx="99.5" cy="68.5" r="2" fill="#FFFFFF" />
          {attacking ? (
            <path d="M78 82 Q86 92 94 82 Z" fill="#FB7185" stroke="#2B2129" strokeWidth="2.4" />
          ) : (
            <path d="M80 82 Q86 89 92 82" fill="none" stroke="#2B2129" strokeWidth="2.8" strokeLinecap="round" />
          )}
        </g>

        {/* 发型层 */}
        {hair === 'hair_spiky' && (
          <path
            d="M55 68 C52 44 70 36 86 36 C104 36 120 46 117 68 L112 58 L104 65 L96 54 L86 64 L76 54 L66 64 Z"
            fill={hairColor}
            stroke="#2B2129"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}
        {hair === 'hair_bob' && (
          <path
            d="M52 74 C50 40 70 34 86 34 C104 34 122 42 120 74 Q114 68 110 60 Q98 58 86 62 Q74 58 62 60 Q58 68 52 74 Z"
            fill={hairColor}
            stroke="#2B2129"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}
        {hair === 'hair_twin' && (
          <path
            d="M55 68 C54 42 70 36 86 36 C102 36 118 42 117 68 Q106 58 86 62 Q66 58 55 68 Z"
            fill={hairColor}
            stroke="#2B2129"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}
        {hair === 'hair_hero' && (
          <g fill={hairColor} stroke="#2B2129" strokeWidth="3" strokeLinejoin="round">
            <path d="M55 68 C48 42 66 32 82 32 L78 20 L94 32 L106 24 L104 38 C118 42 122 54 117 68 L106 56 L96 64 L84 52 L72 64 L62 56 Z" />
          </g>
        )}

        {/* 头饰 / 眼镜层 */}
        {headgear === 'hg_glasses' && (
          <g fill="none" stroke="#2B2129" strokeWidth="3">
            <circle cx="74" cy="71" r="10.5" fill="#FFFFFF" fillOpacity="0.3" />
            <circle cx="98" cy="71" r="10.5" fill="#FFFFFF" fillOpacity="0.3" />
            <line x1="84.5" y1="71" x2="87.5" y2="71" />
          </g>
        )}
        {headgear === 'hg_catears' && (
          <g stroke="#2B2129" strokeWidth="2.8" strokeLinejoin="round">
            <polygon points="62,48 56,22 76,40" fill="#F472B6" />
            <polygon points="63,43 60,29 71,40" fill="#FCE7F3" />
            <polygon points="110,48 116,22 96,40" fill="#F472B6" />
            <polygon points="109,43 112,29 101,40" fill="#FCE7F3" />
          </g>
        )}
        {headgear === 'hg_wizard' && (
          <g stroke="#2B2129" strokeWidth="3" strokeLinejoin="round">
            <ellipse cx="86" cy="42" rx="36" ry="8" fill="#6D28D9" />
            <polygon points="60,42 88,6 112,42" fill="#7C3AED" />
            <circle cx="86" cy="28" r="5" fill="#FDE047" />
          </g>
        )}
        {headgear === 'hg_crown' && (
          <g stroke="#2B2129" strokeWidth="2.8" strokeLinejoin="round">
            <polygon points="66,44 70,22 80,34 86,18 92,34 102,22 106,44" fill="#FBBF24" />
            <circle cx="86" cy="34" r="4" fill="#EC4899" />
          </g>
        )}

        {/* 脚边萌宠伙伴 */}
        {showPet && petEvo && (
          <g transform="translate(10, 118)">
            <circle cx="18" cy="24" r="18" fill="#FFFFFF" stroke="#2B2129" strokeWidth="2.5" />
            <text x="18" y="31" textAnchor="middle" fontSize="22">
              {petEvo.emoji}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
