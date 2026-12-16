import Engine from "faoxomjs/namespace";

import { WebGLRenderer } from "./src/renderers/WebGLRenderer.js";
import { WebGPURenderer } from "./src/renderers/WebGPURenderer.js";
import { WebGLRenderTarget } from "./src/renderers/WebGLRenderTarget.js";
import { RenderTarget } from "./src/renderers/RenderTarget.js";
import { EffectComposer } from "./src/renderers/EffectComposer.js";
import { RenderPass } from "./src/renderers/RenderPass.js";
import { PostProcessPass } from "./src/renderers/PostProcessPass.js";
import { PostProcessingComposer } from "./src/renderers/PostProcessingComposer.js";
import { WebGPUPostProcessingComposer } from "./src/renderers/WebGPUPostProcessingComposer.js";
import { RendererAssetPipeline, optimizeSceneForRenderer } from "./src/integrations/AssetPipeline.js";
import { RendererColorContract, RendererLifecycleManager } from "./src/integrations/RuntimeQuality.js";

const FXOMJS = Object.assign({}, Engine, {
    WebGLRenderer,
    WebGPURenderer,
    WebGLRenderTarget,
    RenderTarget,
    EffectComposer,
    RenderPass,
    PostProcessPass,
    PostProcessingComposer,
    WebGPUPostProcessingComposer,
    RendererAssetPipeline,
    RendererColorContract,
    RendererLifecycleManager,
    optimizeSceneForRenderer
});

if (typeof globalThis !== "undefined") globalThis.FXOMJS = FXOMJS;

export { FXOMJS };

export default FXOMJS;
