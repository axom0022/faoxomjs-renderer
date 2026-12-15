export class CausalFrameGraph extends FrameGraph {
    causes: Map<any, any>;
    conditions: Map<any, any>;
    fallbacks: Map<any, any>;
    decisions: any[];
    context: any;
    causalstats: {
        evaluated: number;
        enabled: number;
        skipped: number;
        recovered: number;
        failures: number;
    };
    addCausalPass(name: any, options: any): this;
    evaluate(name: any, context: any): boolean;
    setContext(context: any): this;
    addCause(pass: any, cause: any): this;
    explain(pass: any): {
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
    };
    explainResource(name: any): {
        name: any;
        kind: any;
        imported: any;
        writers: any;
        readers: any;
        lifetime: {
            first: any;
            last: any;
            slot: any;
        };
    };
    decisionLog(clear: any): any[];
    clear(): this;
    report(): {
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
}
import { FrameGraph } from "./FrameGraph.js";
