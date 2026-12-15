export class HenyeyGreensteinPhase {
    constructor(anisotropy?: number);
    anisotropy: number;
    evaluate(cosine: any): number;
    sample(outgoing: any, randomA: any, randomB: any): {
        direction: number[];
        pdf: number;
        cosine: number;
    };
}
export class DensityGridVolume {
    constructor(options?: {});
    minimum: number[];
    maximum: number[];
    dimensions: any;
    density: Float32Array<ArrayBuffer>;
    sigmaA: number;
    sigmaS: number;
    sigmaT: number;
    emission: number[];
    phase: any;
    maximumDensity: number;
    majorant: number;
    index(x: any, y: any, z: any): any;
    sampleDensity(position: any): number;
    extinction(position: any): number;
    scattering(position: any): number;
    absorption(position: any): number;
    albedo(position: any): number;
}
export class ParticipatingMediaIntegrator {
    constructor(options?: {});
    maximumSteps: number;
    stats: {
        transmittanceQueries: number;
        freeFlightQueries: number;
        nullCollisions: number;
        realCollisions: number;
        scatteringEvents: number;
        absorptionEvents: number;
        stepLimit: number;
    };
    transmittance(volume: any, ray: any, distance: any, random?: () => number): number;
    sample(volume: any, ray: any, maximumDistance: any, random?: () => number): {
        type: string;
        distance: any;
        transmittance: number;
        position?: undefined;
        albedo?: undefined;
        phase?: undefined;
        emission?: undefined;
    } | {
        type: string;
        distance: number;
        position: any[];
        albedo: number;
        phase: any;
        emission: any;
        transmittance?: undefined;
    } | {
        type: string;
        distance: number;
        position: any[];
        albedo: number;
        emission: any;
        transmittance?: undefined;
        phase?: undefined;
    };
    report(): {
        maximumSteps: number;
        stats: {
            transmittanceQueries: number;
            freeFlightQueries: number;
            nullCollisions: number;
            realCollisions: number;
            scatteringEvents: number;
            absorptionEvents: number;
            stepLimit: number;
        };
        method: string;
    };
}
export const participatingMediaWGSL: "\nfn hgPhase(cosTheta: f32, anisotropy: f32) -> f32 {\n  let g=clamp(anisotropy,-0.999,0.999);let denominator=max(1.0e-6,1.0+g*g-2.0*g*cosTheta);\n  return (1.0-g*g)/(12.566370614359172*pow(denominator,1.5));\n}\nfn sampleHG(outgoing: vec3<f32>, anisotropy: f32, randomA: f32, randomB: f32) -> vec3<f32> {\n  let g=clamp(anisotropy,-0.999,0.999);var cosine=1.0-2.0*randomA;\n  if(abs(g)>1.0e-3){let ratio=(1.0-g*g)/(1.0-g+2.0*g*randomA);cosine=(1.0+g*g-ratio*ratio)/(2.0*g);}\n  let sine=sqrt(max(0.0,1.0-cosine*cosine));let phi=6.283185307179586*randomB;\n  let helper=select(vec3<f32>(1,0,0),vec3<f32>(0,1,0),abs(outgoing.x)>.9);let tangent=normalize(cross(helper,outgoing));let bitangent=cross(outgoing,tangent);\n  return normalize(tangent*(cos(phi)*sine)+bitangent*(sin(phi)*sine)+outgoing*cosine);\n}\nfn ratioTrackingUpdate(transmittance: f32, extinction: f32, majorant: f32) -> f32 { return transmittance*max(0.0,1.0-extinction/max(majorant,1.0e-8)); }\n";
