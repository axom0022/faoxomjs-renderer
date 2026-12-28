import { Object3D, Line } from "./core.js";
import { Material } from "./materials.js";
import { Texture } from "./textures.js";
export const ACESFilmicToneMapping: number;
export const ReinhardToneMapping: number;
export const AdditiveBlending: number;
export const MultiplyBlending: number;
export const NormalBlending: number;
export const SubtractiveBlending: number;
export const BackSide: number;
export const DoubleSide: number;
export const FrontSide: number;
export const SRGBColorSpace: string;
export class CubeTexture extends Texture { constructor(images?: any[]); }
export class DepthTexture extends Texture { constructor(width?: number, height?: number, type?: any); }
export class LineLoop extends Line {}
export class LineMaterial extends Material { constructor(parameters?: any); }
export class LOD extends Object3D { levels: any[]; addLevel(object: Object3D, distance?: number): this; update(camera: any): this; }
export class Sprite extends Object3D { faceCamera(camera: any): this; }
