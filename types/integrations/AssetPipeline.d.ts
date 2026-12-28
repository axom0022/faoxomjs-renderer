import type { Object3D, LoadingManager } from "../runtime/index.js";

export interface SceneOptimizationOptions {
  deduplicateGeometry?: boolean;
  deduplicateMaterials?: boolean;
  markStatic?: boolean;
  freezeRoot?: boolean;
  instantiate?: boolean | { minimumCount?: number; usage?: "static" | "dynamic" | "stream"; frustumCulled?: boolean; retainSources?: boolean; canInstance?(object: Object3D): boolean };
  pruneAttributes?: boolean;
  keepAttributes?: string[];
}

export interface SceneOptimizationReport {
  meshes: number;
  geometriesDeduplicated: number;
  materialsDeduplicated: number;
  staticMeshes: number;
  instancingGroups: Array<{ key: string; count: number; objects: Object3D[] }>;
  attributesPruned?: number;
  instancing?: { groups: number; sourceMeshes: number; instances: number; skipped: number };
}

export interface AssetLoadOptions {
  cache?: boolean;
  reload?: boolean;
  signal?: AbortSignal;
  optimize?: SceneOptimizationOptions;
  onProgress?: (event: ProgressEvent) => void;
}

export interface RendererAssetResult<TAsset = unknown> {
  asset: TAsset;
  scene: Object3D;
  optimization: SceneOptimizationReport;
  url: string;
}

export interface RendererAssetPipelineOptions {
  loader?: { loadAsync?(url: string, onProgress?: (event: ProgressEvent) => void): Promise<unknown>; load?(url: string, onLoad?: (asset: unknown) => void, onProgress?: (event: ProgressEvent) => void): Promise<unknown> | unknown };
  manager?: LoadingManager;
  maxConcurrency?: number;
  optimize?: SceneOptimizationOptions;
  transforms?: Array<(scene: Object3D, asset: unknown, options: AssetLoadOptions) => Object3D | void | Promise<Object3D | void>>;
}

export class RendererAssetPipeline {
  constructor(options?: RendererAssetPipelineOptions);
  readonly cache: Map<string, RendererAssetResult>;
  readonly pending: Map<string, Promise<RendererAssetResult>>;
  readonly metrics: { requested: number; loaded: number; cacheHits: number; failed: number; bytes: number };
  use(transform: (scene: Object3D, asset: unknown, options: AssetLoadOptions) => Object3D | void | Promise<Object3D | void>): this;
  load<TAsset = unknown>(url: string, options?: AssetLoadOptions): Promise<RendererAssetResult<TAsset>>;
  preload(urls: string[], options?: AssetLoadOptions): Promise<RendererAssetResult[]>;
  evict(url: string, dispose?: boolean): RendererAssetResult | undefined;
  clear(dispose?: boolean): void;
}

export function geometrySignature(geometry: unknown): string;
export function materialSignature(material: unknown): string;
export function optimizeSceneForRenderer(scene: Object3D, options?: SceneOptimizationOptions): SceneOptimizationReport;
export function instantiateSceneGroups(scene: Object3D, report?: SceneOptimizationReport, options?: { minimumCount?: number; usage?: "static" | "dynamic" | "stream"; frustumCulled?: boolean; retainSources?: boolean; canInstance?(object: Object3D): boolean }): { groups: number; sourceMeshes: number; instances: number; skipped: number };
export function pruneGeometryAttributes(scene: Object3D, keepAttributes?: string[]): number;
