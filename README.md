# FaoxomJS Renderer

A standalone, synchronous WebGL renderer with focused WebGPU and advanced-rendering entries. This repository is the canonical source for the renderer embedded in FaoxomJS.

## Install

```sh
npm install faoxomjs-renderer
```

FaoxomJS is not a runtime dependency. Renderer 15 packages the rendering primitives it needs and can be used independently.

## Renderer-focused root

```js
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Mesh,
  BoxGeometry,
  BasicMaterial
} from "faoxomjs-renderer";

const renderer = new WebGLRenderer();
const scene = new Scene();
const camera = new PerspectiveCamera(60, 1, 0.1, 1000);
scene.add(new Mesh(new BoxGeometry(), new BasicMaterial()));
renderer.render(scene, camera);
```

Namespace usage remains supported:

```js
import * as FaoxomJSRenderer from "faoxomjs-renderer";
```

The normal root is intentionally limited to synchronous WebGL rendering, scene primitives, cameras, renderable objects, basic materials, textures and renderer math. Physics, modeling, audio and other engine systems belong to `faoxomjs`.

## WebGPU

Like other modern rendering libraries, WebGPU has a focused entry and does not increase synchronous WebGL root startup time:

```js
import { WebGPURenderer } from "faoxomjs-renderer/webgpu";
```

## Postprocessing and direct entries

```js
import { EffectComposer } from "faoxomjs-renderer/postprocessing";
import { SafeGPUResourceRegistry } from "faoxomjs-renderer/SafeGPUResourceRegistry";
import { NeuralRadianceCache } from "faoxomjs-renderer/NeuralRadianceCache";
```

Maintained integration entries include:

```js
import * as Integrations from "faoxomjs-renderer/integrations";
import { createFaoxomReactBindings } from "faoxomjs-renderer/react";
import { RendererAssetPipeline } from "faoxomjs-renderer/assets";
import * as RuntimeQuality from "faoxomjs-renderer/quality";
```

## Relationship with FaoxomJS

- `faoxomjs-renderer` owns the canonical renderer implementation.
- `faoxomjs` consumes the exact certified renderer implementation bodies.
- FaoxomJS adds engine systems such as physics, modeling, animation, audio, world runtime and tooling.
- Renderer releases can therefore be optimized and certified independently before adoption by the engine.

## Performance certification

```sh
npm ci
npm test
```

The permanent release suite compares equivalent package-root imports in fresh alternating Node processes. Renderer must beat the pinned Three.js baseline for observed minimum, median and maximum cold-import time. It also verifies standalone installation, focused root behavior, TypeScript declarations, advanced rendering behavior and the FaoxomJS source consumer.

The browser-bundle gate compares the same esbuild configuration for both packages. Renderer must produce smaller gzip bundles for WebGL-only, minimal-scene and namespace usage. A Vector3-only result is also reported transparently as an informational diagnostic; it is not claimed as a Renderer win.

Timings are local headless startup measurements, not GPU frame-rate or physical-device claims.

## Breaking migration from v14

Renderer 14 accidentally made the renderer root an engine-wide namespace. Renderer 15 removes engine-only exports from this package. Import those capabilities from FaoxomJS instead:

```js
import { PhysicsWorld } from "faoxomjs/physics";
import { ModifierStack } from "faoxomjs/modeling";
```

WebGPU and postprocessing now use their focused entries shown above. The removed `/legacy`, `/facade` and `/full` entries remain unavailable.

## License

MIT
