import {
  calculateContrastRatio,
  hexToRgb,
  relativeLuminance,
  runAccessibilityAudit,
} from '../../services/accessibility/accessibilityAudit';

describe('services/accessibility/accessibilityAudit', () => {
  test('hexToRgb mengonversi hex 3 dan 6 digit', () => {
    expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb('#000')).toEqual({ r: 0, g: 0, b: 0 });
    expect(hexToRgb('#065F46')).toEqual({ r: 6, g: 95, b: 70 });
  });

  test('relativeLuminance hitam 0 dan putih 1', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#FFFFFF')).toBeCloseTo(1, 5);
  });

  test('calculateContrastRatio hitam-putih adalah 21:1', () => {
    expect(calculateContrastRatio('#000000', '#FFFFFF')).toBe(21);
  });

  test('seluruh pasangan warna utama lulus WCAG AA (minimal 4.5:1)', () => {
    const report = runAccessibilityAudit();
    const failed = report.contrastChecks.filter((check) => !check.passes);
    expect(failed).toEqual([]);
    report.contrastChecks.forEach((check) => {
      expect(check.ratio).toBeGreaterThanOrEqual(check.required);
    });
  });

  test('seluruh target sentuh otomatis memenuhi minimal 44 dp', () => {
    const report = runAccessibilityAudit();
    report.touchTargetChecks.forEach((check) => {
      expect(check.passes).toBe(true);
      expect(check.declaredMinSize).toBeGreaterThanOrEqual(44);
    });
  });

  test('audit aksesibilitas menghasilkan skor 100 tanpa kegagalan otomatis', () => {
    const report = runAccessibilityAudit();
    expect(report.failCount).toBe(0);
    expect(report.score).toBe(100);
    expect(report.manualCount).toBeGreaterThan(0);
  });
});
