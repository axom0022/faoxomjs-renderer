export class AdvancedLightingFrameGraph {
    constructor(deviceOrRenderer: any, options?: {});
    renderer: any;
    device: any;
    pipeline: any;
    ownsPipeline: boolean;
    prefix: any;
    graph: CausalFrameGraph;
    _disposed: boolean;
    outputTexture: any;
    outputView: any;
    registration: {
        graph: any;
        resources: any;
        camera: any;
        width: number;
        height: number;
        passName: any;
    };
    stats: {
        builds: number;
        registrations: number;
        executes: number;
        presents: number;
        resets: number;
    };
    register(graph: any, resources: any, camera: any, options?: {}): any;
    build(inputs: any, camera: any, options?: {}): this;
    execute(inputs: any, camera: any, options?: {}): this;
    reset(): this;
    report(): {
        output: {
            width: any;
            height: any;
        };
        registration: {
            resources: any;
            width: number;
            height: number;
            passName: any;
        };
        graph: {
            order: any[];
            culled: any[];
            barriers: {
                resource: any;
                producer: any;
                consumer: any;
                kind: string;
                fromLayer: any;
                toLayer: any;
            }[];
            aliases: any;
            lifetimes: any;
            slots: {
                textures: number;
                buffers: number;
            };
            causes: {
                pass: any;
                causes: any;
                dependencies: {
                    producer: any;
                    resource: any;
                    kind: string;
                }[];
                hasCondition: boolean;
                hasFallback: boolean;
                decisions: any[];
            }[];
            stats: {
                evaluated: number;
                enabled: number;
                skipped: number;
                recovered: number;
                failures: number;
            };
        };
        pipeline: any;
        stats: {
            builds: number;
            registrations: number;
            executes: number;
            presents: number;
            resets: number;
        };
    };
    dispose(): this;
}
import { CausalFrameGraph } from "./CausalFrameGraph.js";
