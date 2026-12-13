// Game actions: the only place that mutates progress (save data) in response to content.
import { store, check } from './store';
import { bus } from './bus';
import { writeSave } from './save';
import type { Action, MonsterId, OwnedMonster, SaveData, ScreenId } from './types';
import { MONSTER_MAP, levelForExp } from '../content/monsters';
import { DIALOGUES } from '../content/dialogues';
import { CLUE_MAP, clueToast, STAGE01_BOARD_REQ, STAGE01_EVIDENCE, STAGE01_TESTIMONY } from '../content/clues';
import { ITEM_MAP } from '../content/items';
import { sfx } from './audio';
import { awardXp } from './v4';

export function toast(text: string) {
  store.setUi({ toast: { text, key: Date.now() + Math.random() } });
}

let positionProvider: (() => { map: string; x: number; y: number } | null) | null = null;
export function setPositionProvider(fn: typeof positionProvider) {
  positionProvider = fn;
}
/** Copy the live player position from the world into save data (called before saving). */
export function syncPosition() {
  const p = positionProvider?.();
  if (p) {
    const cur = store.get().save.location;
    if (cur.map !== p.map || Math.abs(cur.x - p.x) > 1 || Math.abs(cur.y - p.y) > 1) store.setSave((s) => { s.location = p; });
  }
}

export function saveNow(silent = true) {
  if (store.get().ui.screen === 'explore') syncPosition();
  const ok = writeSave(store.get().save);
  if (!silent) toast(ok ? 'セーブしました' : 'セーブできませんでした（ブラウザの保存領域を確認してね）');
  return ok;
}

export function addMonster(save: SaveData, id: MonsterId, borrowed = false) {
  if (save.monsters[id] && !save.monsters[id]!.borrowed) return;
  const m: OwnedMonster = { id, level: 1, exp: 0, form: 1, obtainedAt: Date.now(), borrowed: borrowed || undefined };
  save.monsters[id] = m;
  if (!save.seen.includes(id)) save.seen.push(id);
  if (!save.companion) save.companion = id;
}

export function gainExp(save: SaveData, amount: number, target: 'party' | MonsterId = 'party') {
  const ids: MonsterId[] = target === 'party'
    ? ([save.companion, save.partner].filter(Boolean) as MonsterId[])
    : [target];
  const ups: string[] = [];
  for (const id of [...new Set(ids)]) {
    const m = save.monsters[id];
    if (!m || m.borrowed) continue;
    const before = m.level;
    m.exp += amount;
    m.level = Math.max(m.level, levelForExp(m.exp)); // never go down (older saves may hold a level above their EXP)
    if (m.level > before) ups.push(`${MONSTER_MAP[id].evolutions[m.form - 1].name} が Lv.${m.level} になった！`);
  }
  return ups;
}

function substitute(text: string): string {
  const s = store.get().save;
  const partner = s.partner ? MONSTER_MAP[s.partner].name : 'ミラモン';
  return text.replaceAll('{name}', s.player.name).replaceAll('{partner}', partner);
}
export { substitute };

export function openScreen(screen: ScreenId, params: Record<string, unknown> = {}) {
  const overlayScreens: ScreenId[] = ['lab', 'zukan', 'shop', 'bag', 'menu', 'settings', 'notebook', 'encounter', 'board', 'placement', 'minigame', 'worldmap', 'starter', 'story', 'stageIntro', 'reward', 'ending', 'discovery', 'mission', 'inquiry', 'requests', 'battle', 'party', 'board5', 'afterClear', 'invest', 'learning', 'quiz', 'companions', 'worksheet', 'quest5', 'spmission', 'links5', 'research5', 'vines51', 'quest6', 'gold6', 'practice6', 'room', 'train'];
  if (overlayScreens.includes(screen)) {
    store.setUi({ overlay: screen, overlayParams: params, busy: true });
  } else {
    store.setUi({ screen, params, overlay: null, busy: screen !== 'explore', roomReturn: false });
  }
}

export function closeOverlay() {
  // v7: a screen opened from the hero's room (zukan, bag, notebook, training...) closes back into the room
  const ui = store.get().ui;
  if (ui.roomReturn && ui.overlay !== 'room' && ui.screen === 'explore') {
    store.setUi({ overlay: 'room', overlayParams: {}, busy: true });
    return;
  }
  store.setUi({ overlay: null, overlayParams: {}, busy: !!ui.dialogue, roomReturn: false });
  bus.emit('refreshWorld', {});
}

/** v7: the hero's room (inside the house). Opening it keeps the map and position; leaving returns to the same spot. */
export function openRoom() {
  store.setUi({ roomReturn: true });
  openScreen('room');
}

/** v7: open a screen from the room (closing it goes back to the room) */
export function openFromRoom(screen: ScreenId, params: Record<string, unknown> = {}) {
  store.setUi({ roomReturn: true });
  openScreen(screen, params);
}

/** v7: leave the room for the adventure (same map and position as before) */
export function leaveRoom() {
  store.setUi({ roomReturn: false });
  closeOverlay();
}

export function startDialogue(id: string) {
  if (!DIALOGUES[id]) {
    console.warn('missing dialogue', id);
    return;
  }
  const ui = store.get().ui;
  if (ui.dialogue) {
    store.setUi({ dialogueQueue: [...ui.dialogueQueue, id] });
    return;
  }
  store.setUi({ dialogue: { id, index: 0 }, busy: true });
}

