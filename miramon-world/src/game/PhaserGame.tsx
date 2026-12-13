import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { WorldScene } from './WorldScene';

let game: Phaser.Game | null = null;

export function getGame() {
  return game;
}

export function PhaserGame({ width, height }: { width: number; height: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || game) return;
    game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: ref.current,
      width,
      height,
      backgroundColor: '#7ccf5c',
      scale: { mode: Phaser.Scale.NONE },
      render: { antialias: true, roundPixels: false },
      input: { activePointers: 3 },
      scene: [WorldScene],
      banner: false,
    });
    return () => {
      game?.destroy(true);
      game = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (game) {
      game.scale.resize(width, height);
      game.scale.refresh();
    }
  }, [width, height]);
  return <div ref={ref} className="phaser-host" data-testid="phaser-host" />;
}
