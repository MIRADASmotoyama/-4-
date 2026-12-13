# Merges the three JSON summaries into data/simulation_results.json.
import json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
j = lambda n: json.load(open(os.path.join(D, n)))
out = {'note': 'current＝既存仕様の机上全探索（検証済み）／proposal＝提案モデル（仮データ）／personas＝机上プレイテスト。いずれも児童のプレイテストではない',
       'current': j('simulation_results.current.json'), 'proposal': j('simulation_results.proposal.json'), 'personas': j('persona_desk_playtest.json')}
json.dump(out, open(os.path.join(D, 'simulation_results.json'), 'w'), ensure_ascii=False, indent=1)
print('ok')
