// 8-step journey bar for a stage. Full = 8 chips; compact = dots + current step label (for crowded headers).
import { currentStep, journey } from '../../content/journey';
import { useGame } from './common';

export function StageJourney({ stage, compact = false }: { stage: string; compact?: boolean }) {
  const s = useGame().save;
  const steps = journey(s, stage);
  const cur = currentStep(steps);
  if (compact) {
    const c = steps.find((x) => x.id === cur);
    return (
      <div className="sj sj-mini" data-testid="journey" data-current={cur} title={steps.map((x) => `${x.id}. ${x.label}`).join('\n')}>
        <span className="sj-dots">{steps.map((x) => <i key={x.id} className={x.done ? 'd' : x.id === cur ? 'c' : x.locked ? 'l' : ''} />)}</span>
        <span className="sj-n">{c ? `${c.id}/8` : '8/8'}</span>
        <span className="sj-sr">{c ? `冒険の道のり ${c.id}/8：${c.label}` : '冒険の道のり：ぜんぶできた！'}</span>
      </div>
    );
  }
  return (
    <div className="sj" data-testid="journey" data-current={cur}>
      {steps.map((x) => (
        <div key={x.id} className={`sj-step ${x.done ? 'd' : ''} ${x.id === cur ? 'c' : ''} ${x.locked ? 'l' : ''}`} data-testid={`journey-${x.id}`} data-state={x.done ? 'done' : x.locked ? 'locked' : x.id === cur ? 'current' : 'todo'}>
          <span className="no">{x.done ? '✓' : x.id}</span>
          <span className="lb">{x.label}<small>{x.locked ? '後のステージで' : x.where}</small></span>
        </div>
      ))}
    </div>
  );
}
