#!/usr/bin/env python3
"""Regenerate the V2 deliverable tables from the game data (src/data/*.json). Run from miramon-world/."""
import csv, json, shutil
from pathlib import Path
R = Path('src/data'); OUT = Path('design/core-redesign')
acts = json.load(open(R/'actions.json'))['actions']
roles = {r['monsterId']: r for r in json.load(open(R/'roles.json'))['roles']}
caps = {c['id']: c['label'] for c in json.load(open(R/'roles.json'))['capabilities']}
mons = {m['id']: m['name'] for m in json.load(open(R/'monsters.json'))['monsters']}
cases = json.load(open(R/'company-cases.json'))['cases']
with open(OUT/'MONSTER_ROLE_ACTION_MATRIX.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f)
    w.writerow(['actionId','stageId','solutionId','monsterId','monsterName','role','capabilityId','capability','roleType','slot','cost','effect','facilityId','requiredResources','tradeoffs','work','simulated','trap','boostTechnologyIds','relatedCaseIds'])
    for a in acts:
        rel = [c['businessCaseId'] for c in cases if a['actionId'] in c['relatedActionIds']]
        w.writerow([a['actionId'],a['stageId'],a['solutionId'],a['monsterId'],mons[a['monsterId']],roles[a['monsterId']]['role'],a['capabilityId'],caps[a['capabilityId']],a['roleType'],a['slot'] or '',a['cost'] if a['cost'] is not None else '',json.dumps(a['effect'],ensure_ascii=False),a['facilityId'],'・'.join(a['requiredResources']),a['tradeoffs'],a['work'],a['simulated'],a['trap'],' '.join(a['boostTechnologyIds']),' '.join(rel)])
with open(OUT/'COMPANY_SOURCE_VERIFICATION.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f)
    w.writerow(['companyId','name','kind','businessCaseId','verificationStatus','officialSourceUrl','sourceCheckedAt','shownInGame','note'])
    for c in cases:
        note = {'verified':'公式サイトを取得し、紹介文の内容が載っていることを確認', 'generic':'特定の団体ではない仕事の種類の紹介（確認対象外）', 'unverified':'公式サイトにこの環境から接続できず未確認（DNS/ネットワーク制限）。ゲームでは名前・内容を出さず役割のみ表示'}[c['verificationStatus']]
        w.writerow([c['companyId'],c['companyName'],c['kind'],c['businessCaseId'],c['verificationStatus'],c['officialSourceUrl'],c['sourceCheckedAt'] or '', 'yes' if c['verificationStatus']!='unverified' else 'role-only', note])
shutil.copy(R/'company-cases.json', OUT/'COMPANY_CASES.json')
shutil.copy(R/'feature-unlocks.json', OUT/'PROGRESSIVE_FEATURE_UNLOCKS.json')
print('ok', len(acts), 'actions', len(cases), 'cases')
