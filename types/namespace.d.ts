import * as Engine from "faoxomjs";
import * as Renderer from "./index.js";

type CompactRenderer = Pick<typeof Renderer,
  | "WebGLRenderer"
  | "WebGPURenderer"
  | "WebGLRenderTarget"
  | "RenderTarget"
  | "EffectComposer"
  | "RenderPass"
  | "PostProcessPass"
  | "PostProcessingComposer"
  | "WebGPUPostProcessingComposer"
  | "RendererAssetPipeline"
  | "RendererColorContract"
  | "RendererLifecycleManager"
  | "optimizeSceneForRenderer"
>;

declare const FXOMJS: typeof Engine & CompactRenderer;

export { FXOMJS };
export default FXOMJS;
