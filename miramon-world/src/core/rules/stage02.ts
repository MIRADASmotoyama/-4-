// Stage 02 (Aqua Valley) — safe water supply model. Fictional educational model.
export const STAGE02 = {
  population: 100,
  budget: 120,
  targets: { delivered: 90, environment: 80 },
  springClean: 40,
  riverDirty: 120,
  baseLeak: 0.25,
  slots: {
    purifier: [
      { id: 'aqua', cost: 25, capacity: 100, ecoDelta: 0 },
      { id: 'tech', cost: 30, capacity: 80, ecoDelta: 0 },
      { id: 'cure', cost: 20, capacity: 60, ecoDelta: 2 },
    ],
    pipe: [
      { id: 'gear', cost: 25, leak: 0.05, ecoDelta: -2 },
      { id: 'logi', cost: 20, leak: 0.1, ecoDelta: -1 },
    ],
    monitor: [
      { id: 'link', cost: 20, leakCut: 0.05, ecoDelta: 0 },
      { id: 'dro', cost: 20, leakCut: 0.04, ecoDelta: 0 },
    ],
  },
  routes: {
    A: { label: '森をぬける近道', cost: 15, ecoDelta: -15 },
    B: { label: '川ぞいの遠回り', cost: 30, ecoDelta: -3 },
  },
};

export type S2Slot = 'purifier' | 'pipe' | 'monitor';
export interface S2Plan { purifier?: string; pipe?: string; monitor?: string; route: 'A' | 'B' }

export function simulate02(plan: S2Plan) {
  const p = STAGE02.slots.purifier.find((x) => x.id === plan.purifier);
  const pi = STAGE02.slots.pipe.find((x) => x.id === plan.pipe);
  const mo = STAGE02.slots.monitor.find((x) => x.id === plan.monitor);
  const route = STAGE02.routes[plan.route];
  const cost = route.cost + (p?.cost ?? 0) + (pi?.cost ?? 0) + (mo?.cost ?? 0);
  const environment = Math.max(0, Math.min(100, 90 + route.ecoDelta + (p?.ecoDelta ?? 0) + (pi?.ecoDelta ?? 0) + (mo?.ecoDelta ?? 0)));
  const purified = p ? Math.min(STAGE02.riverDirty, p.capacity) : 0;
  const unsafe = p ? Math.max(0, 0) : STAGE02.riverDirty; // without a purifier the river water cannot be used
  const total = STAGE02.springClean + purified;
  const leak = Math.max(0, (pi?.leak ?? STAGE02.baseLeak) - (mo?.leakCut ?? 0));
  const delivered = Math.min(STAGE02.population, Math.floor(total * (1 - leak) + 1e-9));
  const overBudget = cost > STAGE02.budget;
  const success = !overBudget && delivered >= STAGE02.targets.delivered && environment >= STAGE02.targets.environment;
  const hints: string[] = [];
  if (overBudget) hints.push(`予算を ${cost - STAGE02.budget} ミラ オーバー。`);
  if (!p) hints.push('川の水はにごっていて、そのままでは飲めない。浄化できるミラモンを浄水場に置こう。');
  else if (purified < 100) hints.push(`浄化できるのは ${purified} だけ。もっとたくさん きれいにできる子は？`);
  if (leak > 0.12) hints.push(`水道管から ${Math.round(leak * 100)}% もれている。管を直す・見張る力を使おう。`);
  if (environment < STAGE02.targets.environment) hints.push(`環境指標 ${environment}。森をけずる近道は自然への負担が大きいよ。`);
  return { cost, environment, purified, unsafe, total, leak, delivered, overBudget, success, hints };
}
