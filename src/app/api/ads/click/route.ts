import { NextRequest, NextResponse } from 'next/server';
import { PORTAL_ADS, PromotionalAd } from '../../../../data/portalData';

export const dynamic = 'force-dynamic';

/**
 * POST /api/ads/click
 * Public endpoint called by Flutter & Web when a pilgrim taps a promotional ad.
 * Increments the click count and returns the verified target clickUrl.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { adId } = body;

    const ad = PORTAL_ADS.find((a: PromotionalAd) => a.id === adId);
    if (!ad) {
      return NextResponse.json({ error: 'Ad not found' }, { status: 404 });
    }

    ad.clicksCount += 1;
    const ctr = ad.impressionsCount > 0 
      ? ((ad.clicksCount / ad.impressionsCount) * 100).toFixed(2)
      : '0.00';

    return NextResponse.json({
      success: true,
      adId: ad.id,
      clickUrl: ad.clickUrl,
      clicksCount: ad.clicksCount,
      ctr: `${ctr}%`
    });
  } catch (err) {
    console.error('[API/ads/click] Error:', err);
    return NextResponse.json({ error: 'Click tracking failed' }, { status: 500 });
  }
}
