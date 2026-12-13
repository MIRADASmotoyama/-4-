// v5.1 investment case data (no JSON imports, so the E2E helpers can read it). See research51.ts for the rules.
export type InfoType = 'fact' | 'forecast' | 'opinion' | 'rumor';
export const TYPE_LABEL: Record<InfoType, string> = { fact: '事実', forecast: '予報・見通し', opinion: '意見', rumor: 'うわさ' };
export const TYPE_WHY: Record<InfoType, string> = {
  fact: 'もう起きたこと・記録で確かめられること',
  forecast: 'これから起きそうなこと。外れることもある',
  opinion: 'だれかの考え。人によってちがう',
  rumor: 'だれが言ったか・根拠がわからない話',
};
export type Side = 'sales' | 'cost' | 'none';
export interface InfoCard { id: string; type: InfoType; side: Side; text: string; est?: string }
export interface Case { model: string; round: string; cards: InfoCard[]; unknowns: { id: string; text: string; key: boolean }[]; surprise?: string }

export const CASES: Case[] = [
  { model: 'cold', round: 'stage01', surprise: '冷凍食品の注文は、予報ほどはふえなかった。電気代は上がったまま。', cards: [
    { id: 'c1_freeze', type: 'forecast', side: 'sales', text: '冷凍食品をあつかう店がふえそう、という見通し', est: '売上 +10 くらい？' },
    { id: 'c1_power', type: 'fact', side: 'cost', text: '冷やす機械を動かす電気代が、先月から上がった', est: '費用 +15 くらい' },
    { id: 'c1_boss', type: 'opinion', side: 'none', text: '倉庫の人「これからは冷蔵倉庫の時代だと思う」' },
    { id: 'c1_rumor', type: 'rumor', side: 'none', text: '「ぜったいもうかるらしいよ」と聞いた' },
  ], unknowns: [{ id: 'u_how_many', text: '注文が本当にどれだけふえるか', key: true }, { id: 'u_power_end', text: '電気代がいつまで高いか', key: true }, { id: 'u_color', text: '倉庫のかんばんの色', key: false }] },
  { model: 'farm', round: 'stage01', surprise: '材料費の値上がりは、今回はまだ起きなかった（つぎの地域のあとで起きた）。', cards: [
    { id: 'f1_water', type: 'fact', side: 'sales', text: 'アクアバレーで水道を直す計画が決まった（水が安定すると畑の仕事がふえる）', est: '売上 + になりそう' },
    { id: 'f1_material', type: 'forecast', side: 'cost', text: '農業の設備の材料が、近いうちに値上がりするかもしれない', est: '費用 + になるかも' },
    { id: 'f1_friend', type: 'opinion', side: 'none', text: '友だち「アグリモンがかわいいから応援したい」' },
    { id: 'f1_rumor', type: 'rumor', side: 'none', text: '「来週2倍になる」という書きこみ' },
  ], unknowns: [{ id: 'u_when', text: '水道がいつ直るか', key: true }, { id: 'u_material', text: '材料費が本当に上がるか', key: true }, { id: 'u_logo', text: '事業のマークが新しくなるか', key: false }] },
  { model: 'cold', round: 'stage02', surprise: '電気が安定して、電気代も下がった。保存のサービスを使う地域が一気にふえた。', cards: [
    { id: 'c2_grid', type: 'forecast', side: 'sales', text: 'ボルトマウンテンの電気が安定すれば、保存サービスを使う地域がふえそう', est: '売上 + になりそう' },
    { id: 'c2_power', type: 'fact', side: 'cost', text: '今はまだ電気代が高い', est: '費用 + のまま？' },
    { id: 'c2_buy', type: 'rumor', side: 'none', text: '「みんな買ってるから買えば？」と言われた' },
  ], unknowns: [{ id: 'u_grid_ok', text: '電気の計画がうまくいくか', key: true }, { id: 'u_price', text: '電気代が下がるか', key: true }, { id: 'u_name', text: '倉庫の名前', key: false }] },
  { model: 'purify', round: 'stage02', surprise: '処理に使う材料の値上がりが、思ったより大きかった。', cards: [
    { id: 'p2_town', type: 'fact', side: 'sales', text: 'きれいな水がほしい町は、去年よりふえている', est: '売上 +5 くらい' },
    { id: 'p2_material', type: 'fact', side: 'cost', text: '水をきれいにする材料が値上がりした', est: '費用 + （どれくらいかは不明）' },
    { id: 'p2_expert', type: 'opinion', side: 'none', text: '専門家A「水の事業は安心だと思う」／専門家B「費用が心配だ」' },
  ], unknowns: [{ id: 'u_mat', text: '材料がどれだけ値上がりするか', key: true }, { id: 'u_town', text: 'つぎにどの町が注文するか', key: true }, { id: 'u_logo2', text: 'マークの色', key: false }] },
  { model: 'storage', round: 'stage03', cards: [
    { id: 's3_battery', type: 'fact', side: 'sales', text: '太陽光や風の電気をためる電池を使いたい町がふえている', est: '売上 + になりそう' },
    { id: 's3_metal', type: 'forecast', side: 'cost', text: '電池の材料が足りなくなるかもしれない', est: '費用 + になるかも' },
    { id: 's3_rumor', type: 'rumor', side: 'none', text: '「来週2倍になるらしい」という書きこみ' },
  ], unknowns: [{ id: 'u_metal', text: '材料が本当に足りなくなるか', key: true }, { id: 'u_need', text: 'どれだけの町が電池を使うか', key: true }, { id: 'u_shape', text: '電池の形', key: false }] },
  { model: 'electric', round: 'stage03', cards: [
    { id: 'e3_factory', type: 'fact', side: 'sales', text: '工場が昼に電気をたくさん使っている', est: '売上 + ' },
    { id: 'e3_fuel', type: 'fact', side: 'cost', text: '古い発電所の燃料代が上がっている', est: '費用 +' },
    { id: 'e3_opinion', type: 'opinion', side: 'none', text: '町の人「発電所は大きいから安心」' },
  ], unknowns: [{ id: 'u_fuel', text: '燃料代がこのあとどうなるか', key: true }, { id: 'u_shift', text: '工場が電気を使う時間をずらすか', key: true }, { id: 'u_paint', text: '発電所のペンキの色', key: false }] },
];
export const casesFor = (round: string) => CASES.filter((c) => c.round === round);
export const caseOf = (round: string, model: string) => CASES.find((c) => c.round === round && c.model === model);

