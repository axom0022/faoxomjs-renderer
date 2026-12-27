export class RenderingFallbackPolicy { constructor(options?:any); define(id:string,options?:any):this; eligible(profile?:any):any[]; select(profile?:any,options?:any):any; adapt(metrics?:any,profile?:any):any; plan():any; toJSON():any; report():any; static fromJSON(data:any):RenderingFallbackPolicy; }
export function createStandardRenderingFallbackPolicy(options?:any): RenderingFallbackPolicy;