export function advanceDialogue() {
  const ui = store.get().ui;
  if (!ui.dialogue) return;
  const dlg = DIALOGUES[ui.dialogue.id];
  if (!dlg) return endDialogue();
  if (ui.dialogue.index < dlg.lines.length - 1) {
    store.setUi({ dialogue: { id: dlg.id, index: ui.dialogue.index + 1 } });
    sfx('tick');
  } else if (dlg.choices?.length) {
    // wait for choice UI
  } else {
    endDialogue();
  }
}

export function chooseDialogue(i: number) {
  const ui = store.get().ui;
  if (!ui.dialogue) return;
  const dlg = DIALOGUES[ui.dialogue.id];
  const ch = dlg?.choices?.[i];
  if (!ch) return;
  store.setUi({ dialogue: null, busy: !!ui.overlay });
  if (ch.actions) runActions(ch.actions);
  if (ch.next) startDialogue(ch.next);
  else nextQueued();
}

function nextQueued() {
  const ui = store.get().ui;
  if (ui.dialogueQueue.length && !ui.dialogue) {
    const [n, ...rest] = ui.dialogueQueue;
    store.setUi({ dialogueQueue: rest });
    startDialogue(n);
  }
}

export function endDialogue() {
  const ui = store.get().ui;
  const dlg = ui.dialogue ? DIALOGUES[ui.dialogue.id] : undefined;
  store.setUi({ dialogue: null, busy: !!ui.overlay || ui.screen !== 'explore' });
  if (dlg?.onEnd) runActions(dlg.onEnd);
  nextQueued();
  bus.emit('refreshWorld', {});
}

export function runActions(actions: Action[]) {
  for (const a of actions) runAction(a);
}

export function runAction(a: Action) {
  switch (a.type) {
    case 'flag':
      store.setSave((s) => {
        s.flags[a.key] = a.value ?? true;
      });
      break;
    case 'clue': {
      const s = store.get().save;
      if (!s.clues.includes(a.id)) {
        let ups: string[] = [];
        store.setSave((sv) => {
          sv.clues.push(a.id);
          ups = awardXp(sv, 'firstClue', `clue:${a.id}`);
        });
        ups.forEach((u) => toast(u));
        const c = CLUE_MAP[a.id];
        toast(clueToast(c, a.id));
        sfx('clue');
        checkStageProgress();
      }
      break;
    }
    case 'mira':
      if (a.amount === 0) break;
      store.setSave((s) => {
        s.mira = Math.max(0, s.mira + a.amount);
      });
      if (a.amount > 0) toast(`${a.amount} ミラ を手に入れた！`);
      break;
    case 'item': {
      const n = a.n ?? 1;
      store.setSave((s) => {
        s.items[a.id] = (s.items[a.id] ?? 0) + n;
      });
      const it = ITEM_MAP[a.id];
      if (it && it.category !== 'key') toast(`「${it.name}」×${n} を手に入れた！`);
      sfx('get');
      break;
    }
    case 'exp': {
      let ups: string[] = [];
      store.setSave((s) => {
        ups = gainExp(s, a.amount, a.target ?? 'party');
      });
      ups.forEach((u) => toast(u));
      if (ups.length) sfx('levelup');
      break;
    }
    case 'monster':
      store.setSave((s) => addMonster(s, a.id, a.borrowed));
      break;
    case 'seen':
      store.setSave((s) => {
        if (!s.seen.includes(a.id)) s.seen.push(a.id);
      });
      break;
    case 'open':
      openScreen(a.screen, a.params ?? {});
      break;
    case 'goto':
      store.setSave((s) => {
        s.location = { map: a.map, x: a.x ?? -1, y: a.y ?? -1 };
      });
      store.setUi({ screen: 'explore', overlay: null, overlayParams: {}, busy: !!store.get().ui.dialogue });
      bus.emit('gotoMap', { map: a.map, x: a.x, y: a.y });
      break;
    case 'close':
      closeOverlay();
      break;
    case 'fx':
      bus.emit('worldFx', { kind: a.kind });
      break;
    case 'dialogue':
      startDialogue(a.id);
      break;
    case 'toast':
      toast(a.text);
      break;
    case 'stage':
      store.setSave((s) => {
        const cur = s.stages[a.id];
        if (cur === 'cleared' && a.status !== 'cleared') return;
        s.stages[a.id] = a.status;
      });
      break;
    case 'save':
      saveNow();
      break;
  }
}

export function checkStageProgress() {
  const s = store.get().save;
  const t = STAGE01_TESTIMONY.filter((c) => s.clues.includes(c)).length;
  const e = STAGE01_EVIDENCE.filter((c) => s.clues.includes(c)).length;
  if (!s.flags['s1.boardReady'] && t >= STAGE01_BOARD_REQ.testimony && e >= STAGE01_BOARD_REQ.evidence) {
    store.setSave((sv) => {
      sv.flags['s1.boardReady'] = true;
    });
    toast('手がかりがそろってきた！ プロジェクト本部で「課題解決ボード」を使おう');
  }
}

export function stage01Counts() {
  const s = store.get().save;
  return {
    testimony: STAGE01_TESTIMONY.filter((c) => s.clues.includes(c)).length,
    evidence: STAGE01_EVIDENCE.filter((c) => s.clues.includes(c)).length,
  };
}

export { check };
