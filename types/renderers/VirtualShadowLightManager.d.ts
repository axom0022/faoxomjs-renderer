export const POINT_DIRECTIONS: number[][];
export class VirtualShadowLightManager {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    mapFactory: any;
    mapOptions: any;
    maxPagesPerFrame: number;
    maxLights: number;
    areaSamples: number;
    lights: Map<any, any>;
    frame: number;
    stats: {
        lights: number;
        views: number;
        frames: number;
        feedbackReads: number;
        requests: number;
        pagesScheduled: number;
        pagesRendered: number;
        invalidations: number;
        movementInvalidations: number;
        registerFailures: number;
    };
    register(id: any, light: any, options?: {}): {
        id: any;
        light: any;
        type: string;
        views: {
            id: string;
            descriptor: any;
            map: any;
            priority: any;
            weight: any;
        }[];
        enabled: boolean;
        priority: any;
        signature: string;
    };
    descriptors(light: any, type: any, options: any): {
        type: string;
        face: number;
        direction: number[];
        fieldOfView: number;
    }[] | {
        type: string;
        sample: number;
        direction: any;
        fieldOfView: any;
    }[] | {
        type: string;
        fieldOfView: any;
    }[] | {
        type: string;
    }[];
    synthetic(record: any, view: any): any;
    direction(light: any): Vector3;
    unregister(id: any): boolean;
    setEnabled(id: any, enabled?: boolean): this;
    updateMovement(): this;
    encodeFeedback(encoder: any, depthView: any, camera: any, options?: {}): this;
    processFeedback(options?: {}): Promise<{
        view: any;
        page: any;
    }[]>;
    count(map: any): number;
    invalidate(bounds: any, id?: any): number;
    bindings(id: any): any;
    pointViews(id: any): any;
    report(): {
        frame: number;
        maxPagesPerFrame: number;
        lights: {
            id: any;
            type: any;
            enabled: any;
            priority: any;
            views: any;
            reports: any;
        }[];
        stats: {
            lights: number;
            views: number;
            frames: number;
            feedbackReads: number;
            requests: number;
            pagesScheduled: number;
            pagesRendered: number;
            invalidations: number;
            movementInvalidations: number;
            registerFailures: number;
        };
        limitations: {
            areaLights: string;
            pointLights: string;
            translucency: string;
        };
    };
    dispose(): this;
}
import { Vector3 } from "../runtime/index.js";
