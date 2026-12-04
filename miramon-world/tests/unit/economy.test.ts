// Wallet (おさいふ) vs project budget, and shop items with visible effects.
import { describe, expect, it } from 'vitest';
import { SHOP_STOCK } from '../../src/content/items';
import { MONEY_TIPS, canBuy } from '../../src/ui/screens/ShopScreen';
import { simulate, growthBonus } from '../../src/core/rules/stage01';

describe('shop', () => {
  it('every item for sale says what it changes in the game', () => {
    for (const it of SHOP_STOCK) expect(it.effect, it.id).toBeTruthy();
  });
  it('decorations say they give no advantage (no pay-to-win)', () => {
    for (const it of SHOP_STOCK.filter((x) => x.category === 'decor')) expect(it.effect).toContain('見た目だけ');
  });
  it('cannot buy beyond the wallet; money tips mention that the budget is separate', () => {
    expect(canBuy(39, 20, 2)).toBe(false);
    expect(canBuy(40, 20, 2)).toBe(true);
    expect(MONEY_TIPS.some((t) => t.includes('予算'))).toBe(true);
  });
});

describe('project budget is separate from the wallet', () => {
  it('a stage plan only uses the project budget (no wallet input at all)', () => {
    const r = simulate({ water: 'aqua', farm: 'agri', storage: 'friz', delivery: 'logi' });
    expect(r.budget).toBe(120);
    expect(r.success).toBe(true);
  });
  it('food → exp → level gives a small, capped boost (a real effect of buying food)', () => {
    expect(growthBonus('boost', 'agri', { agri: { level: 1, form: 1 } })).toBe(0);
    expect(growthBonus('boost', 'agri', { agri: { level: 3, form: 1 } })).toBeGreaterThan(0);
    expect(growthBonus('boost', 'agri', { agri: { level: 99, form: 1 } })).toBe(growthBonus('boost', 'agri', { agri: { level: 10, form: 1 } }));
  });
});
