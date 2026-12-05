import { Platform } from 'react-native';

/**
 * PerformanceMonitor — Instrumentasi Profiling IHSANKU Tahap 4
 * Mengukur frame rate (requestAnimationFrame), durasi render komponen (React Profiler),
 * durasi task CPU (performance.now), dan snapshot memori JS bila runtime mendukung.
 * Catatan: metrik memori native & baterai tetap divalidasi melalui Android Studio Profiler /
 * adb dumpsys; modul ini menyediakan metrik JS yang dapat direproduksi di dalam aplikasi.
 */

export const TARGET_FRAME_MS = 1000 / 60;
export const JANK_FRAME_MS = TARGET_FRAME_MS * 2;
export const FROZEN_FRAME_MS = 700;
export const RENDER_BUDGET_MS = 16.7;

export interface FrameRateSummary {
  durationMs: number;
  totalFrames: number;
  averageFps: number;
  minFps: number;
  jankFrames: number;
  frozenFrames: number;
  droppedFrameEstimate: number;
  smoothnessScore: number;
  sampledAt: string;
}

export interface RenderProfileRecord {
  componentName: string;
  phase: 'mount' | 'update' | 'nested-update';
  actualDurationMs: number;
  baseDurationMs: number;
  recordedAt: string;
}

export interface RenderProfileSummary {
  totalRenders: number;
  slowRenders: number;
  averageDurationMs: number;
  maxDurationMs: number;
  lastPhase: string;
}

export interface MemorySnapshot {
  available: boolean;
  usedJsHeapMb: number | null;
  totalJsHeapMb: number | null;
  note: string;
  sampledAt: string;
}

export interface CpuTaskSample {
  label: string;
  durationMs: number;
  budgetMs: number;
  withinBudget: boolean;
  measuredAt: string;
}

export interface FrameRateSampleOptions {
  durationMs?: number;
  onProgress?: (elapsedMs: number, frames: number) => void;
}

interface HeapMemoryLike {
  usedJSHeapSize?: number;
  totalJSHeapSize?: number;
  jsHeapSizeLimit?: number;
}

const nowMs = (): number => {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
};

const requestFrame = (cb: (timestamp: number) => void): number => {
  if (typeof requestAnimationFrame === 'function') {
    return requestAnimationFrame(cb) as unknown as number;
  }
  return setTimeout(() => cb(nowMs()), 16) as unknown as number;
};

const cancelFrame = (handle: number): void => {
  if (typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(handle);
    return;
  }
  clearTimeout(handle as unknown as ReturnType<typeof setTimeout>);
};

const round = (value: number, digits = 2): number => {
  const factor = Math.pow(10, digits);
  return Math.round(value * factor) / factor;
};

export const summarizeFrameDeltas = (deltasMs: number[], durationMs: number): FrameRateSummary => {
  const validDeltas = deltasMs.filter((delta) => Number.isFinite(delta) && delta > 0);
  const totalFrames = validDeltas.length;

  if (totalFrames === 0) {
    return {
      durationMs: round(durationMs, 0),
      totalFrames: 0,
      averageFps: 0,
      minFps: 0,
      jankFrames: 0,
      frozenFrames: 0,
      droppedFrameEstimate: 0,
      smoothnessScore: 0,
      sampledAt: new Date().toISOString(),
    };
  }

  const totalTime = validDeltas.reduce((sum, delta) => sum + delta, 0);
  const averageFps = totalTime > 0 ? (totalFrames / totalTime) * 1000 : 0;
  const slowestDelta = Math.max(...validDeltas);
  const minFps = slowestDelta > 0 ? 1000 / slowestDelta : 0;
  const jankFrames = validDeltas.filter((delta) => delta > JANK_FRAME_MS).length;
  const frozenFrames = validDeltas.filter((delta) => delta > FROZEN_FRAME_MS).length;
  const droppedFrameEstimate = validDeltas.reduce((sum, delta) => {
    return sum + Math.max(0, Math.round(delta / TARGET_FRAME_MS) - 1);
  }, 0);

  const jankRatio = jankFrames / totalFrames;
  const smoothnessScore = Math.max(
    0,
    Math.min(100, Math.round(100 - jankRatio * 120 - frozenFrames * 5))
  );

  return {
    durationMs: round(durationMs, 0),
    totalFrames,
    averageFps: round(averageFps, 1),
    minFps: round(minFps, 1),
    jankFrames,
    frozenFrames,
    droppedFrameEstimate,
    smoothnessScore,
    sampledAt: new Date().toISOString(),
  };
};

export class FrameRateSampler {
  private running = false;

  private rafHandle: number | null = null;

  async sample(options: FrameRateSampleOptions = {}): Promise<FrameRateSummary> {
    const durationMs = Math.max(1000, options.durationMs ?? 10000);
    const deltas: number[] = [];
    let lastTimestamp: number | null = null;
    const startedAt = nowMs();

    this.running = true;

    return new Promise<FrameRateSummary>((resolve) => {
      const step = (timestamp: number) => {
        if (!this.running) {
          resolve(summarizeFrameDeltas(deltas, nowMs() - startedAt));
          return;
        }

        if (lastTimestamp !== null) {
          deltas.push(timestamp - lastTimestamp);
        }
        lastTimestamp = timestamp;

        const elapsed = nowMs() - startedAt;
        if (options.onProgress) {
          options.onProgress(Math.min(elapsed, durationMs), deltas.length);
        }

        if (elapsed >= durationMs) {
          this.running = false;
          this.rafHandle = null;
          resolve(summarizeFrameDeltas(deltas, elapsed));
          return;
        }

        this.rafHandle = requestFrame(step);
      };

      this.rafHandle = requestFrame(step);
    });
  }

