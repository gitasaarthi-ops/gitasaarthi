import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_ADMINS, generateAdminSession, canAccessPortal } from '../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, portal } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const admin = DEFAULT_ADMINS.find(
      a => a.email.toLowerCase() === cleanEmail && a.password === password
    );

    if (!admin) {
      return NextResponse.json({ error: 'Invalid admin credentials' }, { status: 401 });
    }

    if (!admin.isActive) {
      return NextResponse.json({ error: 'This admin account is deactivated' }, { status: 403 });
    }

    // Role-Based Access Control verification for requested portal
    if (portal && !canAccessPortal(admin.role, portal as 'main' | 'content' | 'ads')) {
      return NextResponse.json({
        error: `Access Denied: Your role (${admin.role}) is not authorized for ${portal.toUpperCase()} Admin Portal.`,
        requiredRole: portal === 'main' ? 'super_admin' : portal === 'content' ? 'content_admin' : 'ads_admin',
        yourRole: admin.role
      }, { status: 403 });
    }

    const session = generateAdminSession(admin);

    return NextResponse.json({
      success: true,
      message: `Welcome, ${admin.fullName}! Access granted.`,
      session: {
        token: session.token,
        expiresAt: session.expiresAt,
        user: {
          id: admin.id,
          username: admin.username,
          email: admin.email,
          role: admin.role,
          fullName: admin.fullName
        }
      }
    });
  } catch (err) {
    console.error('[API/admin-login] Error:', err);
    return NextResponse.json({ error: 'Authentication processing failed' }, { status: 500 });
  }
}
