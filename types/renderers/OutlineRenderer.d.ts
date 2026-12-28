export class OutlineRenderer {
    constructor(renderer: any, options?: {});
    renderer: any;
    thresholdAngle: any;
    includeInvisible: boolean;
    deformed: boolean;
    deformedCache: WeakMap<object, any>;
    deformedRecords: Set<any>;
    material: any;
    scene: Scene;
    cache: WeakMap<object, any>;
    disposed: boolean;
    stats: {
        frames: number;
        objects: number;
        geometries: number;
    };
    geometryFor(geometry: any): any;
    collect(objects: any): any[];
    render(scene: any, camera: any, objects?: any): this;
    invalidate(geometry: any): this;
    dispose(): this;
}
import { Scene } from "../runtime/index.js";
