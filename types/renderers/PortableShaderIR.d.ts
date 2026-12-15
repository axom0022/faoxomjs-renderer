export class PortableShaderIR {
    functions: Map<any, any>;
    stats: {
        functions: number;
        validations: number;
        optimizations: number;
        folded: number;
        eliminated: number;
        emits: number;
    };
    addFunction(name: any, definition: any): {
        name: any;
        parameters: any;
        returnType: any;
        instructions: any;
        return: any;
    };
    typeValid(type: any): boolean;
    validate(fn: any): boolean;
    optimize(name: any): any;
    fold(op: any, args: any, type: any, value: any): any;
    expression(instruction: any, backend: any): any;
    emit(name: any, backend?: string): string;
    report(): {
        functions: any[];
        stats: {
            functions: number;
            validations: number;
            optimizations: number;
            folded: number;
            eliminated: number;
            emits: number;
        };
    };
}
