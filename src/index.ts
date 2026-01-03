/**
 * @eldrin-project/app-angular
 *
 * Angular adapter for Eldrin apps providing:
 * - createApp() factory for single-spa lifecycle with migration support
 * - Injection tokens for database access and auth
 * - Provider factories for Angular DI
 *
 * @example
 * ```ts
 * // main.single-spa.ts
 * import { createApp, combineLifecycles } from '@eldrin-project/app-angular';
 * import singleSpaAngular, { getSingleSpaExtraProviders } from 'single-spa-angular';
 * import { bootstrapApplication } from '@angular/platform-browser';
 * import { AppComponent } from './app/app.component';
 * import { appConfig } from './app/app.config';
 * import migrations from 'virtual:eldrin/migrations';
 *
 * const eldrinLifecycle = createApp({
 *   name: 'my-angular-app',
 *   rootComponent: AppComponent,
 *   migrations,
 * });
 *
 * const angularLifecycle = singleSpaAngular({
 *   bootstrapFunction: () => bootstrapApplication(AppComponent, {
 *     providers: [...appConfig.providers, getSingleSpaExtraProviders()],
 *   }),
 *   template: '<app-root />',
 * });
 *
 * export const { bootstrap, mount, unmount } = combineLifecycles(
 *   eldrinLifecycle,
 *   angularLifecycle
 * );
 * ```
 *
 * @example
 * ```ts
 * // app.config.ts
 * import { ApplicationConfig } from '@angular/core';
 * import { provideEldrin } from '@eldrin-project/app-angular';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [provideEldrin()],
 * };
 * ```
 *
 * @example
 * ```ts
 * // Component using injection tokens
 * import { Component, inject } from '@angular/core';
 * import { DATABASE_TOKEN, AUTH_HEADERS_TOKEN } from '@eldrin-project/app-angular';
 *
 * @Component({
 *   selector: 'app-items',
 *   template: `<ul><li *ngFor="let item of items">{{ item.name }}</li></ul>`,
 * })
 * export class ItemsComponent {
 *   private db = inject(DATABASE_TOKEN);
 *   private authHeaders = inject(AUTH_HEADERS_TOKEN);
 *   items: any[] = [];
 *
 *   async ngOnInit() {
 *     // Use D1 database directly
 *     const result = await this.db?.prepare('SELECT * FROM items').all();
 *     this.items = result?.results ?? [];
 *
 *     // Or fetch from API with auth
 *     const response = await fetch('/api/items', { headers: this.authHeaders });
 *     this.items = await response.json();
 *   }
 * }
 * ```
 */

// Lifecycle factory
export { createApp, combineLifecycles } from './createApp';

// Injection tokens
export {
  DATABASE_TOKEN,
  DATABASE_CONTEXT_TOKEN,
  ELDRIN_GLOBAL_TOKEN,
  AUTH_HEADERS_TOKEN,
} from './tokens';

// Provider factories
export { provideEldrin, getEldrinProviders } from './providers';

// Types
export type {
  CreateAppOptions,
  LifecycleProps,
  LifecycleFn,
  AppLifecycle,
  DatabaseContext,
  EldrinGlobal,
} from './types';

// Re-export migration types from core
export type { MigrationFile, MigrationResult } from '@eldrin-project/eldrin-app-core';
