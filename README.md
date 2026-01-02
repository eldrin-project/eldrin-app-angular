# @eldrin-project/eldrin-app-angular

Angular adapter for Eldrin apps providing single-spa lifecycle and database services.

## Installation

```bash
npm install @eldrin-project/eldrin-app-angular
```

## Usage

```ts
import { createApp, combineLifecycles } from '@eldrin-project/eldrin-app-angular';
import singleSpaAngular from 'single-spa-angular';
import { AppComponent } from './app/app.component';
import migrations from 'virtual:eldrin/migrations';

const eldrinLifecycle = createApp({
  name: 'my-angular-app',
  rootComponent: AppComponent,
  migrations,
});

const angularLifecycle = singleSpaAngular({ /* ... */ });

export const { bootstrap, mount, unmount } = combineLifecycles(
  eldrinLifecycle,
  angularLifecycle
);
```

## Exports

- `createApp(options)` - Factory for Eldrin lifecycle (migrations)
- `combineLifecycles()` - Merge Eldrin + single-spa-angular lifecycles
- `provideEldrin()` - Environment providers for standalone apps
- `DATABASE_TOKEN` - Injection token for D1 database
- `AUTH_HEADERS_TOKEN` - Injection token for auth headers
