export class StokesVector {
    constructor(I?: number, Q?: number, U?: number, V?: number);
    values: Float64Array<ArrayBuffer>;
    get I(): number;
    get Q(): number;
    get U(): number;
    get V(): number;
    clamp(): this;
    degree(): number;
    linearDegree(): number;
    angle(): number;
    clone(): StokesVector;
}
export class MuellerMatrix {
    static rotation(angle: any): MuellerMatrix;
    static linearPolarizer(angle?: number, transmission?: number): MuellerMatrix;
    static dielectricReflection(cosine: any, etaIncident?: number, etaTransmit?: number): MuellerMatrix;
    constructor(values: any);
    values: Float64Array<ArrayBuffer>;
    apply(stokes: any): StokesVector;
    multiply(other: any): MuellerMatrix;
    scale(value: any): MuellerMatrix;
}
export class PolarizationSpectrum {
    constructor(wavelengths?: number[]);
    wavelengths: Float32Array<ArrayBuffer>;
    stokes: StokesVector[];
    apply(matrixOrFunction: any, referenceAngle?: number): this;
    intensity(): Float32Array<ArrayBuffer>;
    degree(): Float32Array<ArrayBuffer>;
    report(): {
        wavelengths: number[];
        intensity: number[];
        degreeOfPolarization: number[];
    };
}
export const polarizationTransportWGSL: "\nfn stokesRotate(stokes:vec4<f32>,angle:f32)->vec4<f32>{let c=cos(2.0*angle);let s=sin(2.0*angle);return vec4<f32>(stokes.x,c*stokes.y+s*stokes.z,-s*stokes.y+c*stokes.z,stokes.w);}\nfn applyMueller(matrix:array<vec4<f32>,4>,stokes:vec4<f32>)->vec4<f32>{return vec4<f32>(dot(matrix[0],stokes),dot(matrix[1],stokes),dot(matrix[2],stokes),dot(matrix[3],stokes));}\nfn dielectricReflectionMueller(cosine:f32,etaI:f32,etaT:f32)->array<vec4<f32>,4>{let sinT2=(etaI/etaT)*(etaI/etaT)*max(0.0,1.0-cosine*cosine);if(sinT2>=1.0){return array<vec4<f32>,4>(vec4<f32>(1,0,0,0),vec4<f32>(0,1,0,0),vec4<f32>(0,0,1,0),vec4<f32>(0,0,0,1));}let cosT=sqrt(1.0-sinT2);let rs=(etaI*cosine-etaT*cosT)/(etaI*cosine+etaT*cosT);let rp=(etaT*cosine-etaI*cosT)/(etaT*cosine+etaI*cosT);let Rs=rs*rs;let Rp=rp*rp;let a=.5*(Rs+Rp);let b=.5*(Rs-Rp);let c=rs*rp;return array<vec4<f32>,4>(vec4<f32>(a,b,0,0),vec4<f32>(b,a,0,0),vec4<f32>(0,0,c,0),vec4<f32>(0,0,0,c));}";
