'use client';

import React, { useState, useEffect } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { PromotionalAd } from '../../data/portalData';

interface PromotionalBannerCardProps {
  placement?: string;
}

export default function PromotionalBannerCard({ placement = 'home_top' }: PromotionalBannerCardProps) {
  const [ads, setAds] = useState<PromotionalAd[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/ads?placement=${placement}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.ads)) {
          setAds(data.ads);
        }
      })
      .catch(err => {
        console.warn('[PromotionalBanner] Failed to load ads:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [placement]);

  if (loading || ads.length === 0) return null;

  const currentAd = ads[0];

  const handleAdClick = () => {
    fetch('/api/ads/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adId: currentAd.id })
    }).catch(() => {});

    if (currentAd.clickUrl.startsWith('http')) {
      window.open(currentAd.clickUrl, '_blank');
    } else {
      // Internal navigation notification
      alert(`[Promotional Action]: ${currentAd.title}\nDeep-link target: ${currentAd.clickUrl}`);
    }
  };

  return (
    <div 
      onClick={handleAdClick}
      className="relative rounded-2xl overflow-hidden border border-[#D6A84B]/40 shadow-xs cursor-pointer group transition-transform active:scale-[0.99]"
    >
      <div className="relative h-28 sm:h-32 w-full overflow-hidden">
        <img 
          src={currentAd.bannerUrl} 
          alt={currentAd.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />

        {/* Sponsor Tag */}
        <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 border border-[#D6A84B]/60 text-[9px] font-bold text-[#E8D4A2]">
          <Sparkles className="w-2.5 h-2.5 text-[#D6A84B]" />
          <span>{currentAd.badgeLabel || 'Sponsored'}</span>
        </div>

        {/* Title & Action */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
          <div className="space-y-0.5 max-w-[80%]">
            <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1">
              {currentAd.title}
            </h4>
            {currentAd.sponsorName && (
              <p className="text-[10px] text-[#A3B899]">
                Presented by {currentAd.sponsorName}
              </p>
            )}
          </div>

          <span className="px-2.5 py-1 rounded-lg bg-[#D6A84B] text-[#075B42] font-bold text-[10px] shrink-0 shadow-xs flex items-center gap-1 group-hover:bg-white transition-colors">
            <span>Explore</span>
            <ExternalLink className="w-3 h-3" />
          </span>
        </div>
      </div>
    </div>
  );
}
