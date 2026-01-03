/**
 * Angular injection tokens for Eldrin services
 */

import { InjectionToken } from '@angular/core';
import type { DatabaseContext, EldrinGlobal } from './types';

/**
 * Token for D1 database instance
 * @example
 * ```ts
 * const db = inject(DATABASE_TOKEN);
 * const result = await db?.prepare('SELECT * FROM items').all();
 * ```
 */
export const DATABASE_TOKEN = new InjectionToken<D1Database | null>('ELDRIN_DATABASE');

/**
 * Token for full database context including migration status
 * @example
 * ```ts
 * const context = inject(DATABASE_CONTEXT_TOKEN);
 * if (context.migrationsComplete) {
 *   // Safe to use database
 * }
 * ```
 */
export const DATABASE_CONTEXT_TOKEN = new InjectionToken<DatabaseContext>('ELDRIN_DATABASE_CONTEXT');

/**
 * Token for the global Eldrin context from the shell
 * @example
 * ```ts
 * const eldrin = inject(ELDRIN_GLOBAL_TOKEN);
 * const user = eldrin?.getCurrentUser?.();
 * ```
 */
export const ELDRIN_GLOBAL_TOKEN = new InjectionToken<EldrinGlobal | null>('ELDRIN_GLOBAL');

/**
 * Token for authentication headers
 * @example
 * ```ts
 * const authHeaders = inject(AUTH_HEADERS_TOKEN);
 * const response = await fetch('/api/data', { headers: authHeaders });
 * ```
 */
export const AUTH_HEADERS_TOKEN = new InjectionToken<Record<string, string>>('ELDRIN_AUTH_HEADERS');
