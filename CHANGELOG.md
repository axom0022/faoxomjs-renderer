# Changelog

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
