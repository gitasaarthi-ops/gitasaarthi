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
      {/* Official GitaSaarthi App Logo */}
      <div className="relative flex items-center justify-center">
        <img
          src="/images/app_logo.png"
          alt="GitaSaarthi Logo"
          className={`${
            isSm ? 'w-9 h-9' : isLg ? 'w-20 h-20' : 'w-12 h-12'
          } object-contain rounded-2xl shadow-sm`}
        />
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
