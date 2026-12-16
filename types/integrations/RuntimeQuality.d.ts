export interface RendererLike {
  canvas?: HTMLCanvasElement;
  device?: { lost?: Promise<unknown> };
  width?: number;
  height?: number;
  pixelRatio?: number;
  outputColorSpace?: string;
  toneMapping?: string | number;
  exposure?: number;
  invalidateGpuState?(): unknown;
  recover?(): Promise<unknown>;
  purge?(scene: unknown): unknown;
}
export interface RecoveryResourceResult { key: unknown; ok: boolean; value?: unknown; error?: string }
export interface RecoveryResult { ok: boolean; resources?: RecoveryResourceResult[]; scenes?: number; error?: string }
export class RecoveryResourceRegistry {
  readonly entries: Map<unknown, { restore: (renderer: RendererLike, cause: unknown) => unknown | Promise<unknown>; dispose?: () => void }>;
  readonly scenes: Set<unknown>;
  register(key: unknown, restore: (renderer: RendererLike, cause: unknown) => unknown | Promise<unknown>, dispose?: () => void): this;
  unregister(key: unknown, dispose?: boolean): this;
  registerScene(scene: unknown): this;
  markSceneDirty(scene: unknown): void;
  restore(renderer: RendererLike, cause?: unknown): Promise<RecoveryResult>;
  dispose(): void;
}
export interface RendererLifecycleOptions {
  autoRecover?: boolean;
  scene?: unknown;
  registry?: RecoveryResourceRegistry;
  disposeRegistry?: boolean;
  recreateRenderer?(renderer: RendererLike, cause: unknown): RendererLike | Promise<RendererLike>;
  onLost?(event: unknown): void;
  onRestored?(result: RecoveryResult): void;
  onRecoveryFailed?(error: unknown): void;
}
export class RendererLifecycleManager {
  constructor(renderer: RendererLike, options?: RendererLifecycleOptions);
  renderer: RendererLike;
  readonly registry: RecoveryResourceRegistry;
  state: "ready" | "lost" | "recovering" | "restored" | "failed" | "disposed";
  losses: number;
  restorations: number;
  lastRecovery: RecoveryResult | null;
  recoveryPromise: Promise<RecoveryResult> | null;
  registerScene(scene: unknown): this;
  registerResource(key: unknown, restore: (renderer: RendererLike, cause: unknown) => unknown | Promise<unknown>, dispose?: () => void): this;
  recover(cause?: unknown): Promise<RecoveryResult>;
  subscribe(listener: (event: { state: string; detail: unknown }) => void): () => void;
  snapshot(): { state: string; losses: number; restorations: number; width?: number; height?: number; pixelRatio?: number; backend: "webgl" | "webgpu"; lastRecovery: RecoveryResult | null };
  dispose(): void;
}
export class RendererColorContract {
  constructor(options?: { outputColorSpace?: string; workingColorSpace?: string; toneMapping?: string | number; exposure?: number });
  outputColorSpace: string;
  workingColorSpace: string;
  toneMapping: string | number;
  exposure: number;
  apply<T extends RendererLike>(renderer: T): T;
  texture<T extends { colorSpace?: string; flipY?: boolean; needsUpdate?: boolean }>(texture: T, role: "color" | "emissive" | "environment" | "normal" | "roughness" | "metalness" | "occlusion" | "data"): T;
  validate(renderer: RendererLike): { ok: boolean; mismatches: string[] };
}
export interface CertificationProbeResult { ok?: boolean; [key: string]: unknown }
export interface CertificationReport {
  format: "faoxom-renderer-certification-1";
  environment: Record<string, unknown>;
  startedAt: string;
  finishedAt: string;
  probes: Array<{ name: string; ok: boolean; durationMs: number; evidence?: unknown; error?: string; requirements: Record<string, unknown> }>;
  passed: number;
  failed: number;
  ok: boolean;
}
export class RendererFeatureCertification {
  constructor(options?: Record<string, unknown>);
  add(name: string, probe: (environment: Record<string, unknown>) => CertificationProbeResult | Promise<CertificationProbeResult>, requirements?: Record<string, unknown>): this;
  run(environment?: Record<string, unknown>): Promise<CertificationReport>;
  static pixelEvidence(pixels: ArrayLike<number>, minimumNonBlackPixels?: number, threshold?: number): { ok: boolean; nonBlackPixels: number; coverage: number; meanRGB: number; min: number; max: number };
}
