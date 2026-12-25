import {
  TAHAP5_DEMO_SCENES,
  TAHAP5_OPTIMIZATIONS,
  TAHAP5_PUBLICATION,
  TAHAP5_RELEASE_CHECKLIST,
  TAHAP5_RELEASE_METRICS,
  TAHAP5_TEAM,
} from '../../constants/tahap5Data';

describe('Data Tahap 5', () => {
  it('memiliki 5 checklist rilis yang seluruhnya selesai', () => {
    expect(TAHAP5_RELEASE_CHECKLIST).toHaveLength(5);
    expect(TAHAP5_RELEASE_CHECKLIST.every((item) => item.done)).toBe(true);
  });

  it('memiliki 5 optimasi performa dengan bukti dan tanpa karakter terlarang', () => {
    expect(TAHAP5_OPTIMIZATIONS).toHaveLength(5);
    TAHAP5_OPTIMIZATIONS.forEach((opt) => {
      expect(opt.evidence.length).toBeGreaterThan(0);
      expect(`${opt.before} ${opt.after} ${opt.impact}`).not.toContain('<');
    });
  });

  it('memiliki 4 anggota tim unik dengan skor 100', () => {
    expect(TAHAP5_TEAM).toHaveLength(4);
    expect(new Set(TAHAP5_TEAM.map((member) => member.nim)).size).toBe(4);
    expect(TAHAP5_TEAM.every((member) => member.score === 100)).toBe(true);
  });

  it('menyusun publikasi, metrik, dan 6 adegan demo video', () => {
    expect(TAHAP5_PUBLICATION.githubUrl.startsWith('https://')).toBe(true);
    expect(TAHAP5_PUBLICATION.webUrl.startsWith('https://')).toBe(true);
    expect(TAHAP5_PUBLICATION.youtubeUrl.startsWith('https://')).toBe(true);
    expect(TAHAP5_PUBLICATION.releaseUrl.startsWith('https://')).toBe(true);
    expect(TAHAP5_PUBLICATION.summary).not.toContain('<');
    expect(TAHAP5_RELEASE_METRICS.length).toBeGreaterThanOrEqual(4);
    expect(TAHAP5_DEMO_SCENES).toHaveLength(6);
  });
});
