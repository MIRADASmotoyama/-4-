// Tiny typed event bus between the Phaser world and React UI.
export interface BusEvents {
  /** player pressed interact near something (npc / object / door / exit) */
  interact: { kind: 'npc' | 'object' | 'door' | 'exit'; id: string };
  /** request the world to change map */
  gotoMap: { map: string; x?: number; y?: number };
  /** world finished loading a map */
  mapReady: { map: string };
  /** virtual joystick vector (-1..1) */
  stick: { x: number; y: number };
  /** action button pressed on touch HUD */
  actionButton: Record<string, never>;
  /** play a short visual effect in the world */
  worldFx: { kind: 'sparkle' | 'restore' | 'water' | 'truck'; x?: number; y?: number; id?: string };
  /** world should refresh conditional objects after progress changed */
  refreshWorld: Record<string, never>;
  /** v4.1 行き先ナビ: walk (real movement, A* around obstacles) to an interactable on this map and talk/check */
  navTo: { id: string };
}

type Handler<T> = (payload: T) => void;

class Bus {
  private map = new Map<keyof BusEvents, Set<Handler<unknown>>>();
  on<K extends keyof BusEvents>(k: K, h: Handler<BusEvents[K]>): () => void {
    if (!this.map.has(k)) this.map.set(k, new Set());
    this.map.get(k)!.add(h as Handler<unknown>);
    return () => this.map.get(k)?.delete(h as Handler<unknown>);
  }
  emit<K extends keyof BusEvents>(k: K, payload: BusEvents[K]) {
    for (const h of [...(this.map.get(k) ?? [])]) (h as Handler<BusEvents[K]>)(payload);
  }
}

export const bus = new Bus();
