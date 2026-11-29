'use client';

import React from 'react';

interface SacredIconProps {
  className?: string;
  size?: number;
  color?: string;
}

/**
 * Classic Sacred Lotus Icon (Vector Outline)
 */
export function LotusIcon({ className = '', size = 20, color = 'currentColor' }: SacredIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Central Petal */}
      <path d="M12 3C10 7 10 13 12 17C14 13 14 7 12 3Z" fill="none" />
      {/* Left Petal */}
      <path d="M12 17C9 14.5 5 13 3 8C6 9 10 12 12 17Z" fill="none" />
      {/* Right Petal */}
      <path d="M12 17C15 14.5 19 13 21 8C18 9 14 12 12 17Z" fill="none" />
      {/* Lower Base Calyx */}
      <path d="M7 18C9.5 20.5 14.5 20.5 17 18" />
      <path d="M5 15C7 18 10 19 12 19C14 19 17 18 19 15" />
    </svg>
  );
}

/**
 * Classic Sacred Peacock Feather (Mor Pankh) Icon
 */
export function PeacockFeatherIcon({ className = '', size = 24, color = '#D6A84B' }: SacredIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      {/* Quill Stem */}
      <path
        d="M5 21C7 16 11 11 16 4"
        stroke="#075B42"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Outer Vane */}
      <path
        d="M16 4C19 6 20 10 18 13C16 15 13 14 12 12C11 10 13 6 16 4Z"
        stroke="#D6A84B"
        strokeWidth="1.6"
        fill="#FAF6EC"
      />
      {/* Inner Eye */}
      <circle cx="15.5" cy="9.5" r="2.5" fill="#0284C7" stroke="#075B42" strokeWidth="1" />
      <circle cx="15.5" cy="9.5" r="1.2" fill="#1E1B4B" />
      {/* Radiant Barbs */}
      <path d="M14 6L11 4M17 7L20 6M17 12L20 13M13 11L10 13" stroke="#D6A84B" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Sacred Krishna Avatar Profile Crest (Crown + Flute Emblem)
 */
export function KrishnaAvatarIcon({ className = '', size = 32 }: SacredIconProps) {
  return (
    <div
      className={`rounded-full flex items-center justify-center bg-gradient-to-br from-[#FAF6EC] to-[#E9EFE8] border border-[#D6A84B] shadow-2xs ${className}`}
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      <svg
        width={size * 0.65}
        height={size * 0.65}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#075B42"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Mukut (Crown) */}
        <path d="M4 10L6 4L12 7L18 4L20 10L12 12L4 10Z" fill="#D6A84B" fillOpacity="0.25" stroke="#D6A84B" />
        {/* Peacock feather atop crown */}
        <circle cx="12" cy="3" r="1.5" fill="#075B42" stroke="#D6A84B" strokeWidth="0.8" />
        {/* Bansuri (Flute) crossing */}
        <line x1="3" y1="18" x2="21" y2="14" stroke="#D6A84B" strokeWidth="2" strokeLinecap="round" />
        {/* Flute soundholes */}
        <circle cx="9" cy="16.7" r="0.6" fill="#075B42" />
        <circle cx="12" cy="16.1" r="0.6" fill="#075B42" />
        <circle cx="15" cy="15.4" r="0.6" fill="#075B42" />
      </svg>
    </div>
  );
}

/**
 * Kurukshetra Chariot (Ratha) Silhouette Icon
 */
export function ChariotIcon({ className = '', size = 24, color = 'currentColor' }: SacredIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Wheel */}
      <circle cx="7" cy="17" r="3.5" />
      <circle cx="7" cy="17" r="1" fill={color} />
      <line x1="7" y1="13.5" x2="7" y2="20.5" />
      <line x1="3.5" y1="17" x2="10.5" y2="17" />
      {/* Chariot Base & Canopy */}
      <path d="M7 13.5L8 7H14L17 13.5H7Z" />
      <path d="M11 7V3L14 4.5L11 6" fill={color} fillOpacity="0.3" />
      <path d="M17 14L22 13" />
      {/* Yoke Pole */}
      <line x1="14" y1="17" x2="21" y2="17" />
    </svg>
  );
}
