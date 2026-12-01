import { NextRequest, NextResponse } from 'next/server';
import { PORTAL_ADS, PromotionalAd } from '../../../../data/portalData';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';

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

    const db = getSupabaseAdmin();
    if (db && adId) {
      const { data: existing, error: fetchError } = await db
        .from('promotional_ads')
        .select('id, click_url, clicks_count, impressions_count')
        .eq('id', adId)
        .single();

      if (!fetchError && existing) {
        const nextClicks = Number(existing.clicks_count ?? 0) + 1;
        const impressions = Number(existing.impressions_count ?? 0);

        await db
          .from('promotional_ads')
          .update({ clicks_count: nextClicks })
          .eq('id', adId);

        const ctr = impressions > 0 ? ((nextClicks / impressions) * 100).toFixed(2) : '0.00';

        return NextResponse.json({
          success: true,
          adId: existing.id,
          clickUrl: existing.click_url,
          clicksCount: nextClicks,
          ctr: `${ctr}%`
        });
      }
    }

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
