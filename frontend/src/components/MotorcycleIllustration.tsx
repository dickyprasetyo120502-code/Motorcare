import React from 'react';

interface Props {
  className?: string;
}

export const MotorcycleIllustration: React.FC<Props> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 420 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Subtle ground shadow */}
      <ellipse cx="210" cy="208" rx="155" ry="14" fill="url(#shadowGrad)" />
      {/* Rear Wheel */}
      <circle cx="105" cy="162" r="42" fill="#0F172A" stroke="#334155" strokeWidth="6" />
      <circle cx="105" cy="162" r="24" fill="#1E293B" stroke="#10B981" strokeWidth="2.5" />
      <circle cx="105" cy="162" r="8" fill="#10B981" />
      {/* Front Wheel */}
      <circle cx="315" cy="162" r="42" fill="#0F172A" stroke="#334155" strokeWidth="6" />
      <circle cx="315" cy="162" r="24" fill="#1E293B" stroke="#10B981" strokeWidth="2.5" />
      <circle cx="315" cy="162" r="8" fill="#10B981" />
      {/* Swingarm & Exhaust */}
      <path
        d="M105 162 L185 152 L215 165 L128 175 Z"
        fill="#1E293B"
        stroke="#475569"
        strokeWidth="2"
      />
      <rect x="82" y="148" width="76" height="14" rx="7" fill="#334155" />
      <rect x="84" y="151" width="14" height="8" rx="4" fill="#10B981" />
      {/* Body & Fairing */}
      <path
        d="M95 112 C125 96, 175 102, 205 118 L248 118 L272 78 L302 82 L286 128 L255 156 L172 156 L122 128 Z"
        fill="url(#bodyGrad)"
        stroke="#1E293B"
        strokeWidth="2"
      />
      {/* Emerald Accent Stripe */}
      <path
        d="M138 116 C170 112, 210 120, 245 124 L276 92"
        stroke="#10B981"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Seat */}
      <path
        d="M105 106 C135 95, 178 98, 205 114 L182 118 C155 110, 128 112, 105 112 Z"
        fill="#0F172A"
      />
      {/* Front Fork & Handlebar */}
      <path
        d="M276 74 L315 162"
        stroke="#475569"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M276 74 L305 140"
        stroke="#10B981"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Headlight & Visor */}
      <path
        d="M272 78 L286 58 L304 68 L296 84 Z"
        fill="#0F172A"
        stroke="#10B981"
        strokeWidth="2"
      />
      <path d="M294 74 L312 78 L302 86 Z" fill="#34D399" />
      {/* Handlebar */}
      <path
        d="M262 60 L282 64 L278 72"
        stroke="#0F172A"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <radialGradient id="shadowGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(210 208) scale(155 14)">
          <stop stopColor="#0F172A" stopOpacity="0.35" />
          <stop offset="1" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bodyGrad" x1="95" y1="78" x2="302" y2="156" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1E293B" />
          <stop offset="0.55" stopColor="#0F172A" />
          <stop offset="1" stopColor="#1E293B" />
        </linearGradient>
      </defs>
    </svg>
  );
};
