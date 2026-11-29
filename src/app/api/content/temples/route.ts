import { NextRequest, NextResponse } from 'next/server';
import { PORTAL_TEMPLES, Temple } from '../../../../data/portalData';
import { verifyAdminToken } from '../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    success: true,
    count: PORTAL_TEMPLES.length,
    temples: PORTAL_TEMPLES
  });
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.headers.get('x-admin-token');
    const auth = verifyAdminToken(authHeader);

    if (!auth.valid || !auth.user || (auth.user.role !== 'super_admin' && auth.user.role !== 'content_admin')) {
      return NextResponse.json({
        error: 'Forbidden: Only Content Admin or Main Admin can manage temples'
      }, { status: 403 });
    }

    const body = await req.json();
    const newTemple: Temple = {
      id: body.id || `temple-${Date.now()}`,
      nameEn: body.nameEn,
      nameTe: body.nameTe || body.nameEn,
      nameHi: body.nameHi || body.nameEn,
      deity: body.deity,
      location: body.location,
      state: body.state,
      darshanTimings: body.darshanTimings,
      imageUrl: body.imageUrl,
      descriptionEn: body.descriptionEn,
      descriptionTe: body.descriptionTe || body.descriptionEn,
      descriptionHi: body.descriptionHi || body.descriptionEn,
      isFeatured: body.isFeatured ?? true
    };

    PORTAL_TEMPLES.push(newTemple);

    return NextResponse.json({
      success: true,
      message: 'Temple added successfully',
      temple: newTemple
    });
  } catch (err) {
    console.error('[API/content/temples] Error:', err);
    return NextResponse.json({ error: 'Failed to add temple' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.headers.get('x-admin-token');
    const auth = verifyAdminToken(authHeader);

    if (!auth.valid || !auth.user || (auth.user.role !== 'super_admin' && auth.user.role !== 'content_admin')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const index = PORTAL_TEMPLES.findIndex(t => t.id === body.id);
    if (index === -1) {
      return NextResponse.json({ error: 'Temple not found' }, { status: 404 });
    }

    PORTAL_TEMPLES[index] = {
      ...PORTAL_TEMPLES[index],
      ...body
    };

    return NextResponse.json({
      success: true,
      message: 'Temple updated successfully',
      temple: PORTAL_TEMPLES[index]
    });
  } catch (err) {
    console.error('[API/content/temples PUT] Error:', err);
    return NextResponse.json({ error: 'Failed to update temple' }, { status: 500 });
  }
}
