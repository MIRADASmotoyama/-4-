// v5 region quest (探究ミッション): a different kind of play in each region.
import { useGame } from '../components/common';
import { S1Quest } from './S1Quest';
import { S2Quest } from './S2Quest';
import { S3Quest } from './S3Quest';

export function Quest5Screen() {
  const g = useGame();
  const stage = (g.ui.overlayParams.stage as string) ?? 'stage01';
  if (stage === 'stage02') return <S2Quest />;
  if (stage === 'stage03') return <S3Quest />;
  return <S1Quest />;
}