  stop(): void {
    this.running = false;
    if (this.rafHandle !== null) {
      cancelFrame(this.rafHandle);
      this.rafHandle = null;
    }
  }

  isRunning(): boolean {
    return this.running;
  }
}

export class PerformanceMonitor {
  private renderProfiles: RenderProfileRecord[] = [];

  private cpuSamples: CpuTaskSample[] = [];

  private activeSampler: FrameRateSampler | null = null;

  private latestFrameSummary: FrameRateSummary | null = null;

  sampleFrameRate(options: FrameRateSampleOptions = {}): Promise<FrameRateSummary> {
    if (this.activeSampler && this.activeSampler.isRunning()) {
      this.activeSampler.stop();
    }
    this.activeSampler = new FrameRateSampler();
    return this.activeSampler.sample(options).then((summary) => {
      this.latestFrameSummary = summary;
      this.activeSampler = null;
      return summary;
    });
  }

  stopFrameSampling(): void {
    if (this.activeSampler) {
      this.activeSampler.stop();
      this.activeSampler = null;
    }
  }

  getLatestFrameSummary(): FrameRateSummary | null {
    return this.latestFrameSummary;
  }

  recordRender(record: Omit<RenderProfileRecord, 'recordedAt'>): void {
    this.renderProfiles = [
      {
        ...record,
        actualDurationMs: round(record.actualDurationMs, 3),
        baseDurationMs: round(record.baseDurationMs, 3),
        recordedAt: new Date().toISOString(),
      },
      ...this.renderProfiles,
    ].slice(0, 100);
  }

  createProfilerOnRender(componentName: string) {
    return (
      _id: string,
      phase: 'mount' | 'update' | 'nested-update',
      actualDurationMs: number,
      baseDurationMs: number
    ): void => {
      this.recordRender({ componentName, phase, actualDurationMs, baseDurationMs });
    };
  }

  getRenderSummary(): RenderProfileSummary {
    if (this.renderProfiles.length === 0) {
      return {
        totalRenders: 0,
        slowRenders: 0,
        averageDurationMs: 0,
        maxDurationMs: 0,
        lastPhase: '-',
      };
    }

    const durations = this.renderProfiles.map((profile) => profile.actualDurationMs);
    const total = durations.reduce((sum, value) => sum + value, 0);

    return {
      totalRenders: this.renderProfiles.length,
      slowRenders: durations.filter((value) => value > RENDER_BUDGET_MS).length,
      averageDurationMs: round(total / durations.length, 2),
      maxDurationMs: round(Math.max(...durations), 2),
      lastPhase: this.renderProfiles[0].phase,
    };
  }

  getRenderProfiles(): RenderProfileRecord[] {
    return [...this.renderProfiles];
  }

  async measureTask<T>(
    label: string,
    task: () => T | Promise<T>,
    budgetMs = RENDER_BUDGET_MS
  ): Promise<{ result: T; sample: CpuTaskSample }> {
    const startedAt = nowMs();
    const result = await task();
    const durationMs = round(nowMs() - startedAt, 2);
    const sample: CpuTaskSample = {
      label,
      durationMs,
      budgetMs,
      withinBudget: durationMs <= budgetMs,
      measuredAt: new Date().toISOString(),
    };
    this.cpuSamples = [sample, ...this.cpuSamples].slice(0, 50);
    return { result, sample };
  }

  getCpuSamples(): CpuTaskSample[] {
    return [...this.cpuSamples];
  }

  readMemorySnapshot(): MemorySnapshot {
    const perf = typeof performance !== 'undefined' ? (performance as Performance & { memory?: HeapMemoryLike }) : undefined;
    const memory = perf?.memory;

    if (!memory || typeof memory.usedJSHeapSize !== 'number') {
      return {
        available: false,
        usedJsHeapMb: null,
        totalJsHeapMb: null,
        note: `Metrik heap JS tidak diekspos pada runtime ${Platform.OS} (Hermes). Gunakan Android Studio Memory Profiler / Xcode Instruments untuk pengukuran native.`,
        sampledAt: new Date().toISOString(),
      };
    }

    return {
      available: true,
      usedJsHeapMb: round(memory.usedJSHeapSize / (1024 * 1024), 2),
      totalJsHeapMb:
        typeof memory.totalJSHeapSize === 'number'
          ? round(memory.totalJSHeapSize / (1024 * 1024), 2)
          : null,
      note: 'Metrik berasal dari performance.memory (V8/WebView).',
      sampledAt: new Date().toISOString(),
    };
  }

  reset(): void {
    this.renderProfiles = [];
    this.cpuSamples = [];
    this.latestFrameSummary = null;
  }
}

export const performanceMonitor = new PerformanceMonitor();
