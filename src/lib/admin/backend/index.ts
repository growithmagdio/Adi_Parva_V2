'use client';

import type { AdminBackend } from './types';
import { localBackend } from './local';
import { firebaseBackend } from './firebase';

/** Firebase is live. Set NEXT_PUBLIC_DATA_BACKEND=local only to run the browser-only demo. */
export const BACKEND_KIND: 'local' | 'firebase' =
  process.env.NEXT_PUBLIC_DATA_BACKEND === 'local' ? 'local' : 'firebase';

export const backend: AdminBackend = BACKEND_KIND === 'firebase' ? firebaseBackend : localBackend;

export type { AdminBackend, AdminSession } from './types';
