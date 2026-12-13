"""Design-level reference, not game code. All amounts are fictional game tokens."""
from itertools import product
import json
from pathlib import Path
ROOT=Path(__file__).parent
D=json.loads((ROOT/'stages.json').read_text())
def simulate(stage, acts, variant=False):
    d=D[stage]; x=[a['value'] for a in acts]; cost=sum(a['cost'] for a in acts)
    if stage=='s1':
        made=8+x[0]; stored=max(0,made-(2-x[1])); sent=min(stored,5+x[2]-(1 if variant else 0)); m={'made':made,'stored':stored,'sent':sent}; ok=sent>=8
    elif stage=='s2':
        safe=(3 if variant else 4)+min(8,2+x[0]); safe=max(0,safe-(3-x[1])); reuse=min(x[2],max(0,safe-4)//2); homes=min(4,safe); nonhome=min(5,max(0,safe-homes)+reuse); m={'safe_delivered':safe,'homes':homes,'nonhome':nonhome,'total':homes+nonhome}; ok=homes==4 and homes+nonhome>=8
    elif stage=='s3':
        gen=[4+v for v in x[0]]; dem=[5,6,6,4]; shift=x[2]; dem[1]+=shift;dem[2]-=shift; stock=0; shortages=[]; hospital_short=[]; log=[]
        if variant: gen[1]=max(0,gen[1]-1)
        for g,need in zip(gen,dem):
            discharge=min(stock,max(0,need-g)); stock-=discharge; delivered=min(need,g+discharge); stock=min(x[1],stock+max(0,g-need)); shortages.append(need-delivered);hospital_short.append(max(0,2-delivered));log.append({'generation':g,'demand':need,'stored':stock,'shortage':need-delivered})
        m={'periods':log,'shortage':sum(shortages),'hospital_shortage':sum(hospital_short)};ok=sum(shortages)<=1 and sum(hospital_short)==0
    elif stage=='s4':
        generated=10-x[0]+(1 if variant else 0); recovered=min(generated,x[1],x[2]); m={'generated':generated,'processed':recovered,'remaining':generated-recovered};ok=m['remaining']<=2
    elif stage=='s5':
        # stations: production, inspection, packing. Rejected units never ship.
        made=x[0]; inspected=min(made,x[1]-(1 if variant else 0)); shipped=min(inspected,x[2]-(1 if variant else 0));m={'made':made,'inspected':inspected,'shipped':shipped};ok=shipped>=8
    elif stage=='s6':
        remote=min(6,x[0]-(1 if variant else 0)); onsite=min(4,x[1]); supported=min(remote+onsite,x[2]);onsite_supported=min(onsite,supported);m={'remote':remote,'onsite':onsite_supported,'supported':supported};ok=onsite_supported==4 and supported>=8
    elif stage=='s7':
        safe_routes=x[0]-(2 if variant else 0); moved=min(10,safe_routes,x[1]); supported=min(moved,x[2]);m={'evacuated':moved,'supported':supported};ok=moved==10 and supported==10
    elif stage=='s8':
        # 3 services with linked shared energy use. No double count.
        food=6+x[0][0]; water=6+x[1][0]; power=7+x[2]-x[0][1]-x[1][1]-(1 if variant else 0);m={'food':food,'water':water,'power':power};ok=min(food,water,power)>=8
    else: raise ValueError(stage)
    team=[a['monster'] for a in acts if a['monster']!='resident']; valid=len(team)==len(set(team)) and cost<=d['budget']
    return {'cost':cost,'metrics':m,'success':valid and ok,'valid':valid,'team':team}
if __name__=='__main__':
    result={}
    for sid,d in D.items():
        combos=list(product(*[s['options'] for s in d['slots']]))
        good=[(a,simulate(sid,a)) for a in combos if simulate(sid,a)['success']]
        resilient=[(a,simulate(sid,a,True)) for a in combos if simulate(sid,a,True)['success']]
        assert len(good)>=2,(sid,'insufficient solutions')
        assert any(a['monster']=='resident' for c,r in good for a in c),(sid,'no resident option in winning plans')
        result[sid]={'total':len(combos),'success':len(good),'variant_success':len(resilient),'examples':[{'actions':[a['id'] for a in c],**r} for c,r in good]}
    (ROOT/'VALIDATION.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print('\n'.join(f'{k}: {v["success"]}/{v["total"]} 成功, 応用条件 {v["variant_success"]}' for k,v in result.items()))
