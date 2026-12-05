import {
  FROZEN_FRAME_MS,
  JANK_FRAME_MS,
  PerformanceMonitor,
  summarizeFrameDeltas,
  TARGET_FRAME_MS,
} from '../../services/performance/performanceMonitor';

describe('services/performance/performanceMonitor', () => {
  test('konstanta ambang profiling konsisten', () => {
    expect(TARGET_FRAME_MS).toBeCloseTo(16.67, 1);
    expect(JANK_FRAME_MS).toBeCloseTo(33.33, 1);
    expect(FROZEN_FRAME_MS).toBe(700);
  });

  test('summarizeFrameDeltas menghitung FPS dan skor kelancaran', () => {
    const deltas = Array.from({ length: 60 }, () => 1000 / 60);
    const summary = summarizeFrameDeltas(deltas, 1000);

    expect(summary.totalFrames).toBe(60);
    expect(summary.averageFps).toBeCloseTo(60, 0);
    expect(summary.jankFrames).toBe(0);
    expect(summary.frozenFrames).toBe(0);
    expect(summary.smoothnessScore).toBe(100);
  });

  test('summarizeFrameDeltas mendeteksi jank dan frozen frame', () => {
    const summary = summarizeFrameDeltas([16.7, 50, 800, 16.7], 900);

    expect(summary.jankFrames).toBe(2);
    expect(summary.frozenFrames).toBe(1);
    expect(summary.droppedFrameEstimate).toBeGreaterThan(40);
    expect(summary.smoothnessScore).toBeLessThan(100);
    expect(summary.minFps).toBeLessThan(2);
  });

  test('summarizeFrameDeltas menangani sampel kosong', () => {
    const summary = summarizeFrameDeltas([], 1000);
    expect(summary.totalFrames).toBe(0);
    expect(summary.averageFps).toBe(0);
    expect(summary.smoothnessScore).toBe(0);
  });

  test('recordRender dan getRenderSummary mengukur render lambat', () => {
    const monitor = new PerformanceMonitor();
    monitor.recordRender({
      componentName: 'KomponenA',
      phase: 'mount',
      actualDurationMs: 4.2,
      baseDurationMs: 5,
    });
    monitor.recordRender({
      componentName: 'KomponenB',
      phase: 'update',
      actualDurationMs: 25.5,
      baseDurationMs: 30,
    });
    monitor.recordRender({
      componentName: 'KomponenC',
      phase: 'update',
      actualDurationMs: 10,
      baseDurationMs: 12,
    });

    const summary = monitor.getRenderSummary();
    expect(summary.totalRenders).toBe(3);
    expect(summary.slowRenders).toBe(1);
    expect(summary.maxDurationMs).toBe(25.5);
    expect(summary.averageDurationMs).toBeCloseTo(13.23, 1);
    expect(monitor.getRenderProfiles()).toHaveLength(3);
  });

  test('createProfilerOnRender mencatat profil dari callback React Profiler', () => {
    const monitor = new PerformanceMonitor();
    const onRender = monitor.createProfilerOnRender('StressList');

    onRender('id', 'mount', 8.1234, 9.5678);
    const profiles = monitor.getRenderProfiles();

    expect(profiles[0].componentName).toBe('StressList');
    expect(profiles[0].actualDurationMs).toBe(8.123);
    expect(profiles[0].phase).toBe('mount');
  });

  test('measureTask mengukur durasi task sinkron dan asinkron', async () => {
    const monitor = new PerformanceMonitor();
    const syncTask = await monitor.measureTask('task-sinkron', () => 42);
    expect(syncTask.result).toBe(42);
    expect(syncTask.sample.withinBudget).toBe(true);
    expect(syncTask.sample.budgetMs).toBe(16.7);

    const asyncTask = await monitor.measureTask('task-asinkron', async () => 'selesai');
    expect(asyncTask.result).toBe('selesai');
    expect(monitor.getCpuSamples()).toHaveLength(2);
  });

  test('readMemorySnapshot mengembalikan status yang dapat diinterpretasikan', () => {
    const monitor = new PerformanceMonitor();
    const snapshot = monitor.readMemorySnapshot();
    expect(typeof snapshot.available).toBe('boolean');
    expect(snapshot.sampledAt).toBeTruthy();
    expect(snapshot.note.length).toBeGreaterThan(10);
  });

  test('reset membersihkan seluruh hasil profiling', () => {
    const monitor = new PerformanceMonitor();
    monitor.recordRender({
      componentName: 'X',
      phase: 'mount',
      actualDurationMs: 1,
      baseDurationMs: 1,
    });
    monitor.reset();

    expect(monitor.getRenderSummary().totalRenders).toBe(0);
    expect(monitor.getCpuSamples()).toHaveLength(0);
    expect(monitor.getLatestFrameSummary()).toBeNull();
  });
});
