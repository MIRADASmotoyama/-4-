import { useState } from 'react';
import { Btn, CloseBtn, Coin, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { SHOP_STOCK, ITEM_MAP } from '../../content/items';
import { closeOverlay, toast } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { CHARACTERS } from '../../content/npcs';
import { Art, hasOfficialArt } from '../components/Art';

/** Short money tips (financial literacy) shown next to the price. */
export const MONEY_TIPS = [
  '「ほしい物」と「必要な物」を分けて考えよう。',
  '少しずつためると、大きな物も買えるようになるよ。',
  '買う前に、ほかの使い道とくらべてみよう。',
  'おさいふのミラと、プロジェクトの予算は別のお金。計画のやり直しでおさいふは減らないよ。',
];

export function canBuy(mira: number, price: number, n = 1) {
  return price * n <= mira;
}

export function ShopScreen() {
  const g = useGame();
  const s = g.save;
  const [sel, setSel] = useState<string>(SHOP_STOCK[0].id);
  const [n, setN] = useState(1);
  const it = ITEM_MAP[sel];
  const total = (it.price ?? 0) * n;
  const buy = () => {
    if (!canBuy(s.mira, it.price ?? 0, n)) { sfx('ng'); toast('ミラが足りないよ。冒険やお手伝いで集めよう！'); return; }
    store.setSave((sv) => { sv.mira -= total; sv.items[it.id] = (sv.items[it.id] ?? 0) + n; });
    sfx('get');
    toast(`${it.name}×${n} を買った！`);
  };
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#fff3b0 0%,#ffd23f 100%)' }} data-testid="shop">
      {hasOfficialArt('bg.shop') && <Art slot="bg.shop" fit="cover" style={{ position: 'absolute', inset: 0 }} />}
      <div className="sheet">
        <div className="sheet-head"><span className="panel-title"><Icon name="shop" size={30} />ミラマート</span><div className="spacer" /><b style={{ fontSize: 16 }}>キミのおさいふ</b><Coin value={s.mira} /><div style={{ width: 150 }} /></div>
        <CloseBtn onClick={closeOverlay} />
        <div className="sheet-body">
          <div style={{ width: 300, position: 'relative' }}>
            <img src={CHARACTERS.clerk.portrait} alt="" style={{ height: '100%', maxHeight: 560, objectFit: 'contain', filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.25))' }} />
            <div className="panel" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, fontSize: 16, padding: 12 }}>
              {s.flags['p.cleared'] ? '野菜もたくさん届いたよ！ 冒険に役立つ道具や、研究所の飾りもあるよ。' : 'いらっしゃい！'}
              <div className="muted" style={{ fontSize: 13 }}>※ミラはゲームの中だけのお金。本物のお金では買えません。</div>
            </div>
          </div>
          <div className="scroll grid" style={{ flex: 1, gridTemplateColumns: 'repeat(3, 1fr)', alignContent: 'start' }}>
            {SHOP_STOCK.map((x) => (
              <div key={x.id} className={`card click ${sel === x.id ? 'sel' : ''}`} onClick={() => { setSel(x.id); setN(1); }} data-testid={`shop-${x.id}`} style={{ textAlign: 'center' }}>
                <Art slot={`item.${x.id}`} size={72} iconScale={0.85} style={{ margin: '0 auto' }} />
                <div style={{ fontWeight: 900, fontSize: 18 }}>{x.name}</div>
                <div className="chip"><span className="coin" style={{ width: 22, height: 22, fontSize: 11 }}>M</span>{x.price}</div>
                {(s.items[x.id] ?? 0) > 0 && <div className="muted" style={{ fontSize: 13 }}>持っている：{s.items[x.id]}</div>}
              </div>
            ))}
          </div>
          <Panel style={{ width: 360 }}>
            <div className="col">
              <div className="row"><Art slot={`item.${it.id}`} size={80} iconScale={0.85} /><div style={{ fontSize: 24, fontWeight: 900 }}>{it.name}</div></div>
              <div style={{ fontSize: 17, fontWeight: 700 }}>{it.desc}</div>
              {it.effect && <div className="shop-effect" data-testid="shop-effect"><b>買うとどうなる？</b>{it.effect}</div>}
              {(it.id === 'scope' || it.id === 'map_pin') && (s.items[it.id] ?? 0) > 0 && <div className="muted" style={{ fontSize: 13 }}>もう持っているよ。1つあれば効果があるので、2つ目はいらないね。</div>}
              <div className="row"><Btn size="small" onClick={() => setN(Math.max(1, n - 1))}>－</Btn><div className="big-num" style={{ width: 60, textAlign: 'center' }}>{n}</div><Btn size="small" onClick={() => setN(Math.min(9, n + 1))}>＋</Btn></div>
              <div style={{ fontSize: 20, fontWeight: 900 }}>合計 {total} ミラ</div>
              <div style={{ fontSize: 15, fontWeight: 800 }} data-testid="shop-after">買ったあとのおさいふ：{Math.max(0, s.mira - total)} ミラ</div>
              <div className="muted" style={{ fontSize: 13 }} data-testid="shop-tip"><Icon name="hint" size={16} />{MONEY_TIPS[(it.id.length + n) % MONEY_TIPS.length]}</div>
              <Btn variant="gold" onClick={buy} disabled={!canBuy(s.mira, it.price ?? 0, n)} testId="btn-buy">買う</Btn>
              {!canBuy(s.mira, it.price ?? 0, n) && <div className="muted">ミラが足りないよ</div>}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
