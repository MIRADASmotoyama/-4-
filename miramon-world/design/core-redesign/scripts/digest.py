# Builds data/strategy_digest.md from the CSVs (representative success / failure plans per stage).
# Usage (from miramon-world/): python3 -I design/core-redesign/scripts/digest.py
import csv, json, os, collections
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
def rows(f): return list(csv.DictReader(open(os.path.join(D, f), encoding='utf-8-sig')))
out = ['# 代表プラン抜粋（自動生成）', '', '`scripts/digest.py` が CSV から作成します。**既存**＝現行ゲームの式で計算した結果（検証済み・机上）。**提案**＝仮データのモデルで計算した結果です。どちらも児童のプレイテスト結果ではありません。', '']
def sec(title, f, label, fail_key=None, n=6):
    r = [x for x in rows(f) if not x.get('orderedDuplicateOf')]; s = [x for x in r if x['success'] == 'true']
    mini = [x for x in s if x.get('minimal') == 'true']
    out.append(f'## {title}（{label}）'); out.append('')
    out.append(f'- 組み合わせ {len(r)} ／ 成功 {len(s)} ／ ムダのない成功プラン（最小成功プラン）{len(mini)}'); out.append('')
    out.append('**成功例（費用の安い順に抜粋）**'); out.append(''); out.append('| プラン | 費用 | 届いた量/充足率 | 環境 |'); out.append('|---|---|---|---|')
    seen = set()
    for x in sorted(mini, key=lambda x: int(x['cost'])):
        k = x['key']
        if k in seen: continue
        seen.add(k); out.append(f"| `{k}` | {x['cost']} | {x['out']} | {x['env']} |")
        if len(seen) >= n: break
    out.append(''); out.append('**失敗例（失敗の型ごとに1〜2件）**'); out.append(''); out.append('| 型 | プラン | 費用 | 届いた量/充足率 | 環境 |'); out.append('|---|---|---|---|---|')
    groups = collections.defaultdict(list)
    for x in r:
        if x['success'] == 'true': continue
        t = x.get(fail_key) if fail_key else ''
        if not t and x.get('duplicate') == 'true': t = 'duplicate'
        if not t:
            t = 'budget' if x.get('overBudget') == 'true' else ('env' if int(x['env']) < 80 else 'amount')
        groups[t].append(x)
    for t, xs in sorted(groups.items()):
        # prefer "almost" plans: fully filled, closest to target
        xs = sorted(xs, key=lambda x: (-int(x['out']), int(x['cost'])))
        for x in xs[:2]: out.append(f"| {t} | `{x['key']}` | {x['cost']} | {x['out']} | {x['env']} |")
    out.append('')
sec('第1ステージ 現行', 'stage01_solution_results.csv', '既存・検証済み')
sec('第2ステージ 現行', 'stage02_solution_results.csv', '既存・検証済み')
sec('第3ステージ 現行', 'stage03_solution_results.csv', '既存・検証済み')
sec('第1ステージ 改善案 v2', 'proposal_stage01_v2_results.csv', '提案・仮データ', 'failType')
sec('第2ステージ 改善案 v2', 'proposal_stage02_v2_results.csv', '提案・仮データ', 'failType')
sec('第3ステージ 改善案 v2', 'proposal_stage03_v2_results.csv', '提案・仮データ', 'failType')
open(os.path.join(D, 'strategy_digest.md'), 'w').write('\n'.join(out) + '\n')
print('ok', len(out))
