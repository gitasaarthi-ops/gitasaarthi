import { NextRequest, NextResponse } from 'next/server';
import { PORTAL_ADS, PORTAL_TEMPLES, PORTAL_POOJAS } from '../../../../data/portalData';
import { FEATURED_SHLOKAS } from '../../../../data/shlokas';
import { verifyAdminToken } from '../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || req.headers.get('x-admin-token');
  const auth = verifyAdminToken(authHeader);

  if (!auth.valid || !auth.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const totalImpressions = PORTAL_ADS.reduce((acc, ad) => acc + ad.impressionsCount, 0);
  const totalClicks = PORTAL_ADS.reduce((acc, ad) => acc + ad.clicksCount, 0);
  const overallCtr = totalImpressions > 0 
    ? ((totalClicks / totalImpressions) * 100).toFixed(2) + '%' 
    : '0.00%';

  return NextResponse.json({
    success: true,
    stats: {
      totalUsers: 14250,
      activeToday: 1840,
      versesCataloged: FEATURED_SHLOKAS.length,
      templesCovered: PORTAL_TEMPLES.length,
      poojaServices: PORTAL_POOJAS.length,
      activeAdCampaigns: PORTAL_ADS.filter(a => a.isActive).length,
      totalAdImpressions: totalImpressions,
      totalAdClicks: totalClicks,
      overallCtr: overallCtr,
      estimatedAdRevenueInr: (totalImpressions * 0.45 + totalClicks * 8.5).toFixed(2)
    }
  });
}
