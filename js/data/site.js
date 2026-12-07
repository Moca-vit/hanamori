/* ==========================================================
   サイト全体の設定
   SNS の URL やナビゲーションはここを書き換えるだけで全ページに反映される
   ========================================================== */
window.HANAMORI = window.HANAMORI || {};

HANAMORI.site = {
  name: "HANAMORI",
  tagline: "花と森の、バスケア",
  shippingFee: 660,          // 送料（税込）
  freeShippingFrom: 5500,    // この金額以上で送料無料
  shippingDays: "3〜5営業日", // ご注文から発送までの目安

  // お試しした方の声（トップとお試しセットのページ）。
  // 架空ブランドなのでデモ用の架空の内容。香りや過ごし方の感想だけにし、体への効果（疲れが取れた など）は書かない
  // at：トップで置く場所（index.html の data-voice-at）。start＝入浴剤を溶かす／soak＝温まる／trial＝お試しセット
  voices: [
    { text: "毎晩どの香りにしようか選ぶのが楽しみに。いちばん好きなのはムーンガーデンです。", who: "30代・会社員", scent: "Moon Garden", at: "start" },
    { text: "スマートフォンを脱衣所に置いて、ゆっくりお湯につかる時間ができました。", who: "30代・看護師", scent: "Forest Breath", at: "soak" },
    { text: "定期購入ではないので気軽に頼めました。次はフラワーフィールドをセットで。", who: "30代・デザイナー", scent: "Flower Field", at: "trial" }
  ],

  // SNS（公開時に本番の URL へ差し替える）
  sns: {
    instagram: "https://www.instagram.com/hanamori_official_demo/",
    x: "https://x.com/hanamori_demo"
  },

  // ヘッダー・メニューに表示するリンク（path はサイトのルートからの相対パス）
  // 並び順は「興味 → 納得 → 安心 → 行動」。トップの欄の順番・次に読むページ（nextRead）・フッターと同じにする
  nav: [
    { label: "ブランドについて", en: "About", path: "html/concept.html" },                // 興味
    { label: "バスタイムの過ごし方", en: "Ritual", path: "html/how-to.html" },            // 興味
    { label: "成分とこだわり", en: "Ingredients", path: "html/ingredients.html" },        // 納得
    { label: "商品一覧", en: "Products", path: "html/products/index.html" },              // 納得
    { label: "よくある質問", en: "FAQ", path: "html/faq.html" },                          // 安心
    { label: "お試しセット", en: "Trial Set", path: "html/products/trial-set.html" }    // 行動（主役のゴール。最後に置く）
  ],

  // ページの最後（フッターの手前）に出す「次に読むページ」。キーは今いるページ。
  // img：次のページを表す写真（w・h は写真の大きさ）。縦長のアーチ形の枠（4:5）に入れる
  // 購入・フォーム・規約のページ、最後が購入ボタンで終わるページには置かない。変えたら tools/partials.js を実行する
  nextRead: {
    "html/concept.html":        { path: "html/how-to.html",            en: "Ritual",      label: "バスタイムの過ごし方", lead: "花と森の香りで過ごす、20分の夜を。", img: "assets/images/top/ritual-02-soak.jpg", w: 615, h: 617 },
    "html/how-to.html":         { path: "html/ingredients.html",       en: "Ingredients", label: "成分とこだわり",       lead: "その心地よさを、成分と香りの選び方から。", img: "assets/images/story/botanical-tone.webp", w: 560, h: 560 },
    "html/ingredients.html":    { path: "html/products/index.html",    en: "Products",    label: "商品一覧",             lead: "5つの香りと、入浴剤・ヘアケアの組み合わせ。", img: "assets/images/moods/flower-field-tone.webp", w: 600, h: 750 },
    "html/products/index.html": { path: "html/faq.html",               en: "FAQ",         label: "よくある質問",         lead: "使い方・お届け・お肌のことなど、購入前の疑問に。", img: "assets/images/top/ritual-03-after-bath.jpg", w: 609, h: 615 },
    "html/faq.html":            { path: "html/products/trial-set.html", en: "Trial Set",  label: "お試しセット",         lead: "5つの香りを1包ずつ。1晩に1つ、好きな香りを。", img: "assets/images/products/trial-set.webp", w: 800, h: 1000 }
  },

  // フッターに表示するリンク
  footerNav: [
    { label: "トップ", path: "index.html" },
    { label: "ブランドについて", path: "html/concept.html" },
    { label: "バスタイムの過ごし方", path: "html/how-to.html" },
    { label: "成分とこだわり", path: "html/ingredients.html" },
    { label: "商品一覧", path: "html/products/index.html" },
    { label: "よくある質問", path: "html/faq.html" },
    { label: "お試しセット", path: "html/products/trial-set.html" },
    { label: "お問い合わせ", path: "html/contact.html" },
    { label: "会社概要", path: "html/company.html" },
    { label: "特定商取引法に基づく表記", path: "html/legal.html" },
    { label: "プライバシーポリシー", path: "html/privacy.html" },
    { label: "利用規約", path: "html/terms.html" }
  ]
};
