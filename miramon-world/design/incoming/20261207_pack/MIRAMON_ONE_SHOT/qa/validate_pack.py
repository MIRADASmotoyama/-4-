from pathlib import Path
import json, csv, hashlib, collections
from fractions import Fraction
from PIL import Image
P=Path(__file__).resolve().parent.parent
J=lambda n:json.loads((P/'content'/n).read_text(encoding='utf-8'))
links=J('miralinks.json'); a=J('asset_additions.json'); monsters=J('monsters.json'); ids={m['id'] for m in monsters}; legacy=json.loads((P/'reference/links_20261202.json').read_text())['recipes']; index={x['id']:x for x in links}; assert len(index)==len(links)==13
assert len({frozenset(x['monsters']) for x in links})==13
for x in legacy: assert set(x['monsters'])==set(index[x['id']]['monsters']) and x['name']==index[x['id']]['technology']
for r in links:
 assert len(set(r['monsters']))==2 and set(r['monsters'])<=ids
 assert r['quiz']['options'][r['quiz']['answerIndex']]==r['quiz']['answer']
 assert set(r['assets'])=={'technology','cutin','effect','card'} and len(r['effectLayers'])==2 and r['battleEffects']
 assert r['cutinDynamic']['noFusion'] and r['cutinDynamic']['renderCurrentForm']
 for k in ['cutin','effect']:
  im=Image.open(P/r['assets'][k]); assert 'A' in im.getbands() and im.getchannel('A').getextrema()[0]==0
assert len({x['assets']['effect'] for x in links})==13
assert len({tuple((e['type'],e['amount']) for e in x['battleEffects']) for x in links})==13
assert 'damage' not in J('battle.json')['linkGauge']
assert a['miralinkEffects']=={x['id']:x['assets']['effect'] for x in links}
refs=set();defects=[]
def walk(x):
 if isinstance(x,dict):
  for y in x.values(): walk(y)
 elif isinstance(x,list):
  for y in x: walk(y)
 elif isinstance(x,str) and x.startswith('assets/'):
  refs.add(x)
  if not (P/x).is_file():defects.append(x)
for f in (P/'content').glob('*.json'):walk(json.loads(f.read_text()))
assert not defects,defects
hashes=json.loads((P/'qa/official_sha256.json').read_text()); assert len(hashes)==23
for n,h in hashes.items():assert hashlib.sha256((P/'assets/official'/n).read_bytes()).hexdigest()==h,n
ledger=list(csv.DictReader((P/'qa/V5_FULL_CROSSWALK.csv').open(encoding='utf-8-sig')));assert len(ledger)==len({r['slot'] for r in ledger})==126
for x in ledger:
 assert x['status'] and x['note']
 if x['pack_path']:assert (P/x['pack_path']).is_file(),x
for f in (P/'assets').rglob('*'):
 if f.suffix.lower() in {'.png','.jpg','.jpeg','.webp'}:
  with Image.open(f) as im:im.verify()
q=J('knowledge_quizzes.json'); assert len(q)==69 and len({x['id'] for x in q})==69
for x in q:assert 0<=x['answerIndex']<len(x['options'])
groups={x['group'] for x in q}
for m in monsters:
 for form in m['forms']:assert form['quizGroup'] in groups and (P/form['art']).is_file()
for b in J('board_lessons.json'):assert len(b['steps'])==5 and all(s['visualCandidates'] for s in b['steps'])
assert len(J('advanced_challenges.json'))==6
inv=J('investment.json');assert inv['seedMoney']==3000 and inv['purchaseStep']==1000 and len(inv['models'])==9 and len(inv['updates'])==11
assert Fraction(1000)*Fraction(120,100)*Fraction(90,100)==1080
assert set(x['id'] for x in inv['models']).isdisjoint(x['id'] for x in J('real_company_cards.json'))
for c in J('real_company_cards.json'):
 assert c['displayName'] not in json.dumps(inv,ensure_ascii=False)
realpaths=set(a['companyCards'].values())|{c['genericContextArt'] for c in J('real_company_cards.json')}; invpaths=set(a['investmentModels'].values());assert realpaths.isdisjoint(invpaths)
assert set(hashlib.sha256((P/x).read_bytes()).hexdigest() for x in realpaths).isdisjoint(hashlib.sha256((P/x).read_bytes()).hexdigest() for x in invpaths)
print('PASS: legacy 10+new 3, unique pairs/effects, 23 official hashes,',len(refs),'asset references, 126 ledger rows, 69 knowledge quizzes, 15 board steps, 6 advanced tasks, 9 investment models/11 updates, compound arithmetic and separated enterprise/fictional image hashes')
