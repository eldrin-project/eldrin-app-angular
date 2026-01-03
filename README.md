# @eldrin-project/eldrin-app-angular

Angular adapter for building Eldrin marketplace apps with single-spa micro-frontend architecture and Cloudflare D1 database support.

## Overview

This package is the **Angular adapter layer** in the Eldrin ecosystem:

```
┌─────────────────────────────────────────────────────────────┐
│                     Your Angular App                        │
├─────────────────────────────────────────────────────────────┤
│              @eldrin-project/eldrin-app-angular             │
│  • single-spa lifecycle management                          │
│  • Angular DI integration (InjectionTokens, providers)      │
│  • Shell communication (auth, user context)                 │
├─────────────────────────────────────────────────────────────┤
│              @eldrin-project/eldrin-app-core                │
│  • Database migrations with checksum verification           │
│  • Auth utilities (JWT, permissions)                        │
│  • Event communication                                      │
├─────────────────────────────────────────────────────────────┤
│                    Eldrin Shell                             │
│  • Micro-frontend orchestration                             │
│  • User authentication                                      │
│  • D1 database provisioning                                 │
└─────────────────────────────────────────────────────────────┘
```

## Installation

```bash
npm install @eldrin-project/eldrin-app-angular
```

**Peer dependencies:**
- `@angular/core` ^17.0.0 || ^18.0.0 || ^19.0.0 || ^20.0.0 || ^21.0.0
- `rxjs` ^7.0.0
- `single-spa-angular` ^9.0.0

## Quick Start

### 1. Configure providers (`app.config.ts`)

```ts
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideEldrin } from '@eldrin-project/eldrin-app-angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withFetch()),
    provideEldrin(),  // Registers Eldrin injection tokens
  ],
};
```

### 2. Set up single-spa entry point (`main.single-spa.ts`)

```ts
import 'zone.js';
import { NgZone } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { singleSpaAngular, getSingleSpaExtraProviders } from 'single-spa-angular';
import { createApp, combineLifecycles, type AppLifecycle } from '@eldrin-project/eldrin-app-angular';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import migrations from './migrations';  // Generated migration files

// Eldrin lifecycle - runs migrations during bootstrap
const eldrinLifecycle = createApp({
  name: 'my-angular-app',
  migrations,
  onMigrationsComplete: (result) => {
    console.log(`Executed ${result.executed} migrations`);
  },
});

// Angular single-spa lifecycle
const angularLifecycle = singleSpaAngular({
  bootstrapFunction: () => bootstrapApplication(App, {
    providers: [
      ...appConfig.providers,
      getSingleSpaExtraProviders(),
    ],
  }),
  template: '<app-root />',
  NgZone,
});

// Combine: Eldrin runs first (migrations), then Angular mounts
const lifecycles = combineLifecycles(
  eldrinLifecycle,
  angularLifecycle as AppLifecycle<any>
);

export const bootstrap = lifecycles.bootstrap;
export const mount = lifecycles.mount;
export const unmount = lifecycles.unmount;
```

### 3. Use Eldrin services in components

```ts
import { Component, inject, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import type { EldrinGlobal } from '@eldrin-project/eldrin-app-angular';

// Helper to access shell context
function getEldrinGlobal(): EldrinGlobal | null {
  return (window as any).__ELDRIN__ ?? null;
}

@Component({
  selector: 'app-items',
  template: `
    @if (loading()) {
      <p>Loading...</p>
    } @else {
      <ul>
        @for (item of items(); track item.id) {
          <li>{{ item.name }}</li>
        }
      </ul>
    }
  `,
})
export class ItemsComponent implements OnInit {
  private http = inject(HttpClient);

  items = signal<Item[]>([]);
  loading = signal(true);

  async ngOnInit() {
    const authHeaders = getEldrinGlobal()?.getAuthHeaders?.() ?? {};

    this.http.get<{ items: Item[] }>('/api/items', { headers: authHeaders })
      .subscribe({
        next: (res) => {
          this.items.set(res.items);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Failed to fetch items:', err);
          this.loading.set(false);
        },
      });
  }
}
```

## API Reference

### Lifecycle Functions

#### `createApp(options: CreateAppOptions): AppLifecycle`

Creates a single-spa lifecycle that handles database migrations during bootstrap.

