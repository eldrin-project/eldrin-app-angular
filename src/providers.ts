/**
 * Angular provider factories for Eldrin services
 */

import type { Provider, EnvironmentProviders } from '@angular/core';
import { makeEnvironmentProviders } from '@angular/core';
import {
  DATABASE_TOKEN,
  DATABASE_CONTEXT_TOKEN,
  ELDRIN_GLOBAL_TOKEN,
  AUTH_HEADERS_TOKEN,
} from './tokens';
import type { DatabaseContext, EldrinGlobal } from './types';

/**
 * Get the global Eldrin context from the shell
 */
function getEldrinGlobal(): EldrinGlobal | null {
  const win = window as unknown as { __ELDRIN__?: EldrinGlobal };
  return win.__ELDRIN__ ?? null;
}

/**
 * Get auth headers from the shell
 */
function getAuthHeaders(): Record<string, string> {
  const eldrin = getEldrinGlobal();
  return eldrin?.getAuthHeaders?.() ?? {};
}

/**
 * Internal state holder - set by createApp during bootstrap
 */
let _databaseContext: DatabaseContext = {
  db: null,
  migrationsComplete: false,
  migrationResult: null,
};

/**
 * Update the database context (called by createApp)
 * @internal
 */
export function _setDatabaseContext(context: DatabaseContext): void {
  _databaseContext = context;
}

/**
 * Get the current database context
 * @internal
 */
export function _getDatabaseContext(): DatabaseContext {
  return _databaseContext;
}

/**
 * Create providers for Eldrin services
 *
 * @example
 * ```ts
 * // In your app.config.ts or module
 * import { provideEldrin } from '@eldrin-project/app-angular';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideEldrin(),
 *   ],
 * };
 * ```
 */
export function provideEldrin(): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: DATABASE_TOKEN,
      useFactory: () => _databaseContext.db,
    },
    {
      provide: DATABASE_CONTEXT_TOKEN,
      useFactory: () => _databaseContext,
    },
    {
      provide: ELDRIN_GLOBAL_TOKEN,
      useFactory: getEldrinGlobal,
    },
    {
      provide: AUTH_HEADERS_TOKEN,
      useFactory: getAuthHeaders,
    },
  ]);
}

/**
 * Get individual providers array (for NgModule-based apps)
 *
 * @example
 * ```ts
 * // In your app.module.ts
 * import { getEldrinProviders } from '@eldrin-project/app-angular';
 *
 * @NgModule({
 *   providers: [...getEldrinProviders()],
 * })
 * export class AppModule {}
 * ```
 */
export function getEldrinProviders(): Provider[] {
  return [
    {
      provide: DATABASE_TOKEN,
      useFactory: () => _databaseContext.db,
    },
    {
      provide: DATABASE_CONTEXT_TOKEN,
      useFactory: () => _databaseContext,
    },
    {
      provide: ELDRIN_GLOBAL_TOKEN,
      useFactory: getEldrinGlobal,
    },
    {
      provide: AUTH_HEADERS_TOKEN,
      useFactory: getAuthHeaders,
    },
  ];
}
