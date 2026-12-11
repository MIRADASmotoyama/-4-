// Exploration scene: renders a MapDef, moves the player with collisions, NPCs, follower and interactions.
import { TEST_HOOKS } from '../core/buildFlags';
import Phaser from 'phaser';
import { store, check } from '../core/store';
import { bus } from '../core/bus';
import { getMap } from '../content/maps';
import type { Interactable, MapDef, MapObject } from '../content/maps/types';
import * as P from './paint';
import * as P2 from './paint2';
import { recolorCanvas } from './recolor';
import { CHARACTERS } from '../content/npcs';
import type { MonsterId } from '../core/types';
import { playBgm, sfx } from '../core/audio';
import { setPositionProvider, toast } from '../core/engine';
import { hasKanji, readingOf } from '../ruby/segment';

/** v6: canvas text cannot hold <ruby>; a small reading line is drawn above labels that contain kanji (settings: ふりがな). */
const rubyOn = () => store.get().settings.ruby;

interface Rect { x: number; y: number; w: number; h: number }

const PLAYER_SPEED = 260;
const HERO_H = 96;
const MON_H = 70;
const NPC_H = 112;

export const PROP_PAINTERS: Record<string, () => HTMLCanvasElement> = {
  tree: () => P.paintTree('round', 3),
  pine: () => P.paintTree('pine', 4),
  fruitTree: () => P.paintTree('fruit', 5),
  blossom: () => P.paintTree('blossom', 6),
  bush: () => P.paintBush(7),
  flowers: () => P.paintFlowerPatch(8),
  rock: () => P.paintRock(9),
  bigRock: () => P.paintRock(10, true),
  fence: () => P.paintFence(160),
  lamp: () => P.paintLamp(),
  lampOff: () => P2.paintStreetLamp(false),
  lampOn: () => P2.paintStreetLamp(true),
  well: () => P2.paintWell(false),
  wellFull: () => P2.paintWell(true),
  batteryHouse: () => P2.paintBatteryHouse(),
  plantStopped: () => P2.paintPlantStopped(),
  windmillStopped: () => P.paintWindmill(),
  sign: () => P.paintSign(),
  crate: () => P.paintCrate(),
  vegTomato: () => P.paintVegCrate('tomato'),
  vegCabbage: () => P.paintVegCrate('cabbage'),
  vegCarrot: () => P.paintVegCrate('carrot'),
  vegEmpty: () => P.paintVegCrate('empty'),
  chest: () => P.paintChest(false),
  chestOpen: () => P.paintChest(true),
  fountain: () => P.paintFountain(),
  tent: () => P.paintTent(),
  truck: () => P.paintTruck(),
  hut: () => P.paintHut(),
  construction: () => P.paintConstruction(),
  bench: () => P.paintBench(),
  windmill: () => P.paintWindmill(),
  windBlades: () => P.paintWindmillBlades(),
  solar: () => P.paintSolarPanel(),
  crystal: () => P.paintCrystal('#7fe3ff', 3),
  iceCrystal: () => P.paintCrystal('#cdeeff', 5),
  caveCrystal: () => P.paintCave('crystal'),
  caveIce: () => P.paintCave('ice'),
  gather: () => P.paintGatherSpot(),
  sparkle: () => P.paintSparkle(),
  shadow: () => P.paintShadow(),
};

const IMG_SCALE_BASE: Record<string, number> = {};

export class WorldScene extends Phaser.Scene {
  map!: MapDef;
  player!: Phaser.GameObjects.Container;
  playerSprite!: Phaser.GameObjects.Image;
  follower?: Phaser.GameObjects.Container;
  followerSprite?: Phaser.GameObjects.Image;
  trail: { x: number; y: number }[] = [];
  colliders: Rect[] = [];
  worldObjects: Phaser.GameObjects.GameObject[] = [];
  interactables: { def: Interactable; obj?: Phaser.GameObjects.Container; alert?: Phaser.GameObjects.Text }[] = [];
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  stick = { x: 0, y: 0 };
  target: { x: number; y: number; interactId?: string } | null = null;
  /** v4.1 行き先ナビ: waypoints of a planned walk (same speed and collisions as manual walking) */
  path: { x: number; y: number }[] | null = null;
  pathId: string | null = null;
  /** 行き先ナビ stuck detection: best distance to the current waypoint and time without progress */
  pathBest = Infinity; pathStuck = 0; pathReplans = 0;
  targetRef: unknown = null; targetBest = Infinity; targetStuck = 0;
  facing: 'front' | 'back' | 'side' = 'front';
  flipX = false;
  walkT = 0;
  prompt!: Phaser.GameObjects.Container;
  promptText!: Phaser.GameObjects.Text;
  promptRuby!: Phaser.GameObjects.Text;
  nearest: Interactable | null = null;
  blockedTime = 0;
  stepT = 0;
  unsubs: (() => void)[] = [];
  heroKey = '';
  ready = false;

