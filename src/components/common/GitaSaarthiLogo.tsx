'use client';

import React from 'react';

interface GitaSaarthiLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  light?: boolean;
}

export default function GitaSaarthiLogo({
  size = 'md',
  showSubtitle = true,
  light = false
}: GitaSaarthiLogoProps) {
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  return (
    <div className="flex flex-col items-center justify-center select-none">
      {/* Sacred Icon Emblem: Feather + Sacred Book + Om */}
      <div className="relative flex items-center justify-center">
        {/* SVG Emblem */}
        <svg
          viewBox="0 0 100 80"
          className={`${isSm ? 'w-8 h-6' : isLg ? 'w-16 h-12' : 'w-11 h-8'} overflow-visible`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Open Scripture Pages */}
          <path
            d="M 50 62 Q 30 52 8 57 L 12 73 Q 32 68 50 75 Q 68 68 88 73 L 92 57 Q 70 52 50 62 Z"
            fill="#D6A84B"
            stroke="#966B1E"
            strokeWidth="1.5"
          />
          <path
            d="M 50 62 Q 32 50 14 53 L 15 67 Q 32 64 50 71 Q 68 64 85 67 L 86 53 Q 68 50 50 62 Z"
            fill="#FFFDF7"
            stroke="#D6A84B"
            strokeWidth="1.2"
          />
          {/* Book Spine Center Line */}
          <line x1="50" y1="62" x2="50" y2="75" stroke="#966B1E" strokeWidth="2" strokeLinecap="round" />

          {/* Sacred Om Symbol in center of book */}
          <text
            x="50"
            y="48"
            textAnchor="middle"
            fill="#D6A84B"
            fontSize="18"
            fontFamily="serif"
            fontWeight="bold"
          >
            ॐ
          </text>

          {/* Peacock Feather (Mor Pankh) rising majestically from the book */}
          <g transform="translate(62, 5) rotate(18)">
            {/* Stem */}
            <path d="M 0 45 Q -2 20 2 0" stroke="#075B42" strokeWidth="1.8" strokeLinecap="round" />
            {/* Outer Vanes */}
            <ellipse cx="2" cy="14" rx="10" ry="16" fill="#0D7A5A" opacity="0.9" />
            <ellipse cx="2" cy="14" rx="7.5" ry="12" fill="#075B42" />
            <ellipse cx="2" cy="15" rx="5.5" ry="8.5" fill="#D6A84B" />
            {/* Brilliant Peacock Blue Eye */}
            <ellipse cx="2" cy="16" rx="3.5" ry="5.5" fill="#0284C7" />
            <circle cx="2" cy="17" r="2" fill="#1E1B4B" />
            {/* Shimmer highlights */}
            <circle cx="1.2" cy="15.8" r="0.8" fill="#FFFFFF" opacity="0.8" />
          </g>
        </svg>
      </div>

      {/* Brand Name */}
      <div className="text-center mt-0.5">
        <h1
          className={`font-serif tracking-tight font-extrabold leading-none ${
            isSm ? 'text-sm' : isLg ? 'text-2xl' : 'text-lg'
          } ${light ? 'text-[#FAF6EC]' : 'text-[#075B42]'}`}
        >
          <span className={light ? "text-[#FAF6EC]" : "text-[#075B42]"}>Gita</span>
          <span className="text-[#D6A84B]">Saarthi</span>
        </h1>

        {showSubtitle && (
          <p
            className={`font-sans tracking-wider uppercase font-semibold mt-0.5 ${
              isSm ? 'text-[7px]' : isLg ? 'text-[11px]' : 'text-[8.5px]'
            } ${light ? 'text-[#FAF6EC]/80' : 'text-[#788A82]'}`}
          >
            Daily Bhagavad Gita Wisdom
          </p>
        )}
      </div>
    </div>
  );
}
