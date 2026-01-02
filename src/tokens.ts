/**
 * Angular injection tokens for Eldrin services
 */

import { InjectionToken } from '@angular/core';
import type { DatabaseContext, EldrinGlobal } from './types';

/**
 * Injection token for the D1 database instance
 *
 * @example
 * ```ts
 * import { Component, inject } from '@angular/core';
 * import { DATABASE_TOKEN } from '@eldrin-project/app-angular';
 *
 * @Component({ ... })
 * export class MyComponent {
 *   private db = inject(DATABASE_TOKEN);
 *
 *   async loadData() {
 *     const result = await this.db?.prepare('SELECT * FROM items').all();
 *   }
 * }
 * ```
 */
export const DATABASE_TOKEN = new InjectionToken<D1Database | null>('ELDRIN_DATABASE');

/**
 * Injection token for the full database context
 *
 * @example
 * ```ts
 * import { Component, inject } from '@angular/core';
 * import { DATABASE_CONTEXT_TOKEN } from '@eldrin-project/app-angular';
 *
 * @Component({ ... })
 * export class MyComponent {
 *   private dbContext = inject(DATABASE_CONTEXT_TOKEN);
 *
 *   get isReady() {
 *     return this.dbContext.migrationsComplete;
 *   }
 * }
 * ```
 */
export const DATABASE_CONTEXT_TOKEN = new InjectionToken<DatabaseContext>('ELDRIN_DATABASE_CONTEXT');

/**
 * Injection token for the Eldrin global context from the shell
 *
 * @example
 * ```ts
 * import { Component, inject } from '@angular/core';
 * import { ELDRIN_GLOBAL_TOKEN } from '@eldrin-project/app-angular';
 *
 * @Component({ ... })
 * export class MyComponent {
 *   private eldrin = inject(ELDRIN_GLOBAL_TOKEN);
 *
 *   getAuthHeaders() {
 *     return this.eldrin?.getAuthHeaders?.() ?? {};
 *   }
 * }
 * ```
 */
export const ELDRIN_GLOBAL_TOKEN = new InjectionToken<EldrinGlobal | null>('ELDRIN_GLOBAL');

/**
 * Injection token for auth headers
 */
export const AUTH_HEADERS_TOKEN = new InjectionToken<Record<string, string>>('ELDRIN_AUTH_HEADERS');
