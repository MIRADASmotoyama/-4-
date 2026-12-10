// Dialogue scripts. {name}=player nickname, {partner}=partner monster name.
// Ruby markup: {漢字|かんじ}
import { rewardActions } from './rewards';
import type { Action, Dialogue, DialogueChoice, DialogueLine, ScreenId } from '../core/types';

type L = [string | null, string];
function d(id: string, lines: L[], onEnd?: Action[], choices?: DialogueChoice[]): Dialogue {
  return { id, lines: lines.map(([s, t]): DialogueLine => ({ s, t })), onEnd, choices };
}
const clue = (id: string): Action => ({ type: 'clue', id });
const flag = (key: string, value: boolean | number | string = true): Action => ({ type: 'flag', key, value });
const mira = (amount: number): Action => ({ type: 'mira', amount });
const item = (id: string, n = 1): Action => ({ type: 'item', id, n });
const exp = (amount: number): Action => ({ type: 'exp', amount, target: 'party' });
const open = (screen: ScreenId, params?: Record<string, unknown>): Action => ({ type: 'open', screen, params });

export const DIALOGUES: Record<string, Dialogue> = {};
function add(...ds: Dialogue[]) {
  for (const x of ds) DIALOGUES[x.id] = x;
}

// ------------------------------------------------------------------ PROLOGUE
add(
  d('home_morning', [
    [null, '――ミラタウンの朝。'],
    ['mother', '{name}、おはよう！ キミあてに{手紙|てがみ}が{届|とど}いているわよ。'],
    ['mother', 'なんと、ミラモン{研究所|けんきゅうじょ}の ミラ{博士|はかせ}からですって！'],
    ['player', 'えっ、ミラ博士から！？'],
  ], [open('story', { kind: 'letter' })]),
  d('home_after_letter', [
    ['mother', 'まあ、世界を{冒険|ぼうけん}……！ キミならきっとだいじょうぶ。'],
    ['mother', '研究所は{広場|ひろば}の北よ。{気|き}をつけて いってらっしゃい！'],
    [null, '（{移動|いどう}：矢印キー・WASD／画面のスティック。話す・しらべる：スペースキー／Aボタン）'],
  ], [flag('p.letter'), { type: 'goto', map: 'town' }, { type: 'save' }]),
  d('house_door', [['player', '（家にはお母さんがいる。今は冒険のとちゅうだ！）']]),
  d('lab_intro', [
    ['dr_mira', 'よく来たね、{name}くん！ 手紙を読んでくれてありがとう。'],
    ['dr_mira', '今、世界のあちこちで {食料|しょくりょう}、水、電気……いろいろな{問題|もんだい}が起きているんだ。'],
    ['dr_mira', 'ミラモンには、みんな{違|ちが}う{得意|とくい}なことがある。人とミラモンが力をつなげれば、きっと{解決|かいけつ}できる。'],
    ['dr_mira', 'まずは{最初|さいしょ}の{相棒|あいぼう}を選ぼう。見た目で選んでも だいじょうぶ！ どの子とでも冒険は進められるよ。'],
  ], [open('starter')]),
  d('lab_after_choose', [
    ['dr_mira', 'すてきな相棒だね！ {partner}もうれしそうだ。'],
    ['dr_mira', 'さっそく、{partner}の{力|ちから}をためしてみよう。ミラモンの力は、使いながら{覚|おぼ}えるのがいちばんさ。'],
  ], [open('minigame', { game: 'ability' })]),
  d('lab_after_ability', [
    ['dr_mira', 'おみごと！ これで{図鑑|ずかん}に{partner}が{登録|とうろく}されたよ。'],
    ['dr_mira', 'これは{冒険|ぼうけん}バッグと ミラモン図鑑。それと、冒険ノートだ。{聞|き}いた話や見つけた{手|て}がかりが{記録|きろく}されるよ。'],
    ['dr_mira', 'そうそう、さっき{助手|じょしゅ}のカイくんが「街のようすが へんだ」と言っていた。お店や農場の人の話を聞いてみてくれるかい？'],
    ['dr_mira', '冒険の先で、新しいミラモンにも出会えるよ。困りごとに合う力をもつ子が、きっと見つかるはずさ。'],
  ], [flag('p.starter'), flag('p.bag'), item('notebook'), { type: 'close' }, { type: 'save' }]),
  d('assistant_before', [['assistant', 'やあ！ 博士が中で待っているよ。研究所のドアから入ってね。']]),
  d('assistant_mid', [
    ['assistant', 'ミラマート、ミラファーム、配送センター……。どこかで{何|なに}かが止まっているみたい。'],
    ['assistant', '3人の話を聞いたら、配送センターを{調|しら}べてみるといいよ。'],
  ]),
  d('assistant_after', [['assistant', '研究所の中に キミ{専用|せんよう}の研究スペースを作ったよ！ 図鑑や{育成|いくせい}、ミラリンクの{実験|じっけん}ができるんだ。']]),
  d('clerk_early', [['clerk', 'いらっしゃい……って、まだ博士に会ってないの？ 研究所は北よ！']]),
  d('clerk_problem', [
    ['clerk', '野菜が{届|とど}かなくて、お店の{棚|たな}が空っぽなんだ。どうしたのかな？'],
    ['clerk', '{毎朝|まいあさ}、配送センターのトラックが運んでくれるはずなのに……。'],
  ], [clue('p_shelf')]),
  d('clerk_after', [['clerk', '前よりたくさん野菜が届くようになったよ！ ありがとう、{name}くん！ お店も見ていってね。']]),
  d('shop_door_prologue', [['clerk', 'ごめんね、今は{品物|しなもの}が少なくて……。野菜が届いたら、お店をちゃんと開けるからね！']]),
  d('farmer_town_early', [['farmer_town', 'わっはっは、元気だな！ 博士のところへはもう行ったかい？']]),
  d('farmer_town_problem', [
    ['farmer_town', '野菜はできているよ。倉庫には30箱あるんだ。'],
    ['farmer_town', 'だけど、配送センターに{渡|わた}したまま、お店に{並|なら}ばないんだよ。おかしいなあ。'],
  ], [clue('p_boxes')]),
  d('farmer_town_after', [['farmer_town', '作る人、運ぶ人、売る人。みんながつながって、はじめて食べ物が食卓に届くんだなあ。']]),
  d('courier_early', [['courier', 'うーん、困ったなあ……。あ、ごめん、今ちょっと手がはなせないんだ。']]),
  d('courier_problem', [
    ['courier', '配送機械が止まってしまってね。電気は来ているのに、動かないんだ。'],
    ['courier', '赤い{故障|こしょう}ランプが光っているけど、どこが悪いのか分からなくて……。'],
  ], [clue('p_lamp')]),
  d('courier_after', [['courier', '配達は絶好調！ {partner}のおかげで、困ったときのやり方も見つかったんだ。']]),
  d('delivery_before_starter', [['player', '（{入口|いりぐち}に「関係者以外立入禁止」と書いてある。まずは研究所へ行こう。）']]),
  d('delivery_locked', [
    ['partner', '（{partner}が首をかしげている。）'],
    [null, '手がかりがまだ足りないみたい。ミラマート・ミラファーム・配送センターの人に話を聞いてみよう。'],
  ]),
  d('delivery_start', [
    ['courier', 'キミが手伝ってくれるのかい？ ありがとう！'],
    ['player', '集めた手がかりで、原因を考えてみよう！'],
  ], [open('minigame', { game: 'deliveryFix' })]),
  d('delivery_after', [['courier', '今日も配達は{順調|じゅんちょう}だよ！ また何かあったら頼むね。']]),
  d('prologue_clear', [
    ['clerk', '野菜が届いた！ 棚がいっぱいになったよ！'],
    ['dr_mira', 'やったね、{name}くん！ 作る人、運ぶ人、売る人。みんなの力がつながったね。'],
    ['dr_mira', 'でも……世界には、もっと大きな問題がある。100人の地域に48人分しか食料が届かない場所もあるんだ。'],
    ['dr_mira', 'ワールドゲートを開いておいたよ。さあ、新しい地域へ行ってみよう！'],
  ], [flag('p.cleared'), { type: 'stage', id: 'prologue', status: 'cleared' }, { type: 'stage', id: 'stage01', status: 'open' }, ...rewardActions('prologue')]),
  d('dr_gate', [
    ['dr_mira', 'ゲートの先には、世界のいろいろな地域がつながっている。'],
    ['dr_mira', '調べて、考えて、力をつないで。キミの{発見|はっけん}が、世界を変えるんだ。'],
  ]),
  d('gate_locked', [['player', '（{大|おお}きなゲートだ……。今はまだ光っていない。）']]),
  d('requests_wip', [[null, '「町の掲示板」……まだ何も貼られていない。配送センターの騒ぎが落ち着いたら、ミラ博士の「発展問題」が貼り出されるらしい。']]),
  d('training_wip', [[null, '「トレーニングセンター　ただいま{準備中|じゅんびちゅう}！ オープンをお楽しみに」（このエリアは開発中です）']]),
  d('town_sign', [[null, '「ミラタウン　北：ミラモン研究所　東：ミラマート　南東：配送センター　南西：ミラファーム　西：ミラの森　南：ワールドゲート」']]),
  d('forest_need_partner', [['player', '（森は少し深そうだ。先に研究所でミラ博士に会おう。）']]),
  d('gather_pond', [[null, '池のほとりで きれいな小石を見つけた！'], [null, '「きらきら小石」を手に入れた。']], [item('pebble'), { type: 'flag', key: 'open.gather_pond' }]),
  // forest
  d('forest_sign', [[null, '「ミラの森　発電小屋は西、宝箱は……ないしょ！」']]),
  d('hut_ener', [
    ['player', '小さな発電小屋だ。{回路|かいろ}がバラバラになっている……。'],
    [null, '小屋のそばに、黄色いミラモンがいる！'],
  ]),
  d('hut_ener_early', [
    ['player', '小さな発電小屋だ。{回路|かいろ}がバラバラになっている……。'],
    ['partner', '（{partner}が首をかしげている。今はまだ直し方が分からないみたい。）'],
    [null, '電気にくわしい子に出会えたら、また来てみよう。'],
  ]),
  d('hut_after', [['partner', '（発電小屋の明かりがついている。エネルモンが直してくれたんだ！）']]),
  d('seed_shadow', [
    [null, 'ガサガサッ！ 草むらから花のような何かが飛び出して、森の奥へ消えていった。'],
    ['player', '今のは……ミラモン？ 図鑑に「？？？」が記録された！'],
  ], [{ type: 'seen', id: 'seed' }, flag('forest.seedSeen')]),
  d('chest_f1', [[null, '宝箱をあけた！ 50ミラ と「ミラのおやつ」を手に入れた。']], [mira(50), item('snack', 1), flag('open.chest_f1')]),
  d('chest_f2', [[null, '宝箱をあけた！「ふかふかクッション（研究所の{飾|かざ}り）」を手に入れた。']], [item('decor_cushion', 1), flag('open.chest_f2')]),
  d('chest_f3', [[null, 'かくし道の先の宝箱だ！「ミラクリスタル」と 80ミラ を手に入れた。'], [null, '（ミラクリスタルは、ミラモンの{第3形態|だいさんけいたい}への進化に使う、ふしぎな結晶だ。）']], [mira(80), item('mira_crystal', 1), flag('open.chest_f3')]),
  d('hidden_bush', [
    ['partner', '（{partner}が しげみの向こうを気にしている……）'],
    [null, '{partner}といっしょに しげみをかきわけると、かくれた{小道|こみち}があらわれた！'],
  ], [flag('forest.hidden'), exp(10)]),
  d('gather_berry', [[null, 'あまい木の実を見つけた！「ミラベリー」を3こ手に入れた。']], [item('berry', 3), flag('open.gather_berry')]),
  d('gather_herb', [[null, 'いいにおいの薬草だ。「薬草」を2こ手に入れた。']], [item('herb', 2), flag('open.gather_herb')]),
  d('gather_stone', [[null, '光る石をひろった！「エネルギーのかけら」を手に入れた。']], [item('spark_shard', 1), flag('open.gather_stone')]),
);

