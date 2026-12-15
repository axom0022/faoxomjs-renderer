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
}

export class RendererLifecycleManager {
  constructor(renderer: RendererLike, options?: { autoRecover?: boolean; onLost?(event: unknown): void; onRestored?(event: unknown): void });
  readonly renderer: RendererLike;
  state: "ready" | "lost" | "restored" | "failed" | "disposed";
  losses: number;
  restorations: number;
  subscribe(listener: (event: { state: string; detail: unknown }) => void): () => void;
  snapshot(): { state: string; losses: number; restorations: number; width?: number; height?: number; pixelRatio?: number; backend: "webgl" | "webgpu" };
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
