export interface GLTFInventory { nodes: number; meshes: number; skinnedMeshes: number; primitives: number; materials: number; textures: number; cameras: number; lights: number; morphTargets: number; animations: number; scenes: number }
export interface GLTFCertificationExpectation extends Partial<GLTFInventory> {
  validate?(asset: unknown, inventory: GLTFInventory): boolean | string[] | Promise<boolean | string[]>;
  render?(asset: unknown, renderer: unknown, environment: Record<string, unknown>): unknown | Promise<unknown>;
}
export function inspectGLTFAsset(asset: unknown): GLTFInventory;
export class GLTFCertificationSuite {
  constructor(options?: { loader?: unknown; manager?: unknown; renderer?: unknown });
  add(name: string, source: string | object | ArrayBuffer, expected?: GLTFCertificationExpectation): this;
  load(source: string | object | ArrayBuffer): Promise<unknown>;
  run(environment?: Record<string, unknown>): Promise<{ format: "faoxom-gltf-certification-1"; environment: Record<string, unknown>; cases: Array<Record<string, unknown>>; passed: number; failed: number; ok: boolean }>;
}
