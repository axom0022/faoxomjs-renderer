# FaoxomJS Renderer

Broad WebGL and WebGPU rendering for FaoxomJS.

## Install

```sh
npm install faoxomjs-renderer faoxomjs
```

FaoxomJS Renderer 14 requires `faoxomjs ^12.8.0`.

## Canonical API

The package root is the comprehensive engine, renderer, and integration namespace:

```js
import * as FaoxomJSRenderer from "faoxomjs-renderer";

const renderer = new FaoxomJSRenderer.WebGLRenderer();
const scene = new FaoxomJSRenderer.Scene();
const camera = new FaoxomJSRenderer.PerspectiveCamera(60, 1, 0.1, 1000);
renderer.render(scene, camera);
```

Named imports are also supported:

```js
import { WebGPURenderer, Vector3, EffectComposer } from "faoxomjs-renderer";
```

The optimized package output shares chunks between its root and focused entries. Browser-aware export conditions expose source ESM so bundlers can remove unused focused modules.

## Focused entries

Direct renderer modules remain available for focused imports:

```js
import { WebGLRenderer } from "faoxomjs-renderer/WebGLRenderer";
import { SafeGPUResourceRegistry } from "faoxomjs-renderer/SafeGPUResourceRegistry";
```

Additional maintained entries:

```js
import * as Integrations from "faoxomjs-renderer/integrations";
import { createFaoxomReactBindings } from "faoxomjs-renderer/react";
import { RendererAssetPipeline } from "faoxomjs-renderer/assets";
import * as RuntimeQuality from "faoxomjs-renderer/quality";
```

`faoxomjs-renderer/legacy`, `/facade`, and `/full` were removed in v14. Use the canonical package root instead.

## Constructor identity

The optimized module graph preserves identity between root and direct renderer exports. Engine constructors exported by this package are the same constructors exported by the peer `faoxomjs` package.

## Development

```sh
npm ci
npm run build:optimized
npm test
```

The certification suite checks declarations, the engine mirror, advanced renderer behavior, broad-root parity, constructor identity, focused bundle size, and package contents.

## License

MIT
