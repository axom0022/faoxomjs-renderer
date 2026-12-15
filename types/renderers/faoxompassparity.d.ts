export function createComposer(renderer: any, options: any): PostProcessingComposer | WebGPUPostProcessingComposer;
export function createPass(backend: any, name: any, options: any): any;
export function missingPasses(backend: any): string[];
export function passClass(backend: any, name: any): any;
export function passParity(): {};
export namespace passes {
    namespace bloom {
        export { BloomPass as glsl };
        export { WebGPUBloomPass as wgsl };
    }
    namespace progressivebloom {
        export { ProgressiveBloomPass as glsl };
        export { WebGPUBloomPass as wgsl };
    }
    namespace fxaa {
        export { FXAAPass as glsl };
        export { WebGPUFXAAPass as wgsl };
    }
    namespace tonemapping {
        export let glsl: any;
        export { WebGPUToneMappingPass as wgsl };
    }
    namespace vignette {
        export { VignettePass as glsl };
        export { WebGPUVignettePass as wgsl };
    }
    namespace colorgrade {
        export { ColorGradePass as glsl };
        export { WebGPUColorGradePass as wgsl };
    }
    namespace dof {
        export { BokehDepthOfFieldPass as glsl };
        export { WebGPUDepthOfFieldPass as wgsl };
    }
    namespace depthoffield {
        export { BokehDepthOfFieldPass as glsl };
        export { WebGPUDepthOfFieldPass as wgsl };
    }
    namespace motionblur {
        export { MotionBlurPass as glsl };
        export { WebGPUMotionBlurPass as wgsl };
    }
    namespace ssao {
        export { SSAOPass as glsl };
        export let wgsl: any;
    }
    namespace gtao {
        export { GTAOPass as glsl };
        let wgsl_1: any;
        export { wgsl_1 as wgsl };
    }
    namespace hbao {
        export { HBAOPass as glsl };
        let wgsl_2: any;
        export { wgsl_2 as wgsl };
    }
    namespace ssgi {
        export { SSGIPass as glsl };
        let wgsl_3: any;
        export { wgsl_3 as wgsl };
    }
    namespace ssr {
        export { SSRPass as glsl };
        let wgsl_4: any;
        export { wgsl_4 as wgsl };
    }
    namespace taa {
        export { TAAPass as glsl };
        let wgsl_5: any;
        export { wgsl_5 as wgsl };
    }
    namespace copy {
        export { PostProcessPass as glsl };
        export { WebGPUPostProcessPass as wgsl };
    }
}
export function registerPass(name: any, entry: any): any;
import { PostProcessingComposer } from "./PostProcessingComposer.js";
import { WebGPUPostProcessingComposer } from "./WebGPUPostProcessingComposer.js";
import { BloomPass } from "./BloomPass.js";
import { WebGPUBloomPass } from "./WebGPUBloomPass.js";
import { ProgressiveBloomPass } from "./ProgressiveBloomPass.js";
import { FXAAPass } from "./FXAAPass.js";
import { WebGPUFXAAPass } from "./WebGPUFXAAPass.js";
import { WebGPUToneMappingPass } from "./WebGPUToneMappingPass.js";
import { VignettePass } from "./VignettePass.js";
import { WebGPUVignettePass } from "./faoxomwgslpasses.js";
import { ColorGradePass } from "./ColorGradePass.js";
import { WebGPUColorGradePass } from "./faoxomwgslpasses.js";
import { BokehDepthOfFieldPass } from "./BokehDepthOfFieldPass.js";
import { WebGPUDepthOfFieldPass } from "./faoxomwgslpasses.js";
import { MotionBlurPass } from "./MotionBlurPass.js";
import { WebGPUMotionBlurPass } from "./faoxomwgslpasses.js";
import { SSAOPass } from "./SSAOPass.js";
import { GTAOPass } from "./GTAOPass.js";
import { HBAOPass } from "./HBAOPass.js";
import { SSGIPass } from "./SSGIPass.js";
import { SSRPass } from "./SSRPass.js";
import { TAAPass } from "./TAAPass.js";
import { PostProcessPass } from "./PostProcessPass.js";
import { WebGPUPostProcessPass } from "./WebGPUPostProcessPass.js";
