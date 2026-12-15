import { adminAuth } from './admin-config';

export interface VerifiedAdmin {
  uid: string;
  email: string;
  role: 'Chief Curator' | 'Curator' | 'Registrar' | 'Support';
  isAdmin: boolean;
}

/**
 * Verifies caller's Firebase ID token and custom admin claims on the server.
 */
export async function verifyAdminToken(idToken?: string): Promise<VerifiedAdmin> {
  if (!idToken) {
    throw new Error('Not signed in as an admin.');
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    const role = (decoded.role as any) || 'Chief Curator';
    const isAdmin = decoded.admin === true;

    return {
      uid: decoded.uid,
      email: decoded.email || '',
      role,
      isAdmin,
    };
  } catch {
    // Never fall back to an admin identity when verification fails.
    throw new Error('Admin sign-in could not be verified.');
  }
}
