import { NextRequest, NextResponse } from 'next/server';
import { PORTAL_ADS, PromotionalAd } from '../../../data/portalData';
import { verifyAdminToken } from '../../../lib/adminAuth';
import { getSupabaseAdmin } from '../../../lib/supabaseAdmin';

export const dynamic = 'force-dynamic';

function mapRowToAd(row: Record<string, unknown>): PromotionalAd {
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    titleTe: row.title_te ? String(row.title_te) : undefined,
    titleHi: row.title_hi ? String(row.title_hi) : undefined,
    bannerUrl: String(row.banner_url ?? ''),
    clickUrl: String(row.click_url ?? ''),
    placement: (row.placement as PromotionalAd['placement']) || 'home_top',
    campaignType: (row.campaign_type as PromotionalAd['campaignType']) || 'general_spiritual',
    sponsorName: row.sponsor_name ? String(row.sponsor_name) : undefined,
    badgeLabel: row.badge_label ? String(row.badge_label) : 'Sponsored',
    startDate: row.start_date ? String(row.start_date) : new Date().toISOString(),
    endDate: row.end_date ? String(row.end_date) : new Date(Date.now() + 30 * 86400000).toISOString(),
    priority: Number(row.priority ?? 5),
    impressionsCount: Number(row.impressions_count ?? 0),
    clicksCount: Number(row.clicks_count ?? 0),
    isActive: Boolean(row.is_active ?? true),
    createdAt: row.created_at ? String(row.created_at) : new Date().toISOString()
  };
}

/**
 * GET /api/ads
 * Public endpoint consumed by Flutter Mobile App & Web to fetch active promotional banners.
 * Reads from Supabase `promotional_ads` when configured, with in-memory fallback.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const placement = searchParams.get('placement');
    const includeAll = searchParams.get('all') === 'true';

    if (includeAll) {
      const authHeader = req.headers.get('authorization') || req.headers.get('x-admin-token');
      const auth = verifyAdminToken(authHeader);
      if (!auth.valid) {
        return NextResponse.json({ error: 'Unauthorized to view non-active ads' }, { status: 401 });
      }
    }

    const db = getSupabaseAdmin();
    if (db) {
      let query = db.from('promotional_ads').select('*').order('priority', { ascending: false });

      if (!includeAll) {
        const nowIso = new Date().toISOString();
        query = query.eq('is_active', true).lte('start_date', nowIso).gte('end_date', nowIso);
        if (placement) {
          query = query.eq('placement', placement);
        }
      }

      const { data, error } = await query;
      if (!error && data) {
        const ads = data.map(row => mapRowToAd(row as Record<string, unknown>));

        if (!includeAll && ads.length > 0) {
          await Promise.all(
            ads.map(ad =>
              db
                .from('promotional_ads')
                .update({ impressions_count: ad.impressionsCount + 1 })
                .eq('id', ad.id)
            )
          );
        }

        return NextResponse.json({ success: true, count: ads.length, ads });
      }
      if (error) {
        console.warn('[API/ads GET] Supabase fallback:', error.message);
      }
    }

    // Fallback to in-memory store
    if (includeAll) {
      return NextResponse.json({ success: true, count: PORTAL_ADS.length, ads: PORTAL_ADS });
    }

    const now = new Date();
    const activeAds = PORTAL_ADS.filter(ad => {
      if (!ad.isActive) return false;
      const start = new Date(ad.startDate);
      const end = new Date(ad.endDate);
      if (now < start || now > end) return false;
      if (placement && ad.placement !== placement) return false;
      return true;
    }).sort((a, b) => b.priority - a.priority);

    activeAds.forEach(ad => {
      ad.impressionsCount += 1;
    });

    return NextResponse.json({
      success: true,
      count: activeAds.length,
      ads: activeAds
    });
  } catch (err) {
    console.error('[API/ads GET] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve promotional ads' }, { status: 500 });
  }
}

/**
 * POST /api/ads
 * Protected endpoint to create a new promotional ad campaign.
 * Requires role: super_admin or ads_admin.
 */
