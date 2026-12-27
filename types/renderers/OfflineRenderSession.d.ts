export function renderHash(value: any): string;
export class CryptomatteBuffer { constructor(options?: any); add(id: string | number, weight?: number): this; resolve(): any; report(): any; }
export class EdgeAwareDenoiser { constructor(options?: any); denoise(input: any, context?: any): any; report(): any; }
export class OfflineRenderSession { width:number; height:number; tileSize:number; contributions:Map<string,any>; constructor(options?:any); jobs(samples:number,options?:any):any[]; submit(job:any,channels:any):boolean; resolve(name?:string):any; denoise(name:string,adapter:Function,context?:any):Promise<any>; toJSON():any; report():any; static fromJSON(data:any):OfflineRenderSession; }