// ------------------------------------------------------------------ STAGE 01
add(
  d('s1_arrival', [
    [null, '市場の前。野菜の棚が半分以上 空っぽだ。値札には「きのうより 高くなりました」と書き直したあとがある。'],
    ['dr_mira', '（通信）ここがグリーンランド。100人が暮らしているのに、市場に届く野菜は 48人分だけなんだ。'],
    ['dr_mira', '農家の人は「つくっている」と言う。では、食べ物はどこで消えたんだろう？'],
    [null, '※このステージの数値は、考えるための{架空|かくう}のモデルです。'],
  ], [flag('s1.arrived'), { type: 'save' }]),
  // v5.1: a short obstruction by Grantor (not a battle screen) — the vines are the boss's doing, the shortage is not only that
  d('s1_vines', [
    [null, '地面がゆれた。市場へ続く道に、太いツルがのびてくる！'],
    ['boss_grantor', 'この土地の力は、わたしが集める。流れを止めてやろう！'],
  ], [open('vines51', { stage: 'stage01' })]),
  d('s1_farmer', [
    ['farmer', '雨が少なくて、水が足りないんだ。畑を広げるだけでは育たないよ。'],
    ['farmer', '北の水源から水路で水を引いているんだけど……最近はほとんど流れてこないの。'],
  ], [clue('k_water'), exp(5)]),
  d('s1_farmer_after', [['farmer', '水路に水が戻って、畑が生き返ったわ！ 水と、育てる力と、運ぶ力。ぜんぶ大事なのね。']]),
  d('s1_manager', [
    ['farm_manager', '働く人が少なくて、畑の管理が追いつかないんだ。'],
    ['farm_manager', 'うちの研究施設では、ドローンで畑を見回る実験もしているんだが……部品が足りなくてね。'],
  ], [clue('k_labor'), exp(5)]),
  d('s1_manager_after', [['farm_manager', 'データと自動化のおかげで、少ない人数でも畑を守れるようになった。技術は人を助けるためにあるんだね。']]),
  d('s1_driver', [
    ['driver', '食料の一部が途中で傷むし、配送車の量も足りないよ。'],
    ['driver', '冷やしながら運べたら、もっとたくさん届けられるのに……。'],
  ], [clue('k_loss'), exp(5)]),
  d('s1_driver_after', [['driver', '冷やして保存して、うまく運ぶ。今ではほとんど傷まずに届けられるわ！']]),
  d('s1_shop', [
    ['shop', '仕入れが少なくなって、値段を上げるか悩んでいるの。'],
    ['shop', '上げたくはないけど、このままだとお店が続けられなくて……。'],
  ], [clue('k_price'), exp(5)]),
  d('s1_shop_after', [['shop', '仕入れが安定して、値段を上げずにすんだよ。棚もいっぱいだ！']]),
  d('s1_resident', [
    ['resident', '野菜が高くなって、買える量が減っちゃったのよ。'],
    ['resident', '孫に{栄養|えいよう}のあるものを食べさせたいんだけどねえ。'],
  ], [clue('k_household'), exp(5)]),
  d('s1_resident_after', [['resident', '市場に野菜が戻ってきて、毎日の買い物が楽しみになったわ。ありがとうね。']]),
  d('s1_researcher', [
    ['researcher', '森を全部畑にすると、生き物のすみかが減ってしまうよ。'],
    ['researcher', '食料を増やすことと、自然を守ること。両方を考えた{計画|けいかく}が必要なの。'],
  ], [clue('k_env'), exp(5)]),
  d('s1_researcher_after', [['researcher', '自然を守ることも考えてくれてありがとう。森の生き物たちも元気よ。']]),
  // evidence
  d('ev_spring', [[null, '水源の{目盛|めも}りを見た。「送水能力：60」と書いてある。'], ['player', '水の量が少ない……。これだと60人分の作物しか育てられないみたい。']], [clue('e_water60'), exp(3)]),
  d('ev_channel', [[null, '畑へ向かう水路がカラカラに干上がっている。'], ['player', '水が畑まで届いていないんだ！']], [clue('e_channel'), exp(3)]),
  d('ev_field', [[null, '作物がまだ小さい。畑のそばの記録板に「生産能力：60人分」とある。']], [clue('e_farm60'), exp(3)]),
  d('ev_warehouse', [[null, '倉庫の箱を調べた。「保存率 80%」――10箱のうち2箱が傷んでしまうらしい。']], [clue('e_retention'), exp(3)]),
  d('ev_truck', [[null, '配送車の{運行表|うんこうひょう}だ。「1日の配送能力：70人分」。']], [clue('e_delivery70'), exp(3)]),
  d('ev_shelf', [[null, '市場の棚はガラガラだ。「本日の入荷：48人分」の札がかかっている。']], [clue('e_shelf'), exp(3)]),
  d('ev_price', [[null, '値札の記録だ。この1か月で、仕入れ値が少しずつ上がっている。'], ['player', 'これは「値段が上がるかも」という予想につながるデータだね。']], [clue('e_pricelog'), exp(3)]),
  d('gl_pump', [[null, '水源ポンプだ。水源そのものの水が少なくて、ポンプだけでは送れないみたい。']]),
  d('s1_hq_board', [
    ['dr_mira', '（通信）本部へようこそ。食べ物が足りない原因は1つじゃないかもしれない。農家・倉庫・配送・市場・家庭で聞きこみをして、証拠で原因をつきとめよう。'],
  ], [open('quest5', { stage: 'stage01' })]),
  d('s1_hq_plan', [
    ['dr_mira', '（通信）原因が見えてきたね。次は、水源・農場・倉庫・配送センターにミラモンを配置して、計画を立てよう。'],
    ['dr_mira', '予算は120ミラ（プロジェクト用）。キミのおこづかいは減らないから、何度でも試していいよ。'],
  ], [open('placement', { stage: 'stage01' })]),
  d('s1_hq_menu', [['dr_mira', '（通信）本部へようこそ。どうする？']], undefined, [
    { label: '探究ミッションの続き', actions: [open('quest5', { stage: 'stage01' })] },
    { label: 'つるをほどきに行く（決戦）', actions: [open('party', { stage: 'stage01', mode: 'final' })] },
  ]),
  d('s1_hq_menu_legacy', [['dr_mira', '（通信）課題解決ボードのプランができているね。どうする？']], undefined, [
    { label: '探究ミッションの続き', actions: [open('quest5', { stage: 'stage01' })] },
    { label: '前の版のボード（5つの問い）', actions: [open('board5', { stage: 'stage01', step: 2 })] },
    { label: '作戦の鍵でボスに挑む', actions: [open('party', { stage: 'stage01', mode: 'final' })] },
    { label: 'くわしい配置画面', actions: [open('placement', { stage: 'stage01' })] },
    { label: '原因マップ（前のボード）を見る', actions: [open('board', { stage: 'stage01' })] },
  ]),
  d('s1_hq_after', [['dr_mira', '（通信）グリーンランドは見ちがえるようだね。でも……人がふえて、雨がへる年が来たら？ 新しい問題に挑んでみるかい？']], undefined, [
    { label: '新しい問題に挑む（発展・任意）', actions: [open('quest5', { stage: 'stage01', adv: true })] },
    { label: '探究の記録を見る', actions: [open('learning', { tab: 'think' })] },
    { label: 'あとで', actions: [] },
    { label: '前の版のボードで復習（鍵には使わない）', actions: [open('board5', { stage: 'stage01', step: 2, review: true })] },
  ]),
  d('s1_board_done', [
    ['dr_mira', '（通信）すばらしい整理だ！ 食料不足は、1つの原因だけで起きていたわけじゃないんだね。'],
    ['dr_mira', '水を確保する力、作物を育てる力、冷やして保存する力、運ぶ力……。'],
    ['dr_mira', 'グリーンランドには、まだ出会っていないミラモンがいるかもしれない。洞窟や森、研究施設を探してみよう！'],
    [null, '（準備ができたら、プロジェクト本部で配置計画を立てよう。）'],
  ], [flag('s1.board'), exp(20), { type: 'save' }]),
  d('s1_clear', [
    ['shop', '前よりたくさんの食料が届くようになったよ！'],
    ['researcher', '自然を守ることも考えてくれてありがとう。'],
    ['dr_mira', '食料を作るだけではなく、水や運ぶ仕組みも大切なんだね。'],
    ['dr_mira', '現実の世界にも、こうした技術を作る企業があるよ。図鑑の「技術・企業」を見てごらん。'],
    ['dr_mira', 'そして次の地域、アクアバレーでは「水」そのものが問題になっているらしい……。'],
  ], [flag('stage01.cleared'), { type: 'stage', id: 'stage01', status: 'cleared' }, { type: 'stage', id: 'stage02', status: 'open' }, ...rewardActions('stage01')]),
  // recruit intros
  d('cave_crystal', [
    [null, '洞窟の奥で、水晶の甲羅をもつミラモンが、止まった泉の前で困っている。'],
    ['player', '水路のパーツが ずれているんだ。回して、泉まで水を通してあげよう！'],
  ], [open('encounter', { monster: 'aqua', game: 'pipes' })]),
  d('cave_crystal_locked', [
    [null, '洞窟の{奥|おく}から、かすかに水の音がする……。'],
    ['partner', '（{partner}が耳をすませている。この地域の水のことを、村の人に聞いてからまた来よう。）'],
  ]),
  d('cave_crystal_done', [['partner', '（アクアモンが通した泉が、きらきら光っている。）']]),
  d('cave_ice', [
    [null, '氷の洞窟。ペンギンのようなミラモンが、とけかけた氷の結晶をかかえている。'],
    ['player', '暖かい場所をよけて、結晶を冷たい{祭壇|さいだん}まで運ぼう！'],
  ], [open('encounter', { monster: 'friz', game: 'battle_spoil' })]),
  d('cave_ice_locked', [
    [null, 'ひんやりした風がふいてくる洞窟だ。'],
    ['partner', '（{partner}がぶるっとふるえた。冷たさが何の役に立つのか、まだ分からない。倉庫の人の話を聞いてみよう。）'],
  ]),
  d('cave_ice_done', [['partner', '（洞窟はひんやりしている。フリズモンのふるさとだ。）']]),
  d('secret_forest', [
    [null, '木もれ日の小道を進むと、花の精霊のようなミラモンがこちらをのぞいている。'],
    ['player', 'ミラの森で見かけた子だ！ 育つ{条件|じょうけん}のちがう3つの種をさがしているみたい。'],
  ], [open('encounter', { monster: 'seed', game: 'quiz_seed' })]),
  d('secret_forest_locked', [
    [null, '花のかおりがする小道。奥に、だれかがかくれているみたい……。'],
    ['partner', '（畑の水が足りない話を聞いたら、ここで何か見つかるかもしれない。）'],
  ]),
  d('secret_forest_done', [['partner', '（秘密の森には、いろいろな種類の花がさいている。）']]),
  d('facility', [
    ['farm_manager', 'おお、来てくれたか！ 見回り用のドローン型ミラモンが、部品をなくして飛べなくなっているんだ。'],
    ['farm_manager', '施設のどこかにある部品を見つけて、設計図のとおりに組み立ててくれないか？'],
  ], [open('encounter', { monster: 'dro', game: 'parts' })]),
  d('facility_locked', [['player', '（研究施設だ。先に、農業会社の人に話を聞いてみよう。）']]),
  d('facility_done', [['farm_manager', 'ドロモンはすっかり元気だ。空から畑を見てくれているよ！']]),
);

