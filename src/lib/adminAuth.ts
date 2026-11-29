export type AdminRole = 'super_admin' | 'content_admin' | 'ads_admin';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: AdminRole;
  fullName: string;
  avatarUrl?: string;
  isActive: boolean;
  lastLoginAt?: string;
}

export interface AdminSession {
  token: string;
  user: AdminUser;
  expiresAt: number;
}

// Canonical Admin Accounts with isolated access credentials
export const DEFAULT_ADMINS: (AdminUser & { password: string })[] = [
  {
    id: 'adm-001',
    username: 'superadmin',
    email: 'admin@gitasaarthi.com',
    password: 'admin123',
    role: 'super_admin',
    fullName: 'Chief Administrator (Sri Krishna)',
    isActive: true,
  },
  {
    id: 'adm-002',
    username: 'contentadmin',
    email: 'content@gitasaarthi.com',
    password: 'content123',
    role: 'content_admin',
    fullName: 'Vedavyasa Sharma (Content Lead)',
    isActive: true,
  },
  {
    id: 'adm-003',
    username: 'adsadmin',
    email: 'ads@gitasaarthi.com',
    password: 'ads123',
    role: 'ads_admin',
    fullName: 'Kubera Rao (Ads & Monetization Lead)',
    isActive: true,
  }
];

/**
 * Role Permission Validator
 */
export function canAccessPortal(role: AdminRole, portal: 'main' | 'content' | 'ads'): boolean {
  if (role === 'super_admin') return true; // Main Admin has master access
  if (portal === 'content' && role === 'content_admin') return true;
  if (portal === 'ads' && role === 'ads_admin') return true;
  return false;
}

/**
 * Generates lightweight session token
 */
export function generateAdminSession(admin: AdminUser): AdminSession {
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  const payload = JSON.stringify({
    id: admin.id,
    role: admin.role,
    email: admin.email,
    exp: expiresAt
  });
  
  const token = typeof Buffer !== 'undefined' 
    ? Buffer.from(payload).toString('base64')
    : btoa(payload);

  return {
    token,
    user: admin,
    expiresAt
  };
}

/**
 * Validates request Bearer token or x-admin-token header
 */
export function verifyAdminToken(tokenString?: string | null): { valid: boolean; user?: { id: string; role: AdminRole; email: string } } {
  if (!tokenString) return { valid: false };

  try {
    const cleanToken = tokenString.replace(/^Bearer\s+/i, '').trim();
    const jsonStr = typeof Buffer !== 'undefined'
      ? Buffer.from(cleanToken, 'base64').toString('utf-8')
      : atob(cleanToken);
      
    const payload = JSON.parse(jsonStr);

    if (payload.exp && Date.now() > payload.exp) {
      return { valid: false };
    }

    return {
      valid: true,
      user: {
        id: payload.id,
        role: payload.role as AdminRole,
        email: payload.email
      }
    };
  } catch {
    return { valid: false };
  }
}
