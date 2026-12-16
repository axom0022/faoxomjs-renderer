export const RequiredPerformanceWorkloads: readonly ["large-animated-scenes", "skinning", "morph-targets", "shadow-heavy", "transparency-heavy", "texture-heavy-pbr", "post-processing", "gltf-loading", "shader-compilation", "startup", "memory", "endurance"];
export interface PerformanceSummary { samples: number; meanMs: number; medianMs: number; p95Ms: number; p99Ms: number; minMs: number; maxMs: number }
export function summarizePerformanceSamples(values: number[]): PerformanceSummary;
export interface WorkloadMemory { bytes: number; [key: string]: unknown }
export interface PerformanceWorkloadDefinition<TState = unknown> {
  setup?(environment: Record<string, unknown>): TState | Promise<TState>;
  update?(state: TState, frame: number, warmup: boolean): unknown | Promise<unknown>;
  render?(state: TState, frame: number, warmup: boolean): unknown | Promise<unknown>;
  synchronize?(state: TState): unknown | Promise<unknown>;
  capture?(state: TState): ArrayLike<number> | { pixels: ArrayLike<number> } | Promise<ArrayLike<number> | { pixels: ArrayLike<number> }>;
  memory?(state: TState): WorkloadMemory | Promise<WorkloadMemory>;
  diagnostics?(state: TState): unknown | Promise<unknown>;
  load?(state: TState, round: number): unknown | Promise<unknown>;
  parse?(state: TState, round: number): unknown | Promise<unknown>;
  decode?(state: TState, round: number): unknown | Promise<unknown>;
  upload?(state: TState, round: number): unknown | Promise<unknown>;
  compile?(state: TState, round: number): unknown | Promise<unknown>;
  initialize?(state: TState, round: number): unknown | Promise<unknown>;
  firstFrame?(state: TState, round: number): unknown | Promise<unknown>;
  operation?(state: TState, round: number): unknown | Promise<unknown>;
  dispose?(state: TState): unknown | Promise<unknown>;
}
export class PerformanceWorkloadAdapter<TState = unknown> implements PerformanceWorkloadDefinition<TState> { constructor(definition?: PerformanceWorkloadDefinition<TState>) }
export interface PerformanceCertificationOptions { warmupFrames?: number; measuredFrames?: number; rounds?: number; minimumAdvantagePercent?: number; maximumP95RegressionPercent?: number; maximumMemoryRegressionPercent?: number; parity?: { channelTolerance?: number; maximumMeanError?: number; maximumDifferentRatio?: number; minimumSSIM?: number }; requireParity?: boolean }
export class PerformanceCertificationSuite {
  constructor(options?: PerformanceCertificationOptions);
  add(name: string, faoxomjs: PerformanceWorkloadDefinition, threejs: PerformanceWorkloadDefinition, options?: PerformanceCertificationOptions): this;
  missing(): string[];
  run(environment?: Record<string, unknown>): Promise<Record<string, unknown> & { version: "v10"; ok: boolean; wins: number; losses: number; inconclusive: number }>;
}
export function createV10PerformanceSuite(adapters: Record<string, { faoxomjs: PerformanceWorkloadDefinition; threejs: PerformanceWorkloadDefinition; options?: PerformanceCertificationOptions }>, options?: PerformanceCertificationOptions): PerformanceCertificationSuite;