  constructor() {
    super('world');
  }

  preload() {
    const imgs: Record<string, string> = {
      bld_lab: 'assets/buildings/lab.webp',
      bld_shop: 'assets/buildings/shop.webp',
      bld_house: 'assets/buildings/house.webp',
      bld_delivery: 'assets/buildings/delivery.webp',
      bld_farm: 'assets/buildings/farm.webp',
      bld_gate: 'assets/buildings/gate.webp',
      boy_front: 'assets/chars/boy_front.webp',
      boy_back: 'assets/chars/boy_back.webp',
      boy_side: 'assets/chars/boy_side.webp',
      girl_front: 'assets/chars/girl_front.webp',
      girl_back: 'assets/chars/girl_back.webp',
      girl_side: 'assets/chars/girl_side.webp',
    };
    for (const [k, v] of Object.entries(imgs)) this.load.image(k, v);
    for (const id of ['tech', 'agri', 'ener', 'logi', 'aqua', 'seed', 'dro', 'friz', 'gear', 'coin', 'cure', 'link']) this.load.image(`mon_${id}`, `assets/monsters/${id}.webp`);
    for (const c of Object.values(CHARACTERS)) this.load.image(`char_${c.id}`, c.portrait);
    this.load.on('loaderror', (f: { key: string }) => console.warn('asset missing (fallback will be used):', f.key));
  }

  create() {
    for (const [k, painter] of Object.entries(PROP_PAINTERS)) {
      if (!this.textures.exists(`p_${k}`)) this.textures.addCanvas(`p_${k}`, painter());
    }
    // fallback buildings if an image failed to load
    for (const k of ['bld_lab', 'bld_shop', 'bld_house', 'bld_delivery', 'bld_farm', 'bld_gate']) {
      if (!this.textures.exists(k) || this.textures.get(k).key === '__MISSING') {
        this.textures.addCanvas(k, P.paintConstruction());
      }
    }
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,SPACE,ENTER,Z,E') as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.disableGlobalCapture();

    this.prompt = this.add.container(0, 0).setDepth(100000).setVisible(false);
    const bg = this.add.graphics();
    this.promptText = this.add.text(0, 0, '', { fontFamily: '"M PLUS Rounded 1c", sans-serif', fontSize: '20px', color: '#1d2b53', fontStyle: '800' }).setOrigin(0.5);
    this.promptRuby = this.add.text(0, -13, '', { fontFamily: '"M PLUS Rounded 1c", sans-serif', fontSize: '10px', color: '#3a4a7a', fontStyle: '800' }).setOrigin(0.5);
    this.prompt.add([bg, this.promptText, this.promptRuby]);
    (this.prompt as unknown as { bg: Phaser.GameObjects.Graphics }).bg = bg;

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.onPointer(p));

    this.unsubs.push(bus.on('gotoMap', ({ map, x, y }) => this.changeMap(map, x, y)));
    this.unsubs.push(bus.on('stick', (v) => { this.stick = v; if (v.x || v.y) this.target = null; }));
    this.unsubs.push(bus.on('actionButton', () => this.tryInteract()));
    this.unsubs.push(bus.on('navTo', ({ id }) => this.navTo(id)));
    this.unsubs.push(bus.on('refreshWorld', () => this.refresh()));
    this.events.on('resume', () => { if (this.map) playBgm(this.map.bgm); });
    this.unsubs.push(bus.on('worldFx', (fx) => this.playFx(fx)));
    let lastHero = '';
    let lastComp: string | null = null;
    this.unsubs.push(store.subscribe(() => {
      const s = store.get().save;
      const hk = `${s.player.gender}|${s.player.hair}|${s.player.jacket}`;
      if (hk !== lastHero && this.ready) { lastHero = hk; this.buildHeroTextures(); this.applyFacing(); }
      if (s.companion !== lastComp && this.ready) { lastComp = s.companion; this.buildFollower(); }
    }));
    this.events.once('shutdown', () => this.unsubs.forEach((u) => u()));

