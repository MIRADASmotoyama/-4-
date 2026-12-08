// v5 investment as inquiry (§10). Before buying, the child reads in-world news cards, judges whether each is good (+) or
// worrying (−) for each Miramon business, picks the ONE most important card, chooses invest / save / use, gives a reason
// and predicts. After the next region is cleared the prediction is compared with what happened. The REASONING is scored
// (evidence vs rumour, consistent judgement), never the profit. All businesses and news are fictional (no real company).
import { UPDATES, MODEL_MAP } from '../rules/invest';

export type Sign = '+' | '-' | '?';
export interface News { id: string; text: string; kind: 'evidence' | 'neutral' | 'rumor'; impact: Partial<Record<string, Sign>> }
export interface Round { id: string; after: 'stage01' | 'stage02' | 'stage03'; next?: 'stage02' | 'stage03'; models: string[]; news: News[] }

export const ROUNDS: Round[] = [
  {
    id: 'stage01', after: 'stage01', next: 'stage02', models: ['farm', 'cold', 'food', 'smart'],
    news: [
      { id: 'n1_water', kind: 'evidence', text: 'つぎはアクアバレーで水道を直す計画。水が安定すると、畑の仕事や食べ物の取引がふえそう。', impact: { farm: '+', food: '+', smart: '+' } },
      { id: 'n1_cold', kind: 'evidence', text: '冷やす機械を動かす費用（運転費）が上がりそう、という知らせ。', impact: { cold: '-' } },
      { id: 'n1_meter', kind: 'evidence', text: '水の使い方を測る機器を使いたい、という声がふえている。', impact: { smart: '+' } },
      { id: 'n1_rain', kind: 'neutral', text: 'ことしの雨の量は、いつもの年と同じくらいの予報。', impact: {} },
      { id: 'n1_rumor', kind: 'rumor', text: '「あの事業はぜったいもうかるらしいよ」という うわさを聞いた。', impact: {} },
    ],
  },
  {
    id: 'stage02', after: 'stage02', next: 'stage03', models: ['farm', 'cold', 'food', 'smart', 'water', 'purify', 'monitor'],
    news: [
      { id: 'n2_power', kind: 'evidence', text: 'つぎはボルトマウンテンの電気を安定させる計画。電気が安定すると、冷やす・ポンプを動かす仕事がしやすくなる。', impact: { cold: '+', water: '+', smart: '+' } },
      { id: 'n2_material', kind: 'evidence', text: '農業の設備や水をきれいにする設備の材料が値上がりしている。', impact: { farm: '-', purify: '-' } },
      { id: 'n2_delivery', kind: 'evidence', text: '配送トラックの燃料代が上がった。', impact: { food: '-' } },
      { id: 'n2_check', kind: 'evidence', text: '設備の異常を早く見つけたい、という町がふえている。', impact: { monitor: '+', smart: '+' } },
      { id: 'n2_color', kind: 'neutral', text: 'ある事業のマークの色が新しくなった。', impact: {} },
      { id: 'n2_rumor', kind: 'rumor', text: '友だちが「みんな買ってるから買えば？」と言っていた。', impact: {} },
    ],
  },
  {
    id: 'stage03', after: 'stage03', models: ['farm', 'cold', 'food', 'smart', 'water', 'purify', 'monitor', 'electric', 'storage'],
    news: [
      { id: 'n3_sun', kind: 'evidence', text: '太陽光や風の電気をためておく電池が注目されている。', impact: { storage: '+', electric: '+' } },
      { id: 'n3_fuel', kind: 'evidence', text: '古い発電所の燃料代が上がっている。', impact: { electric: '-' } },
      { id: 'n3_rumor', kind: 'rumor', text: '「来週2倍になるらしい」という書きこみを見た。', impact: {} },
    ],
  },
];
export const ROUND_MAP: Record<string, Round> = Object.fromEntries(ROUNDS.map((r) => [r.id, r]));

