export interface ReliabilityOptions {
  frames?: number; durationMs?: number; batchSize?: number; sampleEvery?: number; warmup?: number; contextLossEvery?: number; restoreDelayMs?: number; synchronize?: boolean; stopOnError?: boolean;
  onFrame?(frame: number, runner: LongDurationReliabilityRunner): void | Promise<void>;
}
export interface ReliabilityReport {
  format: "faoxom-long-duration-reliability-1"; ok: boolean; frames: number; durationMs: number;
  frameTime: { mean: number; p50: number; p95: number; p99: number; max: number };
  memorySamples: Array<{ frame: number; bytes: number }>; bytesPerFrameSlope: number | null;
  renderSamples: Array<{ frame: number; calls: number | null; triangles: number | null }>;
  contextLosses: number; contextRestorations: number; errors: Array<{ frame: number; error: string }>; cancelled: boolean;
}
export class LongDurationReliabilityRunner {
  constructor(renderer: { render(scene: unknown, camera: unknown): unknown; [key: string]: unknown }, scene: unknown, camera: unknown, options?: ReliabilityOptions);
  cancelled: boolean;
  cancel(): void;
  run(options?: ReliabilityOptions): Promise<ReliabilityReport>;
}
