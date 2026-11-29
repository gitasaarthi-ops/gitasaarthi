import { NextRequest, NextResponse } from 'next/server';
import { PORTAL_ADS, PromotionalAd } from '../../../data/portalData';
import { verifyAdminToken } from '../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/ads
 * Public endpoint consumed by Flutter Mobile App & Web to fetch active promotional banners.
 * Automatically filters by placement, active date range, and status.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const placement = searchParams.get('placement');
    const includeAll = searchParams.get('all') === 'true';

    // If 'all' is requested, require admin authorization
    if (includeAll) {
      const authHeader = req.headers.get('authorization') || req.headers.get('x-admin-token');
      const auth = verifyAdminToken(authHeader);
      if (!auth.valid) {
        return NextResponse.json({ error: 'Unauthorized to view non-active ads' }, { status: 401 });
      }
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

    // Track impression increment for served ads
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
