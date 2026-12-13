// v4.1 F: real company cards follow COMPANY_REVIEW.json (official business pages, check date, notices) and stay
// completely separate from the fictional investment practice.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { COMPANY_CARDS } from '../../src/content/pack';

const DOMAINS: Record<string, string> = { kubota: 'www.kubota.co.jp', nichirei_logi: 'www.nichirei.co.jp', metawater: 'www.metawater.co.jp', ebara: 'www.ebara.com', kurita: 'www.kurita-water.com', toshiba: 'www.global.toshiba', omron_ss: 'socialsolution.omron.com' };

describe('v4.1 real company cards', () => {
  it('7 companies, official https source on the company domain, check date, notices', () => {
    expect(COMPANY_CARDS.map((c) => c.id).sort()).toEqual(Object.keys(DOMAINS).sort());
    for (const c of COMPANY_CARDS) {
      const u = new URL(c.sourceUrl);
      expect(u.protocol).toBe('https:');
      expect(u.host).toBe(DOMAINS[c.id]);
      expect(c.sourceChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(c.notice).toContain('協賛・推奨ではありません');
      expect(c.notice).toContain('投資の対象ではありません');
    }
  });
  it('philosophy text is not marked verified (separate check still needed) and is not shown as a comparison', () => {
    for (const c of COMPANY_CARDS) expect(c.corporatePhilosophyVerified).toBe(false);
    const zukan = readFileSync('src/ui/screens/ZukanScreen.tsx', 'utf8');
    expect(zukan.includes('philosophySummary')).toBe(false);
  });
  it('no real company name appears in the fictional investment data or the practice journey', () => {
    const texts = ['src/data/pack/investment.json', 'src/content/prelearn.ts', 'src/ui/screens/InvestScreen.tsx', 'src/ui/screens/PrelearnScreen.tsx', 'public/worksheet.html'].map((f) => readFileSync(f, 'utf8')).join('\n');
    for (const c of COMPANY_CARDS) {
      const short = c.displayName.replace(/株式会社|グループ/g, '').trim();
      expect(texts.includes(short), short).toBe(false);
    }
  });
});