// ------------------------------------------------------------------ STAGE 02 / 03
add(
  d('s2_arrival', [
    [null, '村の広場の蛇口をひねると、ちょろちょろとしか水が出ない。でも、谷には大きな川が流れている。'],
    ['dr_mira', '（通信）ここはアクアバレー。水は「ある」のに、きれいな水が家まで「届いて」いないんだ。'],
    ['dr_mira', '蛇口と水源をくらべて、水の量・水の質・水の行き先を調べよう。本部に実験室があるよ。'],
    [null, '※このステージの数値は、考えるための架空のモデルです。'],
  ], [flag('s2.arrived'), { type: 'save' }]),
  // v5.1: Sandrain comes in the MIDDLE (after the water experiment) — protect the lab for 2 turns, no forced defeat
  d('s2_raid', [
    [null, '実験室の外で、砂がうずをまいた！ ためておいた水が、砂の中へ吸いこまれていく！'],
    ['boss_sandrain', '水は一か所に集めれば守れる。ぜんぶ わたしがもらう！'],
    ['dr_mira', '（通信）実験室の設備を守って！ 2ターン もちこたえれば、サンドレインは砂にもぐるはずだ。'],
  ], [open('battle', { stage: 'stage02', mode: 'initial', party: [], raid: true })]),
  d('s3_arrival', [
    [null, 'ピピッ。通信機が鳴った。山のふもとの病院からだ。'],
    ['assistant', '（通信）こちら病院です。きのうの夜、町が停電しかけて、予備の電源に切りかえました。あしたの夜も同じことが起きないか心配です。'],
    ['dr_mira', '（通信）ボルトマウンテンでは、昼は電気があまる日もあるのに、夕方と夜に足りなくなるらしい。'],
    ['dr_mira', '発電所・学校・家庭・工場がいつ電気を使うかを調べて、あしたの電気を「運用」しよう。急がなくていい。本部が電力司令室だよ。'],
    [null, '※このステージの数値は、考えるための架空のモデルです。'],
  ], [flag('s3.arrived'), flag('s3.call'), { type: 'save' }]),
  d('s2_chief', [
    ['mother', 'ようこそアクアバレーへ。村の井戸がかれてしまって、安全な水が足りないの。'],
    ['mother', '川の水はたくさんあるけれど、にごっていて そのままでは飲めないのよ。'],
  ], [clue('w_village'), exp(5)]),
  d('s2_chief_after', [['mother', 'じゃ口から きれいな水が出るって、こんなにうれしいことなのね！']]),
  d('s2_doctor', [
    ['assistant', 'にごった水を飲んで、おなかをこわす人が増えているんだ。'],
    ['assistant', '水をきれいにするには、水の力だけでなく、データで見張るしくみも役に立つよ。'],
  ], [clue('w_health'), exp(5)]),
  d('s2_doctor_after', [['assistant', '体調をくずす人がへったよ。きれいな水は健康のきほんだね。']]),
  d('s2_fisher', [
    ['farmer_town', '川の水は 120 もあるのに、ぜんぶにごってるんだ。'],
    ['farmer_town', 'それに古い水道管は もれがひどくてなあ。半分は とちゅうで消えちまう。'],
  ], [clue('w_river'), exp(5)]),
  d('s2_fisher_after', [['farmer_town', '水道管がしっかりして、もれもほとんどなくなった！']]),
  d('ev2_spring', [[null, 'わき水はすきとおっている。でも、量は 40 くらいしかない。']], [clue('w_spring'), exp(3)]),
  d('ev2_river', [[null, '川の水は茶色くにごっている。近くに「森をぬける近道ルート」の工事計画書があった。'], ['player', '近道は安いけど、木を切ることになるみたい……。']], [clue('w_forest'), exp(3)]),
  d('s2_hq_board', [['dr_mira', '（通信）手がかりがそろったね。まずは水の実験で「きれいにする順番」を確かめて、それから水の道を設計しよう。']], [open('quest5', { stage: 'stage02' })]),
  d('s2_hq_menu', [['dr_mira', '（通信）本部へようこそ。どうする？']], undefined, [
    { label: '探究ミッションの続き', actions: [open('quest5', { stage: 'stage02' })] },
    { label: '水の吸収を止める決戦へ', actions: [open('party', { stage: 'stage02', mode: 'final' })] },
  ]),
  d('s2_hq_menu_legacy', [['dr_mira', '（通信）水のプランができているね。どうする？']], undefined, [
    { label: '探究ミッションの続き', actions: [open('quest5', { stage: 'stage02' })] },
    { label: '前の版のボード（5つの問い）', actions: [open('board5', { stage: 'stage02', step: 2 })] },
    { label: '作戦の鍵でボスに挑む', actions: [open('party', { stage: 'stage02', mode: 'final' })] },
    { label: 'くわしい水の計画画面', actions: [open('placement', { stage: 'stage02' })] },
    { label: '原因マップ（前のボード）を見る', actions: [open('board', { stage: 'stage02' })] },
  ]),
  d('s2_hq_need', [['dr_mira', '（通信）村長さん・漁師さんの話と、わき水の調査がそろったら計画を立てよう。']]),
  d('s2_hq_after', [['dr_mira', '（通信）アクアバレーの水は安全になった。でも、村の人がふえたら？ 雨が降らない週が来たら？']], undefined, [
    { label: '新しい問題に挑む（発展・任意）', actions: [open('quest5', { stage: 'stage02', adv: true })] },
    { label: '探究の記録を見る', actions: [open('learning', { tab: 'think' })] },
    { label: 'あとで', actions: [] },
    { label: '前の版のボードで復習（鍵には使わない）', actions: [open('board5', { stage: 'stage02', step: 2, review: true })] },
  ]),
  d('s2_clear', [
    ['mother', '村じゅうに、安全な水が届いたわ！'],
    ['dr_mira', 'すばらしい！ 水は「ある」だけではなく、「きれいで」「届く」ことが大切なんだね。'],
    ['dr_mira', '次はボルトマウンテン。電気が足りなくて困っているらしい。'],
  ], [{ type: 'stage', id: 'stage03', status: 'open' }, ...rewardActions('stage02')]),
  d('s3_mayor', [
    ['clerk', '夕方になると電気を使う人が多くて、夜には町が真っ暗になっちゃうの。'],
    ['clerk', '発電所をたくさん建てるお金はないし……どうしたらいいのかな。'],
  ], [clue('v_night'), exp(5)]),
  d('s3_mayor_after', [['clerk', '夜でも明かりがつくようになった！ 子どもたちも安心して帰れるわ。']]),
  d('s3_engineer', [
    ['farm_manager', 'この古い発電所は 40 しか発電できないんだ。'],
    ['farm_manager', '天気のいい昼は電気があまる日もあるのに、ためておけないのがもったいない。'],
  ], [clue('v_plant'), exp(5)]),
  d('s3_engineer_after', [['farm_manager', 'つくる・ためる・へらす。3つを組み合わせたのが成功のヒミツだね。']]),
  d('s3_kid', [
    ['driver', 'ねえねえ、学校の空き教室、電気がつけっぱなしなんだよ。'],
    ['driver', 'みんなが少しずつ気をつけたら、電気って へらせるのかな？'],
  ], [clue('v_waste'), exp(5)]),
  d('s3_kid_after', [['driver', 'わたし、使わない電気は消すようにしてるよ！']]),
  d('s3_hq_board', [['dr_mira', '（通信）町の人の話がそろったね。あしたの天気予報が届いた。時間ごとの電気を予測して、停電しない計画を立てよう。急がなくていいよ。']], [open('quest5', { stage: 'stage03' })]),
  d('s3_hq_menu', [['dr_mira', '（通信）本部へようこそ。どうする？']], undefined, [
    { label: '探究ミッションの続き', actions: [open('quest5', { stage: 'stage03' })] },
    { label: '嵐から病院を守る決戦へ', actions: [open('party', { stage: 'stage03', mode: 'final' })] },
  ]),
  d('s3_hq_menu_legacy', [['dr_mira', '（通信）電気のプランができているね。どうする？']], undefined, [
    { label: '探究ミッションの続き', actions: [open('quest5', { stage: 'stage03' })] },
    { label: '前の版のボード（5つの問い）', actions: [open('board5', { stage: 'stage03', step: 2 })] },
    { label: '作戦の鍵でボスに挑む', actions: [open('party', { stage: 'stage03', mode: 'final' })] },
    { label: 'くわしい電気の計画画面', actions: [open('placement', { stage: 'stage03' })] },
    { label: '原因マップ（前のボード）を見る', actions: [open('board', { stage: 'stage03' })] },
  ]),
  d('s3_hq_need', [['dr_mira', '（通信）町の人たちの話を聞いてから、時間ごとの電気の計画を立てよう。']]),
  d('s3_hq_after', [['dr_mira', '（通信）ボルトマウンテンの夜が明るくなったね。'], ['dr_mira', '天気が変わる日にも、町の電気を守れるかな？']], undefined, [
    { label: '新しい問題に挑む（発展・任意）', actions: [open('quest5', { stage: 'stage03', adv: true })] },
    { label: '探究の記録を見る', actions: [open('learning', { tab: 'think' })] },
    { label: 'あとで', actions: [] },
    { label: '前の版のボードで復習（鍵には使わない）', actions: [open('board5', { stage: 'stage03', step: 2, review: true })] },
  ]),
  d('s3_clear', [
    ['clerk', '町に明かりがともった！ ありがとう！'],
    ['dr_mira', '電気は「つくる」だけでなく、「ためる」「上手に使う」ことでも足りるようになるんだ。'],
    ['dr_mira', 'この先の地域は、まだ調査中だ。準備ができたら知らせるよ！'],
  ], [...rewardActions('stage03')]),
  // 2026-12-07: first boss trial on arrival (barrier → retreat). Lines from the pack story.json.
  d('boss_first_stage01', [[null, '水路の入口で、地面がゆれた――大きな影が道をふさいでいる！'], ['boss_grantor', 'この土地のすべての力を、ひとつに集める！']], [open('battle', { stage: 'stage01', mode: 'initial', party: [] })]),
  d('boss_first_stage02', [[null, '砂の中から、水を吸いこむ大きな影があらわれた！'], ['boss_sandrain', '水は一か所に集めれば守れる！']], [open('battle', { stage: 'stage02', mode: 'initial', party: [] })]),
  d('boss_first_stage03', [[null, '山の上で雷が鳴りひびく。電気をためこむ影が立ちはだかった！'], ['boss_voltreis', '電気はすべて私が管理する！']], [open('battle', { stage: 'stage03', mode: 'initial', party: [] })]),
  d('factory_done', [['partner', '（廃工場の機械が、ギアモンのおかげで静かに動いている。）']]),
  d('tower_done', [['partner', '（通信塔から、リンクモンの元気な電波が出ている。）']]),
);

export function dialogue(id: string): Dialogue | undefined {
  return DIALOGUES[id];
}