    const loc = store.get().save.location;
    this.loadMap(loc.map, loc.x, loc.y);
    lastHero = `${store.get().save.player.gender}|${store.get().save.player.hair}|${store.get().save.player.jacket}`;
    lastComp = store.get().save.companion;
    this.ready = true;
    exposeDebug(this);
  }

  // ------------------------------------------------------------------ map building
  buildHeroTextures() {
    const s = store.get().save.player;
    for (const f of ['front', 'back', 'side'] as const) {
      const src = this.textures.get(`${s.gender}_${f}`).getSourceImage() as HTMLImageElement;
      const key = `hero_${f}`;
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, recolorCanvas(src, s.jacket, s.hair, 0.42));
    }
  }

  changeMap(map: string, x?: number, y?: number) {
    const cam = this.cameras.main;
    cam.fadeOut(220, 255, 255, 255);
    cam.once('camerafadeoutcomplete', () => {
      this.loadMap(map, x ?? -1, y ?? -1);
      cam.fadeIn(260, 255, 255, 255);
    });
  }

  loadMap(id: string, x: number, y: number) {
    for (const o of this.worldObjects) o.destroy();
    this.worldObjects = [];
    this.interactables = [];
    this.colliders = [];
    this.map = getMap(id);
    const m = this.map;
    if (x < 0 || y < 0) {
      const sp = Object.values(m.spawns)[0];
      x = sp.x; y = sp.y;
    }
    store.setSave((s) => { s.location = { map: m.id, x, y }; });
    this.paintGround();
    for (const o of m.objects) this.addObject(o);
    this.buildInteractables();
    this.path = null; this.pathId = null;
    store.setUi({ navList: this.interactables.map((i) => ({ id: i.def.id, label: i.def.label, kind: i.def.kind })), navWalking: false });
    // borders
    this.colliders.push({ x: -50, y: -50, w: m.width + 100, h: 60 }, { x: -50, y: m.height - 10, w: m.width + 100, h: 60 }, { x: -50, y: -50, w: 60, h: m.height + 100 }, { x: m.width - 10, y: -50, w: 60, h: m.height + 100 });
    // player
    this.buildHeroTextures();
    const shadow = this.add.image(0, 0, 'p_shadow').setScale(0.9, 0.9);
    this.playerSprite = this.add.image(0, 0, 'hero_front').setOrigin(0.5, 1);
    this.playerSprite.setScale(HERO_H / this.playerSprite.height);
    this.player = this.add.container(x, y, [shadow, this.playerSprite]);
    this.worldObjects.push(this.player);
    this.trail = [];
    this.buildFollower();
    const cam = this.cameras.main;
    cam.setBounds(0, 0, m.width, m.height);
    cam.startFollow(this.player, true, 0.14, 0.14, 0, 40);
    cam.setBackgroundColor(m.grass ?? '#7ccf5c');
    playBgm(m.bgm);
    bus.emit('mapReady', { map: m.id });
  }

  paintGround() {
    const m = this.map;
    const key = `ground_${m.id}`;
    const { c, ctx } = P.makeCanvas(m.width, m.height);
    for (const op of m.ground) {
      switch (op.type) {
        case 'grass': if (!op.when || check(op.when)) P.paintGrass(ctx, m.width, m.height, m.seed, op.color, op.biome); break;
        case 'path': P.paintPath(ctx, op.pts, op.w, m.seed + op.pts.length, op.kind ?? 'cobble'); break;
        case 'plaza': P.paintPlaza(ctx, op.x, op.y, op.r); break;
        case 'rect':
          if (!op.when || check(op.when)) {
            P.paintRect(ctx, op.kind, op.x, op.y, op.w, op.h, m.seed + op.x);
            if ((op.kind === 'water' || op.kind === 'drywater') && !this.colliders.some((r) => r.x === op.x && r.y === op.y)) this.colliders.push({ x: op.x + 10, y: op.y + 10, w: op.w - 20, h: op.h - 20 });
          }
          break;
        case 'channel': P.paintChannel(ctx, op.pts, op.w, op.flowingWhen ? check(op.flowingWhen) : false); break;
      }
    }
    if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas(key, c);
    const img = this.add.image(0, 0, key).setOrigin(0, 0).setDepth(-100);
    this.worldObjects.push(img);
    // before/after mood (e.g. Volt Mountain at night during a power shortage): a soft tint over the world, under labels
    if (m.tint && (!m.tint.when || check(m.tint.when))) {
      const t = this.add.rectangle(0, 0, m.width, m.height, m.tint.color, m.tint.alpha).setOrigin(0, 0).setDepth(3000);
      this.worldObjects.push(t);
    }
  }

  addObject(o: MapObject) {
    if (o.when && !check(o.when)) return;
    const key = o.img ?? `p_${o.prop}`;
    if (!this.textures.exists(key)) return;
    const img = this.add.image(o.x, o.y, key).setOrigin(0.5, 1);
    const baseScale = o.img ? (IMG_SCALE_BASE[o.img] ?? 1) : 1;
    img.setScale((o.scale ?? 1) * baseScale);
    if (o.flip) img.setFlipX(true);
    img.setDepth(o.y + (o.depthOffset ?? (o.collider ? (o.collider.oy ?? 0) : 0)));
    this.worldObjects.push(img);
    if (o.collider !== false && o.collider) {
      const c = o.collider;
      this.colliders.push({ x: o.x - c.w / 2 + (c.ox ?? 0), y: o.y + (c.oy ?? 0) - c.h, w: c.w, h: c.h });
    }
    if (o.anim === 'sway') {
      img.setOrigin(0.5, 1);
      this.tweens.add({ targets: img, angle: { from: -1.2, to: 1.2 }, duration: 1800 + (o.x % 700), yoyo: true, repeat: -1, ease: 'Sine.inOut', delay: o.y % 900 });
    }
    if (o.prop === 'windmill' || o.prop === 'windmillStopped') {
      const blades = this.add.image(o.x + 3, o.y - 150 * (o.scale ?? 1), 'p_windBlades').setDepth(o.y + 1).setScale(o.scale ?? 1);
      if (o.prop === 'windmill') this.tweens.add({ targets: blades, angle: 360, duration: 4200, repeat: -1 });
      else blades.setAngle(17).setTint(0xb8bfd1); // stopped: no power
      this.worldObjects.push(blades);
    }
    if (o.anim === 'drive') {
      this.tweens.add({ targets: img, x: o.x + 260, y: o.y + 60, duration: 4200, yoyo: true, repeat: -1, ease: 'Sine.inOut', onYoyo: () => img.setFlipX(true), onRepeat: () => img.setFlipX(false) });
    }
    if (o.prop === 'fountain') {
      this.time.addEvent({ delay: 500, loop: true, callback: () => this.sparkleAt(o.x + Phaser.Math.Between(-60, 60), o.y - Phaser.Math.Between(40, 140), o.y + 2) });
    }
    if (o.label) {
      const t = this.add.text(o.x, o.y - img.displayHeight - 6, o.label, {
        fontFamily: '"M PLUS Rounded 1c", sans-serif', fontSize: '18px', color: '#ffffff', fontStyle: '800',
        backgroundColor: '#1f3a78', padding: { x: 10, y: 4 },
      }).setOrigin(0.5, 1).setDepth(o.y + 5000);
      this.worldObjects.push(t);
      if (rubyOn() && hasKanji(o.label)) {
        const r = this.add.text(o.x, t.y - t.height, readingOf(o.label), {
          fontFamily: '"M PLUS Rounded 1c", sans-serif', fontSize: '11px', color: '#ffffff', fontStyle: '800',
          backgroundColor: '#1f3a78', padding: { x: 6, y: 1 },
        }).setOrigin(0.5, 1).setDepth(o.y + 5000);
        this.worldObjects.push(r);
      }
    }
  }

  buildInteractables() {
    for (const def of this.map.interact) {
      if (def.when && !check(def.when)) continue;
      const entry: (typeof this.interactables)[number] = { def };
      if (def.kind === 'npc' || def.kind === 'monster') {
        const key = def.kind === 'npc' ? `char_${def.char}` : `mon_${def.monster}`;
        const shadow = this.add.image(0, 0, 'p_shadow').setScale(def.kind === 'npc' ? 0.9 : 1.1, 0.9);
        const spr = this.add.image(0, 0, this.textures.exists(key) ? key : 'p_sparkle').setOrigin(0.5, 1);
        spr.setScale((def.kind === 'npc' ? NPC_H : MON_H + 6) / spr.height * (def.scale ?? 1));
        if (def.flip) spr.setFlipX(true);
        const cont = this.add.container(def.x, def.y, [shadow, spr]).setDepth(def.y);
        this.tweens.add({ targets: spr, scaleY: spr.scaleY * 1.03, duration: 900 + (def.x % 300), yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        if (def.kind === 'monster') this.tweens.add({ targets: spr, y: -8, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        entry.obj = cont;
        this.worldObjects.push(cont);
        this.colliders.push({ x: def.x - 20, y: def.y - 14, w: 40, h: 18 });
      } else if (def.marker === 'sparkle') {
        const g = this.add.image(def.x, def.y, 'p_gather').setDepth(def.y - 1).setAlpha(0.9);
        this.tweens.add({ targets: g, alpha: 0.35, scale: 1.25, duration: 900, yoyo: true, repeat: -1 });
        this.worldObjects.push(g);
      }
      if (def.alertWhen !== undefined || def.kind === 'monster') {
        const showAlert = def.alertWhen ? check(def.alertWhen) : false;
        if (showAlert) {
          const h = def.kind === 'npc' ? NPC_H : MON_H;
          const a = this.add.text(def.x, def.y - h - 18, '!', { fontFamily: '"M PLUS Rounded 1c", sans-serif', fontSize: '34px', color: '#ffffff', fontStyle: '900', backgroundColor: '#e94b3c', padding: { x: 11, y: 0 } }).setOrigin(0.5, 1).setDepth(90000);
          this.tweens.add({ targets: a, y: a.y - 8, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
          entry.alert = a;
          this.worldObjects.push(a);
        }
      }
      this.interactables.push(entry);
    }
  }

  buildFollower() {
    if (this.follower) { this.follower.destroy(); this.follower = undefined; }
    const id = store.get().save.companion as MonsterId | null;
    if (!id || !this.player) return;
    const shadow = this.add.image(0, 0, 'p_shadow').setScale(0.8, 0.8);
    this.followerSprite = this.add.image(0, 0, this.textures.exists(`mon_${id}`) ? `mon_${id}` : 'p_sparkle').setOrigin(0.5, 1);
    this.followerSprite.setScale(MON_H / this.followerSprite.height);
    this.follower = this.add.container(this.player.x - 50, this.player.y + 10, [shadow, this.followerSprite]);
    this.worldObjects.push(this.follower);
    this.trail = [];
  }

  refresh() {
    if (!this.map || !this.player) return;
    const x = this.player.x, y = this.player.y;
    const comp = this.follower ? { x: this.follower.x, y: this.follower.y } : null;
    this.loadMapInPlace(x, y);
    if (comp && this.follower) this.follower.setPosition(comp.x, comp.y);
  }

  loadMapInPlace(x: number, y: number) {
    const cam = this.cameras.main;
    const sx = cam.scrollX, sy = cam.scrollY;
    this.loadMap(this.map.id, x, y);
    cam.setScroll(sx, sy);
  }

  // ------------------------------------------------------------------ input & movement
  onPointer(p: Phaser.Input.Pointer) {
    if (store.get().ui.busy) return;
    const wx = p.worldX, wy = p.worldY;
    // tap on an interactable → walk there and interact
    for (const it of this.interactables) {
      const d = it.def;
      const r = d.kind === 'npc' ? 60 : d.kind === 'monster' ? 55 : (d.r ?? 60);
      const cy = d.kind === 'npc' ? d.y - NPC_H / 2 : d.kind === 'monster' ? d.y - MON_H / 2 : d.y;
      if (Math.hypot(wx - d.x, wy - cy) < r + 10) {
        this.target = { x: d.x, y: d.y + 30, interactId: d.id };
        return;
      }
    }
    this.target = { x: wx, y: wy };
  }

  /** pad: extra clearance around the body (used by 行き先ナビ planning so a route never hugs a tree trunk) */
  collides(x: number, y: number, pad = 0) {
    const fw = 30 + 2 * pad, fh = 16 + 2 * pad;
    const bx = x - fw / 2, by = y - 16 - pad;
    for (const r of this.colliders) {
      if (bx < r.x + r.w && bx + fw > r.x && by < r.y + r.h && by + fh > r.y) return true;
    }
    return false;
  }

  applyFacing() {
    if (!this.playerSprite) return;
    const key = `hero_${this.facing}`;
    if (this.playerSprite.texture.key !== key) {
      this.playerSprite.setTexture(key);
      this.playerSprite.setScale(HERO_H / this.playerSprite.height);
    }
    this.playerSprite.setFlipX(this.facing === 'side' && this.flipX);
  }

  update(_t: number, dtMs: number) {
    if (!this.player) return;
    const dt = Math.min(dtMs, 50) / 1000;
    const busy = store.get().ui.busy;
    let vx = 0, vy = 0;
    if (!busy) {
      const k = this.keys, c = this.cursors;
      if (c.left.isDown || k.A.isDown) vx -= 1;
      if (c.right.isDown || k.D.isDown) vx += 1;
      if (c.up.isDown || k.W.isDown) vy -= 1;
      if (c.down.isDown || k.S.isDown) vy += 1;
      if (vx || vy) { this.target = null; this.stopPath(); }
      if (!vx && !vy && (this.stick.x || this.stick.y)) { vx = this.stick.x; vy = this.stick.y; this.stopPath(); }
      if (!vx && !vy && this.path) {
        const wp = this.path[0];
        const dx = wp.x - this.player.x, dy = wp.y - this.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 8) { this.path.shift(); this.pathBest = Infinity; this.pathStuck = 0; if (!this.path.length) { const id = this.pathId; this.stopPath(); if (id) this.interactWith(id); } }
        else {
          vx = dx / dist; vy = dy / dist;
          // no progress toward the waypoint for 0.6 s (pushed against a wall or a person) → plan again from here
          if (dist < this.pathBest - 1) { this.pathBest = dist; this.pathStuck = 0; } else this.pathStuck += dt;
          if (this.pathStuck > 0.6) {
            const id = this.pathId!;
            if (this.pathReplans++ < 8) { this.navTo(id, true); }
            else { this.stopPath(); toast('うまく進めなかった。少し動いてから、もう一度「行き先」をえらんでね'); } // never push against a wall forever
          }
        }
      }
      if (!vx && !vy && this.target) {
        const dx = this.target.x - this.player.x, dy = this.target.y - this.player.y;
        const dist = Math.hypot(dx, dy);
        const reach = this.target.interactId ? 70 : 6;
        if (dist < reach) {
          const id = this.target.interactId;
          this.target = null;
          if (id) this.interactWith(id);
        } else {
          vx = dx / dist; vy = dy / dist;
          // straight walk (tap / no route found): stop when it makes no progress for 1.2 s instead of sliding along a wall forever
          if (this.targetRef !== this.target) { this.targetRef = this.target; this.targetBest = Infinity; this.targetStuck = 0; }
          if (dist < this.targetBest - 1) { this.targetBest = dist; this.targetStuck = 0; } else this.targetStuck += dt;
          if (this.targetStuck > 1.2) {
            const nav = !!this.target.interactId;
            this.target = null; vx = 0; vy = 0; store.setUi({ navWalking: false });
            if (nav) toast('うまく進めなかった。少し動いてから、もう一度「行き先」をえらんでね');
          }
        }
      }
      if (Phaser.Input.Keyboard.JustDown(k.SPACE) || Phaser.Input.Keyboard.JustDown(k.ENTER) || Phaser.Input.Keyboard.JustDown(k.Z) || Phaser.Input.Keyboard.JustDown(k.E)) this.tryInteract();
    } else {
      this.target = null;
      if (this.path) this.stopPath();
    }
    const len = Math.hypot(vx, vy);
    const moving = len > 0.1;
    if (moving) {
      vx /= Math.max(1, len); vy /= Math.max(1, len);
      const sp = PLAYER_SPEED * dt;
      const nx = this.player.x + vx * sp, ny = this.player.y + vy * sp;
      let moved = false;
      // already overlapping something (an old save position, a spawn next to a new object): let the hero walk out
      const inside = this.collides(this.player.x, this.player.y);
      if (inside || !this.collides(nx, this.player.y)) { this.player.x = nx; moved = true; }
      if (inside || !this.collides(this.player.x, ny)) { this.player.y = ny; moved = true; }
      if (!moved) { this.blockedTime += dt; if (this.blockedTime > 0.35) this.target = null; } else this.blockedTime = 0;
      if (Math.abs(vx) > Math.abs(vy) * 1.1) { this.facing = 'side'; this.flipX = vx < 0; }
      else this.facing = vy < 0 ? 'back' : 'front';
      this.applyFacing();
      this.walkT += dt * 12;
      this.playerSprite.y = -Math.abs(Math.sin(this.walkT)) * 6;
      this.playerSprite.angle = Math.sin(this.walkT) * 3;
      this.stepT += dt;
      if (this.stepT > 0.32) { this.stepT = 0; sfx('step'); }
      this.trail.push({ x: this.player.x, y: this.player.y });
      if (this.trail.length > 600) this.trail.shift();
    } else {
      this.playerSprite.y *= 0.7;
      this.playerSprite.angle *= 0.7;
    }
    this.player.setDepth(this.player.y);
    // follower trails behind
    if (this.follower && this.followerSprite) {
      const lag = 14;
      const tgt = this.trail.length > lag ? this.trail[this.trail.length - lag] : null;
      if (tgt) {
        const dx = tgt.x - this.follower.x, dy = tgt.y - this.follower.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 40) {
          this.follower.x += dx * 0.12; this.follower.y += dy * 0.12;
          this.followerSprite.setFlipX(dx > 0);
          this.followerSprite.y = -Math.abs(Math.sin(this.walkT * 0.9)) * 7;
        } else this.followerSprite.y *= 0.8;
      }
      this.follower.setDepth(this.follower.y);
    }
    this.updatePrompt(busy);
  }

  stopPath() {
    if (!this.path && !this.pathId) return;
    this.path = null; this.pathId = null;
    store.setUi({ navWalking: false });
  }

  /** 行き先ナビ: A* on a 20px grid using the same collision test as walking. Ends next to the target and interacts. */
  navTo(id: string, replan = false) {
    if (store.get().ui.busy) return;
    if (!replan) this.pathReplans = 0;
    this.pathBest = Infinity; this.pathStuck = 0;
    const it = this.interactables.find((i) => i.def.id === id);
    if (!it) return;
    const d = it.def;
    const G = 20, W = Math.ceil(this.map.width / G), H = Math.ceil(this.map.height / G);
    // clearance: 6px on the first plan, less on later replans (a narrow gap is still found if it is the only way)
    // (a target close to water or a wall may have no cell with clearance: then plan again with no clearance)
    let pad = this.pathReplans < 3 ? 6 : this.pathReplans < 6 ? 3 : 0;
    let free = new Map<number, boolean>();
    const ok = (cx: number, cy: number) => {
      if (cx < 0 || cy < 0 || cx >= W || cy >= H) return false;
      const k = cy * W + cx;
      let v = free.get(k);
      if (v === undefined) { v = !this.collides(cx * G + G / 2, cy * G + G / 2, pad); free.set(k, v); }
      return v;
    };
    let sx = Math.floor(this.player.x / G), sy = Math.floor(this.player.y / G);
    if (!ok(sx, sy)) { // standing on a cell whose center collides: start from the closest free neighbour
      let best: [number, number] | null = null, bd = Infinity;
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) if (ok(sx + ox, sy + oy)) { const dd = Math.hypot((sx + ox) * G + G / 2 - this.player.x, (sy + oy) * G + G / 2 - this.player.y); if (dd < bd) { bd = dd; best = [sx + ox, sy + oy]; } }
      if (best) [sx, sy] = best;
    }
    // goal circle around the place; after two stuck replans it widens by 40 px (a place by the water may only be
    // reachable through a narrow gap: stand a little further away in the open instead)
    let reach = Math.max(40, Math.min(90, (d.r ?? 70))) + (this.pathReplans >= 2 ? 40 : 0);
    const isGoal = (cx: number, cy: number) => Math.hypot(cx * G + G / 2 - d.x, cy * G + G / 2 - d.y) < reach;
    // A* (8 directions, no corner cutting)
    const h = (cx: number, cy: number) => Math.hypot(cx * G - d.x, cy * G - d.y) / G;
    // binary heap of [cell, f]
    const open: [number, number][] = [];
    const push = (e: [number, number]) => { open.push(e); let i = open.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (open[p][1] <= open[i][1]) break; [open[p], open[i]] = [open[i], open[p]]; i = p; } };
    const pop = () => { const top = open[0]; const last = open.pop()!; if (open.length) { open[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < open.length && open[l][1] < open[m][1]) m = l; if (r < open.length && open[r][1] < open[m][1]) m = r; if (m === i) break; [open[m], open[i]] = [open[i], open[m]]; i = m; } } return top; };
    let gs = new Map<number, number>(), from = new Map<number, number>();
    let end = -1;
    for (;;) {
    open.length = 0;
    push([sy * W + sx, h(sx, sy)]);
    gs = new Map<number, number>([[sy * W + sx, 0]]);
    from = new Map<number, number>();
    let guard = 0;
    while (open.length && guard++ < 60000) {
      const [k] = pop();
      const cx = k % W, cy = (k - cx) / W;
      if (isGoal(cx, cy)) { end = k; break; }
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = cx + ox, ny = cy + oy;
        if (!ok(nx, ny) || (ox && oy && (!ok(cx + ox, cy) || !ok(cx, cy + oy)))) continue;
        const nk = ny * W + nx, ng = gs.get(k)! + (ox && oy ? 1.414 : 1);
        if (ng < (gs.get(nk) ?? Infinity)) { gs.set(nk, ng); from.set(nk, k); push([nk, ng + h(nx, ny)]); }
      }
    }
    if (end >= 0) break;
    if (pad > 0) { pad = 0; free = new Map<number, boolean>(); continue; } // no path with clearance → the same search with none
    if (reach < 130) { reach += 40; continue; } // still none → a wider goal circle
    break;
    }
    if (end < 0) { this.target = { x: d.x, y: d.y + 30, interactId: d.id }; return; } // fall back to the straight walk
    const pts: { x: number; y: number }[] = [];
    for (let k: number | undefined = end; k !== undefined && k !== sy * W + sx; k = from.get(k)) { const cx = k % W; pts.unshift({ x: cx * G + G / 2, y: (k - cx) / W * G + G / 2 }); }
    pts.unshift({ x: sx * G + G / 2, y: sy * G + G / 2 }); // first step onto the grid
    this.target = null;
    this.path = pts.length ? pts : [{ x: this.player.x, y: this.player.y }];
    this.pathId = id;
    store.setUi({ navWalking: true });
  }

  findNearest(): Interactable | null {
    let best: Interactable | null = null;
    let bd = Infinity;
    for (const it of this.interactables) {
      const d = it.def;
      const r = d.r ?? (d.kind === 'npc' || d.kind === 'monster' ? 80 : 60);
      const dist = Math.hypot(this.player.x - d.x, this.player.y - d.y);
      if (dist < r + 20 && dist < bd) { bd = dist; best = d; }
    }
    return best;
  }

  updatePrompt(busy: boolean) {
    const n = busy ? null : this.findNearest();
    this.nearest = n;
    const ui = store.get().ui;
    const hintId = n?.id ?? null;
    if ((ui.interactHint?.id ?? null) !== hintId) store.setUi({ interactHint: n ? { id: n.id, label: n.label } : null });
    if (!n) { this.prompt.setVisible(false); return; }
    const h = n.kind === 'npc' ? NPC_H : n.kind === 'monster' ? MON_H : 30;
    this.promptText.setText(`▶ ${n.label}`);
    const rb = rubyOn() && hasKanji(n.label);
    this.promptText.setY(rb ? 4 : 0);
    this.promptRuby.setText(rb ? `　${readingOf(n.label)}` : '');
    const bg = (this.prompt as unknown as { bg: Phaser.GameObjects.Graphics }).bg;
    const w = this.promptText.width + 28;
    bg.clear();
    bg.fillStyle(0x1d2b53, 1).fillRoundedRect(-w / 2 - 3, -22, w + 6, 44, 22);
    bg.fillStyle(0xfff8e7, 1).fillRoundedRect(-w / 2, -19, w, 38, 19);
    this.prompt.setPosition(n.x, n.y - h - (n.alertWhen && check(n.alertWhen) ? 74 : 34));
    this.prompt.setVisible(true);
  }

  tryInteract() {
    if (store.get().ui.busy) return;
    const n = this.findNearest();
    if (n) this.interactWith(n.id);
  }

  interactWith(id: string) {
    const it = this.interactables.find((i) => i.def.id === id);
    if (!it) return;
    sfx('click');
    // face the target
    const dx = it.def.x - this.player.x;
    if (Math.abs(dx) > 10) { this.facing = 'side'; this.flipX = dx < 0; this.applyFacing(); }
    bus.emit('interact', { kind: it.def.kind === 'npc' || it.def.kind === 'monster' ? 'npc' : it.def.kind === 'door' ? 'door' : it.def.kind === 'exit' ? 'exit' : 'object', id });
  }

  sparkleAt(x: number, y: number, depth: number) {
    const s = this.add.image(x, y, 'p_sparkle').setDepth(depth).setScale(0.2).setAlpha(0.9);
    this.tweens.add({ targets: s, scale: 0.6, alpha: 0, angle: 90, duration: 700, onComplete: () => s.destroy() });
  }

  playFx(fx: { kind: string; x?: number; y?: number }) {
    if (fx.kind === 'restore' || fx.kind === 'sparkle') {
      for (let i = 0; i < 40; i++) {
        this.time.delayedCall(i * 40, () => this.sparkleAt(this.player.x + Phaser.Math.Between(-400, 400), this.player.y + Phaser.Math.Between(-300, 200), 99999));
      }
    }
  }

  teleport(x: number, y: number) {
    this.player.setPosition(x, y);
    this.trail = [];
    if (this.follower) this.follower.setPosition(x - 40, y + 10);
  }
}

function exposeDebug(scene: WorldScene) {
  setPositionProvider(() => (scene.player && scene.map ? { map: scene.map.id, x: Math.round(scene.player.x), y: Math.round(scene.player.y) } : null));
  if (!TEST_HOOKS) return; // student build: no test hooks
  const w = window as unknown as { __MW?: Record<string, unknown> };
  w.__MW = w.__MW ?? {};
  Object.assign(w.__MW, {
    scene,
    teleport: (x: number, y: number) => scene.teleport(x, y),
    player: () => ({ map: scene.map.id, x: Math.round(scene.player.x), y: Math.round(scene.player.y) }),
    interact: (id: string) => {
      const it = scene.interactables.find((i) => i.def.id === id);
      if (!it) return false;
      scene.teleport(it.def.x, it.def.y + 40);
      scene.interactWith(id);
      return true;
    },
    interactables: () => scene.interactables.map((i) => i.def.id),
  });
}
