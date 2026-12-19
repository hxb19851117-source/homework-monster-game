import React from 'react';
import type { GemType } from '../types';
import { GEM_CONFIG } from '../data/gameConfig';

interface GemIconProps {
  type: GemType;
  size?: number;
  className?: string;
}

export const GemIcon: React.FC<GemIconProps> = ({ type, size = 34, className = '' }) => {
  const meta = GEM_CONFIG[type];
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={`inline-block shrink-0 ${className}`}
      aria-label={meta.name}
    >
      {type === 'pink' ? (
        /* 传说粉宝石：星芒钻石造型 */
        <g>
          <polygon
            points="24,4 42,17 35,43 13,43 6,17"
            fill="#F472B6"
            stroke="#2B2129"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon points="24,4 33,17 24,43 15,17" fill="#FBCFE8" opacity="0.65" />
          <polygon points="6,17 42,17 33,24 15,24" fill="#EC4899" opacity="0.4" />
          <circle cx="17" cy="14" r="2.6" fill="#FFFFFF" />
          <path d="M40 6 L42 10 L46 12 L42 14 L40 18 L38 14 L34 12 L38 10 Z" fill="#FDE047" stroke="#2B2129" strokeWidth="1" />
        </g>
      ) : type === 'red' ? (
        /* 稀有红宝石：炽红菱形晶石 */
        <g>
          <polygon
            points="24,4 42,24 24,44 6,24"
            fill="#EF4444"
            stroke="#2B2129"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon points="24,10 34,24 24,38 14,24" fill="#FCA5A5" opacity="0.55" />
          <circle cx="19" cy="18" r="2.5" fill="#FFFFFF" />
        </g>
      ) : type === 'blue' ? (
        /* 精良蓝宝石：蔚蓝八角切面 */
        <g>
          <polygon
            points="16,6 32,6 42,18 42,30 32,42 16,42 6,30 6,18"
            fill="#3B82F6"
            stroke="#2B2129"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon points="18,12 30,12 36,20 36,28 30,36 18,36 12,28 12,20" fill="#93C5FD" opacity="0.55" />
          <circle cx="18" cy="17" r="2.4" fill="#FFFFFF" />
        </g>
      ) : (
        /* 常见绿宝石：翠绿六边形晶石 */
        <g>
          <polygon
            points="24,5 40,14 40,34 24,43 8,34 8,14"
            fill="#22C55E"
            stroke="#2B2129"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon points="24,11 33,17 33,31 24,37 15,31 15,17" fill="#86EFAC" opacity="0.55" />
          <circle cx="18" cy="17" r="2.2" fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
};
