// v6 final: 第4〜8地域の「日本の実際の取り組み・企業」紹介（パック REAL_JAPAN.md、ChatGPT が公式ページで確認 2026-12-13）。
// ・実在企業は現実社会を学ぶための紹介。投資の練習は「〇〇モンの事業」（架空）で行い、実在企業は投資対象にしない。
// ・実在企業に架空の損失・事故・社会問題を結びつけない。できないこと（限界）も正直に書く。
// ・この作業環境からは企業・官公庁のサイトを開けなかった（ネットワーク制限）→ 確認日はパックの記載、「本作業では未再確認」と明記。
// ・ミラモンのセリフは創作（実在企業の発言ではない）。
export interface RealSource { org: string; url: string }
export interface RealJapan6 {
  effort: { text: string; sources: RealSource[] };
  company: { name: string; text: string; limit: string; sources: RealSource[] };
  voices: { monster: string; line: string }[];
  question: string;
}
export const REAL_CHECKED = '公式ページの記載をもとに作成（ChatGPT 確認 2026-12-13）・本作業では未再確認';

export const REAL_JAPAN: Record<string, RealJapan6> = {
  stage04: {
    effort: { text: '海岸でごみを拾うだけでなく、川を通って海へ流れ出るごみを減らすことが大切。環境省は、流域の調査方法や、ごみの発生をおさえる・回収するための情報を公表している。', sources: [{ org: '環境省', url: 'https://www.env.go.jp/water/marine_litter/' }, { org: '環境省', url: 'https://www.env.go.jp/water/marine_litter/post_118.html' }] },
    company: { name: 'TREホールディングス', text: 'グループで、廃棄物の収集運搬、中間処理、再資源化（リサイクル）などの事業を行っている会社。', limit: 'すべての廃棄物を再利用できるわけではない。海のごみを直接回収する会社、という説明ではない。', sources: [{ org: 'TREホールディングス', url: 'https://tre-hd.co.jp/business/' }, { org: 'TREホールディングス', url: 'https://tre-hd.co.jp/business/process.html' }] },
    voices: [
      { monster: 'logi', line: 'ごみが流れてくる前に集める道を考えれば、海で拾う量を減らせるかもしれないね！' },
      { monster: 'gear', line: '集めたものを材料に戻すには、分ける設備が必要なんだ。日本にも、ごみの運搬や再資源化を仕事にする会社があるよ。' },
    ],
    question: '回収だけを増やす作戦と、出るごみを減らす作戦は、どうちがう？',
  },
  stage05: {
    effort: { text: '経済産業省は、工場などでロボットを使う取り組みや、導入を支える人材の育成を進めている。ロボットは人をただ置きかえるものではなく、作業を助けることができる。設計・安全・点検・保守は必要。', sources: [{ org: '経済産業省', url: 'https://www.meti.go.jp/policy/mono_info_service/mono/robot/index.html' }] },
    company: { name: 'ファナック', text: '産業用ロボットや、用途に合わせたさまざまな機種を提供している会社。人と協働する機種もある。', limit: '人と協働する機種でも、安全対策がいらないという意味ではない。', sources: [{ org: 'ファナック', url: 'https://www.fanuc.co.jp/ja/product/robot/' }] },
    voices: [
      { monster: 'gear', line: '重い部品を動かしたり、同じ作業をくり返したりするのを、ロボットが助けてくれるんだ。' },
      { monster: 'tech', line: '組立だけが速くても、次の場所に箱がたまると困るよね。働く人と一緒に全体を考えたいな！' },
    ],
    question: '組立と検品のうち、どちらを改善すると商品が多く届く？ その根拠は？',
  },
  stage06: {
    effort: { text: 'オンライン診療は、通信機器を使った医師の診療。対面の診療と組み合わせ、医師が適切でないと判断すれば対面に切りかえる。ゲームでは、医療者があらかじめ分けた架空の予約と支援物資だけをあつかう。', sources: [{ org: '厚生労働省', url: 'https://www.mhlw.go.jp/stf/index_0024_00004.html' }, { org: '厚生労働省', url: 'https://www.mhlw.go.jp/stf/newpage_38226.html' }] },
    company: { name: 'テルモ', text: '医療機器・医薬品をつくって届けている会社。理念は「医療を通じて社会に貢献する」。', limit: 'オンライン診療のシステムを提供する会社、という説明ではない。', sources: [{ org: 'テルモ', url: 'https://www.terumo.co.jp/about/who-we-are' }, { org: 'テルモ', url: 'https://www.terumo.co.jp/business' }] },
    voices: [
      { monster: 'cure', line: '日本には、医師や看護師が使う医療機器をつくる会社があるよ。必要な道具が届くことも、診療を支える大切な仕事なんだ。' },
      { monster: 'link', line: '遠くにいる先生と画面で話せる方法もあるよ。でも画面だけでは分からないこともあるから、会って診てもらう方法も残そうね。' },
    ],
    question: '通信だけが良くなったら、対面が必要な人も全員助かる？ 何を追加したい？',
  },
  stage07: {
    effort: { text: '国土地理院・国土交通省のハザードマップポータルでは、災害のリスクや地域のハザードマップを調べられる。実際の避難では、自治体の指示やその時の安全情報に従う。ゲームの道は架空で、本当の避難指示ではない。', sources: [{ org: '国土地理院・国土交通省', url: 'https://disaportal.gsi.go.jp/' }] },
    company: { name: 'ウェザーニューズ', text: '自治体の防災の仕事を支える、法人向けの気象情報サービスを提供している会社。', limit: '予報はかならず当たるものではなく、安全の判断を保証するものではない。', sources: [{ org: 'ウェザーニューズ', url: 'https://jp.weathernews.com/news/55557/' }, { org: 'ウェザーニューズ', url: 'https://jp.weathernews.com/news/56934/' }] },
    voices: [
      { monster: 'dro', line: '地図で危ない場所を先に知っておくと、どう備えるか考えられるよ。' },
      { monster: 'link', line: '日本には、天気の情報を町や会社に届ける仕事もあるんだ。情報があっても、早めに備えることを忘れないでね。' },
    ],
    question: '短い道と、安全が確認された遠回りの道。どちらを使う？ 理由を地図で示そう。',
  },
  stage08: {
    effort: { text: '水・電力・交通などの社会インフラでは、計測や制御の技術が使われている。ちがうサービスの情報を生かして、地域の課題に取り組む例もある。', sources: [] },
    company: { name: '日立製作所', text: '発電所・鉄道・上下水道向けの制御システムや、河川情報などの社会情報のしくみを提供している会社。', limit: '町の問題を1つの会社だけで解決するわけではない。', sources: [{ org: '日立製作所', url: 'https://www.hitachi.co.jp/products/it/control_sys/omika/' }, { org: '日立製作所', url: 'https://www.hitachi.co.jp/products/infrastructure/product_site/water_environment/social_info/index.html' }] },
    voices: [
      { monster: 'tech', line: '水と電気、食べものは別々に見えてもつながっているんだ。たとえば水をきれいにする設備にも電気がいるよ。' },
      { monster: 'ener', line: '全部を一つの考えで決めるより、必要なことをみんなで伝え合おう！' },
    ],
    question: '冷蔵設備を増やすと、ほかのどの設備を考える必要がある？ 前の町の冒険を思い出そう。',
  },
};
