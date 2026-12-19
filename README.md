# FaoxomJS Renderer

[![Package Version](https://img.shields.io/badge/version-10.0.0-green.svg)](./package.json)
[![WebGL2](https://img.shields.io/badge/renderer-WebGL2-blue.svg)](./src/renderers/WebGLRenderer.js)
[![WebGPU](https://img.shields.io/badge/renderer-WebGPU-7b61ff.svg)](./src/renderers/WebGPURenderer.js)
[![License: MIT](https://img.shields.io/badge/license-MIT-brightgreen.svg)](./LICENSE)

> High-performance WebGL2 and WebGPU rendering for FaoxomJS.
The renderer of faoxomjs 3D library for JS|TS --by axomx (mraxomx).

FaoxomJS Renderer is the standalone rendering package for FaoxomJS. It includes WebGL and WebGPU renderers, post-processing, GPU-driven rendering, lighting, shadows, profiling, and asset-pipeline integrations.

---

## CDN Usage

Use the versioned jsDelivr modules with an import map:

```html
<script type="importmap">
{
  "imports": {
    "faoxomjs": "https://cdn.jsdelivr.net/gh/axom0022/faoxomjs@v10.0.0/esm/index.js"
  }
}
</script>

<script type="module">
  import {
    Scene,
    PerspectiveCamera,
    Mesh,
    BoxGeometry,
    PhysicalMaterial,
    DirectionalLight,
    WebGLRenderer
  } from "https://cdn.jsdelivr.net/gh/axom0022/faoxomjs-renderer@main/faoxomrenderer.js";

  const scene = new Scene();
  const camera = new PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000);
  camera.position.set(0, 2, 5);

  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  document.body.appendChild(renderer.domElement);

  const cube = new Mesh(
    new BoxGeometry(1, 1, 1),
    new PhysicalMaterial({ color: 0x0077ff })
  );
  scene.add(cube);
  scene.add(new DirectionalLight(0xffffff, 2));

  function animate() {
    requestAnimationFrame(animate);
    cube.rotation.y += 0.01;
    renderer.render(scene, camera);
  }
  animate();
</script>
```

Renderer CDN entry:

```text
https://cdn.jsdelivr.net/gh/axom0022/faoxomjs-renderer@main/faoxomrenderer.js
```

## NPM & Bundlers

Install directly from GitHub:

```bash
npm install github:axom0022/faoxomjs github:axom0022/faoxomjs-renderer
```

```js
import {
  Scene,
  PerspectiveCamera,
  Mesh,
  BoxGeometry,
  PhysicalMaterial,
  DirectionalLight,
  WebGLRenderer
} from "faoxomjs-renderer";

const scene = new Scene();
const camera = new PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000);
camera.position.set(0, 2, 5);

const renderer = new WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const cube = new Mesh(
  new BoxGeometry(1, 1, 1),
  new PhysicalMaterial({ color: 0x0077ff, roughness: 0.25 })
);
scene.add(cube);

const light = new DirectionalLight(0xffffff, 2);
light.position.set(5, 10, 7);
scene.add(light);

function animate() {
  requestAnimationFrame(animate);
  cube.rotation.y += 0.01;
  renderer.render(scene, camera);
}
animate();
```

Use `WebGPURenderer` instead of `WebGLRenderer` for the WebGPU backend.

## Modular Imports

```js
import { WebGLRenderer } from "faoxomjs-renderer/WebGLRenderer";
import { EffectComposer } from "faoxomjs-renderer/EffectComposer";
import { RendererAssetPipeline } from "faoxomjs-renderer/assets";
import { RendererLifecycleManager } from "faoxomjs-renderer/quality";
```

## Verification

```bash
npm run types:check
npm run source:verify
npm run package:check
```

---

# [OUR DISCORD SERVER](https://discord.gg/Sps39CydcZ)

# [OUR YOUTUBE CHANNEL](https://youtube.com/@axos0022)