```ts
interface CreateAppOptions {
  name: string;                                    // App name (for logging)
  migrations?: MigrationFile[];                    // SQL migrations to run
  onMigrationsComplete?: (result: MigrationResult) => void;
  onMigrationError?: (error: Error) => void;
}
```

#### `combineLifecycles(eldrinLifecycle, angularLifecycle): AppLifecycle`

Combines the Eldrin lifecycle with single-spa-angular's lifecycle. Eldrin's bootstrap runs first (migrations), then Angular bootstraps. Mount and unmount are delegated to Angular.

### Provider Functions

#### `provideEldrin(): EnvironmentProviders`

For standalone components. Use in `app.config.ts`:

```ts
export const appConfig: ApplicationConfig = {
  providers: [provideEldrin()],
};
```

#### `getEldrinProviders(): Provider[]`

For NgModule-based apps:

```ts
@NgModule({
  providers: [...getEldrinProviders()],
})
export class AppModule {}
```

### Injection Tokens

| Token | Type | Description |
|-------|------|-------------|
| `DATABASE_TOKEN` | `D1Database \| null` | Cloudflare D1 database instance |
| `DATABASE_CONTEXT_TOKEN` | `DatabaseContext` | Database + migration status |
| `ELDRIN_GLOBAL_TOKEN` | `EldrinGlobal \| null` | Shell context (auth, user) |
| `AUTH_HEADERS_TOKEN` | `Record<string, string>` | Authentication headers |

**Example:**

```ts
import { inject } from '@angular/core';
import { DATABASE_TOKEN, AUTH_HEADERS_TOKEN } from '@eldrin-project/eldrin-app-angular';

@Injectable({ providedIn: 'root' })
export class DataService {
  private db = inject(DATABASE_TOKEN);
  private authHeaders = inject(AUTH_HEADERS_TOKEN);

  async getItems() {
    // Direct D1 query
    const result = await this.db?.prepare('SELECT * FROM items').all();
    return result?.results ?? [];
  }

  async fetchFromApi(endpoint: string) {
    const response = await fetch(endpoint, { headers: this.authHeaders });
    return response.json();
  }
}
```

### Types

```ts
// Global context exposed by the Eldrin shell
interface EldrinGlobal {
  getAuthHeaders?: () => Record<string, string>;
  user?: {
    id: string;
    email: string;
    name?: string;
  };
}

// Database context with migration status
interface DatabaseContext {
  db: D1Database | null;
  migrationsComplete: boolean;
  migrationResult: MigrationResult | null;
}

// Single-spa lifecycle props
interface LifecycleProps {
  name: string;
  singleSpa: unknown;
  mountParcel: unknown;
  db?: D1Database;
  manifest?: { baseUrl?: string; [key: string]: unknown };
}
```

## Migration System

Migrations run automatically during the single-spa bootstrap phase, before your Angular app mounts. This ensures the database schema is ready before any components try to access data.

```ts
// migrations.ts (auto-generated)
import type { MigrationFile } from '@eldrin-project/eldrin-app-core';

const migrations: MigrationFile[] = [
  {
    name: '20240101120000-create-items.sql',
    content: 'CREATE TABLE IF NOT EXISTS items (id TEXT PRIMARY KEY, name TEXT);',
  },
];

export default migrations;
```

Migrations are tracked in the `_eldrin_migrations` table with SHA-256 checksums to prevent re-running and detect tampering.

## Shell Integration

The Eldrin shell provides:

- **Authentication**: Access tokens and auth headers via `window.__ELDRIN__.getAuthHeaders()`
- **User context**: Current user info via `window.__ELDRIN__.user`
- **Database**: D1 instance passed through single-spa props

Your app communicates with the shell through these mechanisms, and this package provides the Angular DI integration to access them cleanly.

## Related Packages

- [`@eldrin-project/eldrin-app-core`](https://www.npmjs.com/package/@eldrin-project/eldrin-app-core) - Core library (migrations, auth, events)
- [`@eldrin-project/eldrin-app-react`](https://www.npmjs.com/package/@eldrin-project/eldrin-app-react) - React adapter
- [`create-eldrin-project`](https://www.npmjs.com/package/create-eldrin-project) - Project scaffolding CLI

## License

MIT
