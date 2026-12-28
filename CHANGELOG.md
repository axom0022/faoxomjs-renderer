# Changelog

## v14.0.0

FaoxomJS Renderer 14 restores the package root as the canonical comprehensive renderer API and optimizes the package as a shared module graph.

### Breaking changes

- `faoxomjs-renderer` now exposes the broad FaoxomJS engine, renderer, and integration surface instead of the three-export v13 facade.
- Removed the `faoxomjs-renderer/legacy`, `/facade`, and `/full` entries. The comprehensive API belongs at the normal package root.
- Requires `faoxomjs ^12.8.0`.

### Added and improved

- Canonical namespace usage: `import * as FaoxomJSRenderer from "faoxomjs-renderer"`.
- Optimized ESM output with shared chunks for the root, namespaces, integrations, React, assets, quality, and direct renderer entries.
- Browser-aware source conditions keep focused direct imports tree-shakable, while Node and default imports use preoptimized output.
- Permanent validation for source/build export parity, broad-root coverage, removed entries, focused browser bundling, and constructor identity.
- Synchronized all 196 standalone renderer source bodies with FaoxomJS 12.8.0.

### Identity and compatibility

- Root and direct renderer imports share renderer constructors.
- Root engine constructors remain identical to constructors imported from `faoxomjs`.
- Direct renderer modules, namespace entries, integrations, React, assets, and quality entries remain available.

## v13.0.0

FaoxomJS Renderer 13 makes the lightweight dynamically loaded renderer facade the package default.

### Changed

- `faoxomjs-renderer` now exports only `FaoxomRenderer`, `RendererPluginRegistry`, and `defineRendererPlugin`.
- WebGL and WebGPU implementations remain dynamically unloaded until backend selection.
- The default root is permanently certified below 20 ms cold import and 3 kB initial gzip.

### Compatibility migration

The comprehensive v12 root remains available through additive compatibility entries:

```js
import * as Renderer from "faoxomjs-renderer/full";
// or
import * as Renderer from "faoxomjs-renderer/legacy";
```

Direct renderer module, namespace, integration, React, assets, and quality entries remain available.

## v12.3.0

FaoxomJS Renderer 12.3 synchronizes the standalone renderer with FaoxomJS 12.3.0.

### Added

- Lightweight `faoxomjs-renderer/facade` entry with dynamically loaded WebGL and WebGPU backends.
- Renderer plugin registry, prioritized lifecycle hooks, custom passes, capabilities, and reporting.
- Adaptive renderer runtime, dirty-frame scheduling, fallback policy, safe GPU resources, static mega-buffers, world submission execution, offline rendering, and workload coordination modules.
- TypeScript declarations and permanent cold-import validation for the facade.

### Updated

- Synchronized 196 renderer implementation bodies with FaoxomJS 12.3.0.
- Updated compiled-world cost modeling, visibility state updates, renderer diagnostics, resource management, and WebGL/WebGPU execution paths.
- Updated the `faoxomjs` peer dependency to `^12.3.0`.

### Compatibility

- Retained the existing root, namespace, full namespace, integrations, React, assets, quality, and direct renderer-module exports.
- Added the lightweight facade as an additive entry so existing imports remain valid.

## v11.0.0

FaoxomJS Renderer v11 is the coordinated renderer release for FaoxomJS 11.

### Added

- Compiled world runtime integration for WebGLRenderer and WebGPURenderer.
- Conservative WebGL query and WebGPU Hi-Z visibility evidence.
- Camera and object invalidation for reliable visibility updates.
- Multi-frame occlusion confirmation and evidence expiration.
- Persistent GPU scene updates and asynchronous visibility capture.
- Advanced lighting, neural geometry, material baking, large-world precision, dynamic probes, hybrid reconstruction, and GPU diagnostics foundations.

### Performance

- Cached flattened scene structures for unchanged worlds.
- Added constant time structural reuse checks.
- Added allocation-free preparation result reuse.
- Removed duplicate WebGL visibility processing when the renderer already owns conservative occlusion.
- Preserved automatic batching and unlimited occlusion candidates.
- Reduced the certified 1,000 box compiled frame median from 1.60 ms to 0.50 ms.
- Reduced the certified P95 frame time from 2.70 ms to 1.00 ms.

### Reliability

- Preserved conservative visibility when evidence is missing, stale, or uncertain.
- Preserved LOD transitions without popping.
- Added explicit invalidation for runtime scene changes.
- Verified 184 renderer sources against the engine compatibility mirror.
- Passed advanced correctness, TypeScript declaration checking, and package dry run validation.

### Compatibility

- Updated the FaoxomJS peer dependency to version 11.
- Retained the standalone renderer, namespace, integration, React, asset, and quality exports.