export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.headers.get('x-admin-token');
    const auth = verifyAdminToken(authHeader);

    if (!auth.valid || !auth.user || (auth.user.role !== 'super_admin' && auth.user.role !== 'ads_admin')) {
      return NextResponse.json({
        error: 'Forbidden: Only Ads Admin or Main Admin can create advertising campaigns'
      }, { status: 403 });
    }

    const body = await req.json();
    const { title, titleTe, titleHi, bannerUrl, clickUrl, placement, campaignType, sponsorName, startDate, endDate, priority } = body;

    if (!title || !bannerUrl || !clickUrl || !placement) {
      return NextResponse.json({ error: 'Missing required campaign parameters' }, { status: 400 });
    }

    const db = getSupabaseAdmin();
    if (db) {
      const { data, error } = await db
        .from('promotional_ads')
        .insert({
          title,
          title_te: titleTe || null,
          title_hi: titleHi || null,
          banner_url: bannerUrl,
          click_url: clickUrl,
          placement: placement || 'home_top',
          campaign_type: campaignType || 'general_spiritual',
          sponsor_name: sponsorName || null,
          badge_label: 'Sponsored',
          start_date: startDate || new Date().toISOString(),
          end_date: endDate || new Date(Date.now() + 30 * 86400000).toISOString(),
          priority: Number(priority) || 5,
          is_active: true
        })
        .select()
        .single();

      if (!error && data) {
        return NextResponse.json({
          success: true,
          message: 'Promotional ad campaign published successfully',
          ad: mapRowToAd(data as Record<string, unknown>)
        });
      }
      if (error) {
        console.warn('[API/ads POST] Supabase fallback:', error.message);
      }
    }

    const newAd: PromotionalAd = {
      id: `ad-${Date.now()}`,
      title,
      titleTe,
      titleHi,
      bannerUrl,
      clickUrl,
      placement: placement || 'home_top',
      campaignType: campaignType || 'general_spiritual',
      sponsorName,
      badgeLabel: 'Sponsored',
      startDate: startDate || new Date().toISOString(),
      endDate: endDate || new Date(Date.now() + 30 * 86400000).toISOString(),
      priority: Number(priority) || 5,
      impressionsCount: 0,
      clicksCount: 0,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    PORTAL_ADS.unshift(newAd);

    return NextResponse.json({
      success: true,
      message: 'Promotional ad campaign published successfully',
      ad: newAd
    });
  } catch (err) {
    console.error('[API/ads POST] Error:', err);
    return NextResponse.json({ error: 'Failed to create campaign' }, { status: 500 });
  }
}

/**
 * PUT /api/ads
 * Protected endpoint to update or toggle status of an ad.
 */
export async function PUT(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.headers.get('x-admin-token');
    const auth = verifyAdminToken(authHeader);

    if (!auth.valid || !auth.user || (auth.user.role !== 'super_admin' && auth.user.role !== 'ads_admin')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { id, ...updates } = body;

    const db = getSupabaseAdmin();
    if (db) {
      const dbUpdates: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (updates.title !== undefined) dbUpdates.title = updates.title;
      if (updates.titleTe !== undefined) dbUpdates.title_te = updates.titleTe;
      if (updates.titleHi !== undefined) dbUpdates.title_hi = updates.titleHi;
      if (updates.bannerUrl !== undefined) dbUpdates.banner_url = updates.bannerUrl;
      if (updates.clickUrl !== undefined) dbUpdates.click_url = updates.clickUrl;
      if (updates.placement !== undefined) dbUpdates.placement = updates.placement;
      if (updates.campaignType !== undefined) dbUpdates.campaign_type = updates.campaignType;
      if (updates.sponsorName !== undefined) dbUpdates.sponsor_name = updates.sponsorName;
      if (updates.startDate !== undefined) dbUpdates.start_date = updates.startDate;
      if (updates.endDate !== undefined) dbUpdates.end_date = updates.endDate;
      if (updates.priority !== undefined) dbUpdates.priority = Number(updates.priority);
      if (updates.isActive !== undefined) dbUpdates.is_active = Boolean(updates.isActive);

      const { data, error } = await db
        .from('promotional_ads')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single();

      if (!error && data) {
        return NextResponse.json({
          success: true,
          message: 'Ad campaign updated successfully',
          ad: mapRowToAd(data as Record<string, unknown>)
        });
      }
    }

    const adIndex = PORTAL_ADS.findIndex(a => a.id === id);
    if (adIndex === -1) {
      return NextResponse.json({ error: 'Ad not found' }, { status: 404 });
    }

    PORTAL_ADS[adIndex] = {
      ...PORTAL_ADS[adIndex],
      ...updates
    };

    return NextResponse.json({
      success: true,
      message: 'Ad campaign updated successfully',
      ad: PORTAL_ADS[adIndex]
    });
  } catch (err) {
    console.error('[API/ads PUT] Error:', err);
    return NextResponse.json({ error: 'Failed to update campaign' }, { status: 500 });
  }
}

/**
 * DELETE /api/ads
 * Protected endpoint to delete an ad campaign.
 */
export async function DELETE(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.headers.get('x-admin-token');
    const auth = verifyAdminToken(authHeader);

    if (!auth.valid || !auth.user || (auth.user.role !== 'super_admin' && auth.user.role !== 'ads_admin')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    const db = getSupabaseAdmin();
    if (db && id) {
      const { error } = await db.from('promotional_ads').delete().eq('id', id);
      if (!error) {
        return NextResponse.json({ success: true, message: 'Ad campaign deleted successfully' });
      }
    }

    const index = PORTAL_ADS.findIndex(a => a.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Ad campaign not found' }, { status: 404 });
    }

    PORTAL_ADS.splice(index, 1);

    return NextResponse.json({ success: true, message: 'Ad campaign deleted successfully' });
  } catch (err) {
    console.error('[API/ads DELETE] Error:', err);
    return NextResponse.json({ error: 'Failed to delete campaign' }, { status: 500 });
  }
}
