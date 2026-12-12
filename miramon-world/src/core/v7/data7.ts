// v7: the 12 training-game data files (src/data/v7/bond_<monster>.json, from the bond pack; fictional model numbers).
// Each file: 5 short games × 2 cases, 13 quizzes, 2 signature cases. exampleSolution / exampleFailure are for tests only
// and are never shown to the player.
import type { MonsterId } from '../types';
import type { Quiz, ShortGame } from './engine7';
import type { SigCase } from './sig7';
import tech from '../../data/v7/bond_tech.json';
import agri from '../../data/v7/bond_agri.json';
import ener from '../../data/v7/bond_ener.json';
import logi from '../../data/v7/bond_logi.json';
import aqua from '../../data/v7/bond_aqua.json';
import seed from '../../data/v7/bond_seed.json';
import dro from '../../data/v7/bond_dro.json';
import friz from '../../data/v7/bond_friz.json';
import gear from '../../data/v7/bond_gear.json';
import coin from '../../data/v7/bond_coin.json';
import cure from '../../data/v7/bond_cure.json';
import link from '../../data/v7/bond_link.json';

export interface BondPack { monster: { id: MonsterId; name: string; domain: string }; games: ShortGame[]; quizzes: Quiz[]; signature: SigCase[] }

export const BOND_ORDER: MonsterId[] = ['tech', 'agri', 'ener', 'logi', 'aqua', 'seed', 'dro', 'friz', 'gear', 'coin', 'cure', 'link'];
const RAW = { tech, agri, ener, logi, aqua, seed, dro, friz, gear, coin, cure, link } as unknown as Record<MonsterId, BondPack>;

export function bondPack(id: MonsterId): BondPack {
  return RAW[id];
}

/** the signature game titles and one-line goals (pack 01_SIGNATURE_GAMES.md) */
export const SIG_INFO: Record<MonsterId, { title: string; intro: string; skill: string }> = {
  tech: { title: 'センサー事件簿', intro: '数字が変だ！ 機械がこわれたのか、それとも本当に暑いのか、一緒に調べよう。', skill: '観測と根拠' },
  agri: { title: '三日間の畑', intro: '水をあげるだけじゃなく、天気も見ながら育てよう！', skill: '天気と水の計画' },
  ener: { title: '停電ゼロ司令室', intro: '昼にあまった電気、夜まで取っておけるかな？', skill: '発電・蓄電・配分' },
  logi: { title: 'ふたりの配送隊', intro: '2台の車で、荷物を期限までに届けよう。冷やす荷物に気をつけて！', skill: '積み込みと配送ルート' },
  aqua: { title: '水路のバルブ工房', intro: '水源の水を、家・畑・工場に必要なだけ流そう。もれている管はないかな？', skill: '水の配分と修理' },
  seed: { title: '気候に負けない種', intro: 'ふつうの年・日照り・寒い年。どの天気でも食べ物がとれる畑にしよう！', skill: '品種と天候の比較' },
  dro: { title: '見えない原因を撮影せよ', intro: '電池がなくなる前に、調べる場所を撮って基地に帰ろう！', skill: '電池残量と調査ルート' },
  friz: { title: '冷蔵リレー', intro: '工場から店まで、冷やしたままバトンをつなごう！', skill: '食品の保存管理' },
  gear: { title: '流れる工場', intro: 'どこで品物がつまっているかな？ ラインを改良して出荷をふやそう！', skill: '工場ラインの改善' },
  coin: { title: '小さなお店の経営', intro: 'いくらで売ると、たくさんの人に届いて、お店も続けられるかな？', skill: '価格・売上・費用・利益' },
  cure: { title: '島の支援センター', intro: '島の診療所から届いた依頼。船で物資を期限までに届けよう！', skill: '依頼と期限の支援計画' },
  link: { title: '途切れない通信網', intro: '線が1本切れても、診療所との通信が止まらないようにしよう！', skill: '接続と予備の道' },
};
