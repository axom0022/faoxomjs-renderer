export class SunBeam extends DirectionalLight {
    constructor(zauaa: any, zauab: any, zauac: any, zauad: any, zauae: any);
    elevation: any;
    azimuth: any;
    sunDistance: any;
    cascadeRig: CascadedShadowMap;
    aim(zauaa: any, zauab: any): this;
    enableCascades(zauaa: any, zauab: any): CascadedShadowMap;
}
import { DirectionalLight } from "../runtime/index.js";
import { CascadedShadowMap } from "./CascadedShadowMap.js";
