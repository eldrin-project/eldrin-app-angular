/**
 * Angular single-spa lifecycle factory for Eldrin apps
 */

import { runMigrations } from '@eldrin-project/eldrin-app-core';
import { _setDatabaseContext } from './providers';
import type {
  CreateAppOptions,
  AppLifecycle,
  AppState,
  LifecycleProps,
} from './types';

/**
 * Creates a single-spa compatible Angular app with Eldrin integration
 *
 * This function wraps your Angular app with Eldrin's migration system
 * and provides database context to your components via injection tokens.
 *
 * @example
 * ```ts
 * // main.single-spa.ts
 * import { createApp } from '@eldrin-project/app-angular';
 * import { AppComponent } from './app/app.component';
 * import { appConfig } from './app/app.config';
 * import migrations from 'virtual:eldrin/migrations';
 *
 * const lifecycles = createApp({
 *   name: 'my-angular-app',
 *   rootComponent: AppComponent,
 *   migrations,
 *   onMigrationsComplete: (result) => {
 *     console.log(`Ran ${result.executed} migrations`);
 *   },
 * });
 *
 * // For standalone components, export the lifecycle directly
 * export const { bootstrap, mount, unmount } = lifecycles;
 * ```
 *
 * @example
 * ```ts
 * // app.config.ts - Add Eldrin providers
 * import { ApplicationConfig } from '@angular/core';
 * import { provideEldrin } from '@eldrin-project/app-angular';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideEldrin(),
 *     // ... other providers
 *   ],
 * };
 * ```
 */
export function createApp(options: CreateAppOptions): AppLifecycle {
  const {
    name,
    migrations = [],
    onMigrationsComplete,
    onMigrationError,
  } = options;

  // App state persists across mount/unmount cycles
  const state: AppState = {
    db: null,
    migrationsComplete: false,
    migrationResult: null,
  };

  /**
   * Bootstrap - runs once when app is first loaded
   * Runs migrations before the app mounts
   */
  async function bootstrap(props: LifecycleProps): Promise<void> {
    const db = props.db;

    if (!db) {
      console.warn(`[${name}] No database provided in lifecycle props`);
      state.migrationsComplete = true;
      _setDatabaseContext({
        db: null,
        migrationsComplete: true,
        migrationResult: null,
      });
      return;
    }

    state.db = db;

    // Run migrations if provided
    if (migrations.length > 0) {
      try {
        const result = await runMigrations(db, { migrations });
        state.migrationResult = result;
        state.migrationsComplete = result.success;

        // Update the shared context for providers
        _setDatabaseContext({
          db,
          migrationsComplete: result.success,
          migrationResult: result,
        });

        if (result.success) {
          onMigrationsComplete?.(result);
        } else if (result.error) {
          const error = new Error(result.error.message);
          onMigrationError?.(error);
        }
      } catch (error) {
        console.error(`[${name}] Migration failed:`, error);
        state.migrationsComplete = false;
        _setDatabaseContext({
          db,
          migrationsComplete: false,
          migrationResult: null,
        });
        onMigrationError?.(error instanceof Error ? error : new Error(String(error)));
      }
    } else {
      state.migrationsComplete = true;
      _setDatabaseContext({
        db,
        migrationsComplete: true,
        migrationResult: null,
      });
    }
  }

  /**
   * Mount - called each time the app is mounted
   * Angular apps handle their own mounting via single-spa-angular
   */
  async function mount(_props: LifecycleProps): Promise<void> {
    // Angular mounting is handled by single-spa-angular in the consuming app
    // This is a placeholder that consuming apps will override
    console.warn(
      `[${name}] Default mount called. ` +
      'You should combine this with single-spa-angular lifecycle. ' +
      'See documentation for integration examples.'
    );
  }

  /**
   * Unmount - called each time the app is unmounted
   * Angular apps handle their own unmounting via single-spa-angular
   */
  async function unmount(_props: LifecycleProps): Promise<void> {
    // Angular unmounting is handled by single-spa-angular in the consuming app
    console.warn(
      `[${name}] Default unmount called. ` +
      'You should combine this with single-spa-angular lifecycle.'
    );
  }

  return {
    bootstrap,
    mount,
    unmount,
  };
}

/**
 * Helper to combine Eldrin lifecycle with single-spa-angular lifecycle
 *
 * @example
 * ```ts
 * import { createApp, combineLifecycles } from '@eldrin-project/app-angular';
 * import { getSingleSpaExtraProviders } from 'single-spa-angular';
 * import { bootstrapApplication } from '@angular/platform-browser';
 * import { AppComponent } from './app/app.component';
 * import { appConfig } from './app/app.config';
 * import migrations from 'virtual:eldrin/migrations';
 *
 * const eldrinLifecycle = createApp({
 *   name: 'my-app',
 *   rootComponent: AppComponent,
 *   migrations,
 * });
 *
 * const angularLifecycle = singleSpaAngular({
 *   bootstrapFunction: () => bootstrapApplication(AppComponent, {
 *     providers: [
 *       ...appConfig.providers,
 *       getSingleSpaExtraProviders(),
 *     ],
 *   }),
 *   template: '<app-root />',
 * });
 *
 * export const { bootstrap, mount, unmount } = combineLifecycles(
 *   eldrinLifecycle,
 *   angularLifecycle
 * );
 * ```
 */
export function combineLifecycles(
  eldrinLifecycle: AppLifecycle,
  angularLifecycle: AppLifecycle
): AppLifecycle {
  return {
    async bootstrap(props: LifecycleProps): Promise<void> {
      // Run Eldrin bootstrap first (migrations)
      await eldrinLifecycle.bootstrap(props);
      // Then Angular bootstrap
      await angularLifecycle.bootstrap(props);
    },
    async mount(props: LifecycleProps): Promise<void> {
      // Angular handles mounting
      await angularLifecycle.mount(props);
    },
    async unmount(props: LifecycleProps): Promise<void> {
      // Angular handles unmounting
      await angularLifecycle.unmount(props);
    },
  };
}
