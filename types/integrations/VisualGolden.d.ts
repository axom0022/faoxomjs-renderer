export interface GoldenCapture { pixels: Uint8Array; width: number; height: number }
export interface GoldenComparison { ok: boolean; reason?: string; maximumError?: number; meanError?: number; differentChannels?: number; differentRatio?: number }
export interface GoldenExpected { pixels?: ArrayLike<number>; sha256?: string; channelTolerance?: number; maximumDifferentRatio?: number; maximumMeanError?: number }
export function compareGoldenPixels(actual: ArrayLike<number>, expected: ArrayLike<number>, options?: GoldenExpected): GoldenComparison;
export function visualPixelMetrics(pixels: ArrayLike<number>, options?: { threshold?: number }): { pixels: number; nonBlackPixels: number; coverage: number; meanRGB: number; meanRGBA: number[]; min: number; max: number };
export class VisualGoldenSuite {
  constructor(options?: { threshold?: number });
  add(name: string, render: (environment: Record<string, unknown>, suite: VisualGoldenSuite) => unknown | Promise<unknown>, expected?: GoldenExpected): this;
  capture(renderer: unknown, width?: number, height?: number): GoldenCapture;
  run(environment?: Record<string, unknown>): Promise<{ format: "faoxom-visual-golden-1"; environment: Record<string, unknown>; cases: Array<Record<string, unknown>>; passed: number; failed: number; ok: boolean }>;
}
