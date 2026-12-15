export * from "faoxomjs";
export * from "./renderers/index.js";
export * from "./integrations/index.js";

// Renderer package declarations take precedence over legacy engine compatibility declarations.
export { CascadedShadowMap } from "./renderers/CascadedShadowMap.js";
export { IBLShadowProbe, IBLShadowSystem } from "./renderers/IBLShadowSystem.js";
export { OutlineRenderer } from "./renderers/OutlineRenderer.js";
export { ShaderChunk, resolveShaderIncludes } from "./renderers/ShaderChunk.js";
export { WebGLRenderTarget } from "./renderers/WebGLRenderTarget.js";
export { WebGLRenderer } from "./renderers/WebGLRenderer.js";
export { WebGPURenderer } from "./renderers/WebGPURenderer.js";
