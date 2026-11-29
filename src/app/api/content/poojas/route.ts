import { NextRequest, NextResponse } from 'next/server';
import { PORTAL_POOJAS, PoojaService } from '../../../../data/portalData';
import { verifyAdminToken } from '../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const templeId = searchParams.get('templeId');

  const filtered = templeId
    ? PORTAL_POOJAS.filter(p => p.templeId === templeId)
    : PORTAL_POOJAS;

  return NextResponse.json({
    success: true,
    count: filtered.length,
    poojas: filtered
  });
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.headers.get('x-admin-token');
    const auth = verifyAdminToken(authHeader);

    if (!auth.valid || !auth.user || (auth.user.role !== 'super_admin' && auth.user.role !== 'content_admin')) {
      return NextResponse.json({
        error: 'Forbidden: Only Content Admin or Main Admin can manage pooja services'
      }, { status: 403 });
    }

    const body = await req.json();
    const newPooja: PoojaService = {
      id: body.id || `pooja-${Date.now()}`,
      templeId: body.templeId,
      titleEn: body.titleEn,
      titleTe: body.titleTe || body.titleEn,
      titleHi: body.titleHi || body.titleEn,
      duration: body.duration || '1 Hour',
      priceInr: Number(body.priceInr) || 0,
      significanceEn: body.significanceEn,
      significanceTe: body.significanceTe || body.significanceEn,
      imageUrl: body.imageUrl,
      isAvailable: body.isAvailable ?? true
    };

    PORTAL_POOJAS.push(newPooja);

    return NextResponse.json({
      success: true,
      message: 'Pooja service added successfully',
      pooja: newPooja
    });
  } catch (err) {
    console.error('[API/content/poojas POST] Error:', err);
    return NextResponse.json({ error: 'Failed to add pooja service' }, { status: 500 });
  }
}
