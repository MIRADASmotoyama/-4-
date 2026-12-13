// v5.1: the child's own attempt history for one scenario family — what they predicted, what they changed (detected
// automatically), what happened. Shown on result screens and in the learning note. Nothing here is graded.
import type { Attempt } from '../../core/v5/attempts';
import { diffText } from '../../core/v5/attempts';

export function AttemptLog({ list, label, valueName, unit = '', bottleneck, max = 6, testId = 'attempt-log' }: {
  list: Attempt[]; label: (id: string) => string; valueName: string; unit?: string; bottleneck?: (id: string) => string; max?: number; testId?: string;
}) {
  if (!list.length) return null;
  const rows = list.slice(-max);
  return (
    <div className="q5-card v51-log" data-testid={testId}>
      <h3>自分のためした記録</h3>
      <table className="v51-log-table">
        <thead><tr><th>回</th><th>変えたこと</th><th>予想</th><th>{valueName}</th>{bottleneck && <th>つまった所（予想→結果）</th>}<th>ヒント</th></tr></thead>
        <tbody>
          {rows.map((a) => {
            const actual = a.actualMetrics.value;
            return (
              <tr key={a.attemptId} data-testid={`${testId}-row`}>
                <td>{a.attemptId.split('#')[1]}{a.kind === 'transfer' ? '（別の日）' : ''}</td>
                <td>{diffText(a.changeDiff, label)}</td>
                <td>{a.predictedValue ?? (a.predictedRange ? `${a.predictedRange[0]}〜${a.predictedRange[1]}` : '—')}{unit}</td>
                <td><b>{actual ?? '—'}{unit}</b></td>
                {bottleneck && <td>{a.predictedBottleneck ? bottleneck(a.predictedBottleneck) : '—'} → {a.actualMetrics.jam ? bottleneck(String(a.actualMetrics.jam)) : '—'}</td>}
                <td>{a.hintLevel ? `${a.hintLevel}段目まで` : '自分で'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
