import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ['@angular/core', 'rxjs', 'single-spa-angular', 'zone.js'],
  treeshake: true,
  minify: false,
});