export const REASONS = [
  { id: 'news', label: 'ニュースが、この事業のお客さんをふやしそう／へらしそうだから', evidence: true },
  { id: 'cost', label: '費用がふえる／へるニュースがあったから', evidence: true },
  { id: 'unsure', label: '情報が足りないので、今は待つ（お金を残す）', evidence: true },
  { id: 'like', label: 'その事業のミラモンが好きだから', evidence: false },
  { id: 'rumor', label: 'うわさで「もうかる」と聞いたから', evidence: false },
] as const;
export const CHOICES = ['save', 'use'] as const; // plus model ids
export const PRED = [{ id: 'up', label: '上がりそう' }, { id: 'same', label: 'あまり変わらなそう' }, { id: 'down', label: '下がりそう' }] as const;

/** Is the research complete enough to record (and to unlock buying this round)? Returns a message or null. */
export function researchBlock(r: Round, picks: Record<string, Sign>, key: string, reason: string, choice: string, pred: string): string | null {
  const judged = r.news.filter((n) => n.kind === 'evidence').length;
  const read = new Set(Object.entries(picks).filter(([, v]) => v !== '?').map(([k]) => k.split(':')[0]));
  if (read.size < Math.min(3, judged)) return 'ニュースを3つ以上読んで、よいこと（＋）か心配なこと（−）か決めよう';
  if (!key) return 'いちばん大事だと思うニュースを1つ選ぼう';
  if (!choice) return '投資する／お金を残す／使う のどれにするか決めよう';
  if (!reason) return '理由を選ぼう（理由なしでは決められない）';
  if (r.models.includes(choice) && !pred) return '投資するなら、どうなると思うか予想しよう';
  return null;
}

/** Judge the reasoning (0..3), not the profit. picks: key = `${newsId}:${model}` → sign. */
export function scoreReason(r: Round, picks: Record<string, Sign>, key: string, reason: string, choice: string): { score: number; notes: string[] } {
  const notes: string[] = [];
  let score = 0;
  const k = r.news.find((n) => n.id === key);
  if (k?.kind === 'evidence') { score++; notes.push('事実にもとづくニュースを選べた'); }
  else if (k?.kind === 'rumor') notes.push('うわさは証拠にならない。だれが・何を根拠に言っているかな？');
  else notes.push('そのニュースは、どの事業にも あまり関係がなさそう');
  const ev = REASONS.find((x) => x.id === reason);
  if (ev?.evidence) { score++; notes.push('理由がニュースや費用にもとづいている'); }
  else notes.push(reason === 'like' ? '好きな事業を応援する気持ちは大切。でも、投資の理由には情報も合わせよう' : 'うわさだけで決めると、理由を説明できない');
  // consistency: the child's own +/- for the chosen business agrees with the key card's real impact
  if (r.models.includes(choice)) {
    const truth = k?.impact[choice];
    const mine = picks[`${key}:${choice}`];
    if (truth && mine === truth) { score++; notes.push('大事なニュースと、えらんだ事業のつながりを正しく読めた'); }
    else if (truth) notes.push(`このニュースは ${MODEL_MAP[choice]?.name ?? choice} にとって「${truth === '+' ? 'よいこと' : '心配なこと'}」かもしれない`);
    else notes.push('選んだ大事なニュースは、この事業と直接つながっていない');
  } else if (choice === 'save' && reason === 'unsure') { score++; notes.push('情報が足りないときに待つのも、立派な判断'); }
  else if (choice === 'save' || choice === 'use') { score += k?.kind === 'evidence' ? 1 : 0; notes.push('投資しない判断も記録したよ'); }
  return { score, notes };
}

/** What actually happened to a business after the next region (fictional model). null when no change is planned. */
export function actualChange(round: string, model: string): { pct: number; news: string } | null {
  const r = ROUND_MAP[round];
  if (!r?.next) return null;
  const u = UPDATES.find((x) => x.stage === r.next && x.model === model);
  return u ? { pct: u.pct, news: u.fictionalNews } : { pct: 0, news: 'この事業には、とくに変化はなかった。' };
}
export const predOf = (pct: number) => (pct > 0 ? 'up' : pct < 0 ? 'down' : 'same');
