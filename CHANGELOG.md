# Changelog

## v15.1.0

- Reduced the optimized renderer root from roughly 674 kB gzip to under 100 kB gzip by replacing the broad engine build bridge with a focused direct-module bridge and isolating lazy renderer backends.
- Reduced the certified local 41-process median cold import from roughly 45 ms to roughly 14 ms while retaining the practical synchronous 52-export root.
- Added permanent raw/gzip root budgets, absolute startup budgets, and fair browser-bundle comparisons against Three.js 0.188.0 for WebGL, a minimal scene, and namespace usage. The Vector3-only measurement remains reported as an informational diagnostic rather than a passing claim.
- Added packed/unpacked package-footprint budgets and expanded constructor-identity gates to WebGL render targets and WebGPU direct imports.
- Moved `BlenderFidelityProfile` into the canonical Renderer source boundary so the root no longer traverses an unrelated engine renderer barrel.

## v15.0.1

- Added structural uniform recognition for engine-consumed matrices, vectors, and colors while preserving native typed-array uploads and scratch reuse.
- Preserved renderer interoperability when FaoxomJS re-exports canonical Renderer constructors but engine-internal systems provide structurally compatible objects.

## v15.0.0

Renderer 15 corrects the package boundary: `faoxomjs-renderer` is now the standalone canonical renderer, while `faoxomjs` remains the complete engine and consumes the certified renderer implementation.

### Breaking changes

- Replaced the 1,244-export engine-inclusive root with a 52-export renderer-focused root.
- Removed the runtime and peer dependency on `faoxomjs`; the published renderer is independently installable.
- Moved WebGPU to `faoxomjs-renderer/webgpu`, matching the focused WebGPU entry model used by modern renderer packages.
- Moved postprocessing composition to `faoxomjs-renderer/postprocessing`.
- Engine-only physics, modeling, audio, animation, world-runtime and tooling exports now belong exclusively to `faoxomjs`.

### Performance

- Added a self-contained, minified synchronous WebGL root with no engine import or chunk-loader overhead.
- Added permanent paired cold-import certification against Three.js 0.188.0 using fresh alternating Node processes.
- The release gate requires Renderer to beat Three.js for observed minimum, median and maximum package-root cold-import time.
- Preserved small focused entries; the packed `SafeGPUResourceRegistry` smoke bundle remains below 2 kB gzip.

### Architecture and compatibility

- Designated this repository as the canonical renderer implementation source.
- Added permanent validation that FaoxomJS consumes all 196 renderer implementation bodies exactly.
- Preserved synchronous `WebGLRenderer`, direct renderer modules, integrations, React, assets and quality entries.
- Preserved root/direct `WebGLRenderer` constructor identity.
- Added standalone runtime declaration files so consumers do not need FaoxomJS merely for renderer types.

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
