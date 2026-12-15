'use client';

import type { AdminBackend } from './types';
import { localBackend } from './local';
import { firebaseBackend } from './firebase';

/** "firebase" once the Firebase project is connected; anything else = browser demo mode. */
export const BACKEND_KIND: 'local' | 'firebase' =
  process.env.NEXT_PUBLIC_DATA_BACKEND === 'firebase' ? 'firebase' : 'local';

export const backend: AdminBackend = BACKEND_KIND === 'firebase' ? firebaseBackend : localBackend;

export type { AdminBackend, AdminSession } from './types';
