export interface AdvancedProbeResult { ok?: boolean; [key: string]: unknown }
export class AdvancedFeatureExecutionSuite {
  constructor(deviceOrRenderer: unknown, options?: Record<string, unknown>);
  add(name: string, probe: (device: unknown, environment: Record<string, unknown>) => AdvancedProbeResult | Promise<AdvancedProbeResult>): this;
  shaders(): Record<string, string>;
  compileShaders(): Promise<Record<string, { bytes: number; errors: Array<Record<string, unknown>>; warnings: Array<Record<string, unknown>> }>>;
  executeReSTIRDirect(): Promise<{ ok: boolean; radiance: number[] }>;
  executeFoveated(): Promise<{ ok: boolean; rate: number }>;
  executeVCM(): Promise<{ ok: boolean; radiance: number[] }>;
  executeNeuralCache(): Promise<{ ok: boolean; radiance: number[] }>;
  executeSpectralPathTracing(): Promise<{ ok: boolean; checksum: number; report: Record<string, unknown> }>;
  run(environment?: Record<string, unknown>): Promise<{ format: "faoxom-advanced-execution-1"; environment: Record<string, unknown>; shaders: Record<string, unknown>; probes: Record<string, AdvancedProbeResult>; startedAt: string; finishedAt: string; ok: boolean }>;
}
