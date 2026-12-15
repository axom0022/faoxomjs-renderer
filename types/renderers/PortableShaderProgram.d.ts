export class PortableShaderProgram {
    constructor(options?: {});
    stage: any;
    workgroupSize: any;
    structs: Map<any, any>;
    resources: any[];
    entry: {
        name: any;
        parameters: any[];
        returnType: string;
        body: any[];
    };
    stats: {
        validations: number;
        wgslEmits: number;
        glslEmits: number;
    };
    addStruct(structName: any, fields: any): this;
    addResource(resourceName: any, definition: any): this;
    setEntry(definition?: {}): this;
    validateExpression(expression: any, symbols: any): void;
    validateStatements(statements: any, symbols: any): void;
    validate(): boolean;
    expression(e: any, backend: any): any;
    statements(statements: any, backend: any, indent?: string): any;
    resource(r: any, backend: any): string;
    emit(backend?: string): string;
    report(): {
        stage: any;
        structs: any[];
        resources: any[];
        entry: any;
        stats: {
            validations: number;
            wgslEmits: number;
            glslEmits: number;
        };
    };
}
