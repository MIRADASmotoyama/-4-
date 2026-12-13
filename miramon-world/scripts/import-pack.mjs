// Copy the 2026-12-07 ChatGPT pack's content JSON into src/data/pack (slimmed to what the game reads).
// Usage: node scripts/import-pack.mjs [packDir]
import fs from 'node:fs';
import path from 'node:path';
const PACK = process.argv[2] ?? 'design/incoming/20261207_pack/MIRAMON_ONE_SHOT';
const OUT = 'src/data/pack';
fs.mkdirSync(OUT, { recursive: true });
const read = (f) => JSON.parse(fs.readFileSync(path.join(PACK, 'content', f), 'utf8'));
const write = (f, d) => fs.writeFileSync(path.join(OUT, f), JSON.stringify(d, null, 1) + '\n');

for (const f of ['battle.json', 'investment.json', 'finance_tutorial.json', 'economy_learning.json', 'knowledge_quizzes.json',
  'starter_diagnosis.json', 'advanced_challenges.json', 'board_lessons.json', 'real_company_cards.json', 'story.json', 'miralink_migration.json']) write(f, read(f));

write('monsters.json', read('monsters.json').map((m) => ({
  id: m.id, name: m.name, dream: m.dream, field: m.field,
  recruitment: { stage: m.recruitment.stage, place: m.recruitment.place, method: m.recruitment.method, gameId: m.recruitment.gameId, quizGroup: m.recruitment.quizGroup },
  forms: m.forms.map((f) => ({ form: f.form, name: f.name, skill: f.skill, minLevel: f.minLevel, uniqueSpecialtyEvents: f.uniqueSpecialtyEvents, quizGroup: f.quizGroup })),
})));
write('miralinks.json', read('miralinks.json').map((l) => ({
  id: l.id, monsters: l.monsters, technology: l.technology, explanation: l.explanation, tradeoff: l.tradeoff, stage: l.stage,
  battleMove: l.battleMove, battleEffects: l.battleEffects, quiz: l.quiz, legacy: !!l.legacy,
  boardRules: l.boardRules ?? [],
})));
console.log('pack content →', OUT, fs.readdirSync(OUT).length, 'files');
