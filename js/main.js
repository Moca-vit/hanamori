/* ==========================================================
   HANAMORI main.js
   各モジュールを順に起動する。モジュールを追加したら、
   HTML で読み込み、ここに init を1行足す。
   ========================================================== */
(function () {
  function start() {
    const H = window.HANAMORI;
    H.header.init();
    H.product && H.product.init();     // 商品を描画してから演出を登録する
    H.ingredients && H.ingredients.init();   // 成分とこだわり（香りの章・しずく・カードを描く）
    H.cart && H.cart.init();
    H.utils.keepChunks();              // 数字＋単位・カタカナの言葉・短いかっこ書きを1かたまりに（keepTail より先に）
    H.utils.keepTail();                // 描画した文も含めて、文末の1文字だけの改行を防ぐ
    H.marquee && H.marquee.init();
    H.form && H.form.init();
    H.sparkle && H.sparkle.init();
    H.animation && H.animation.init();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
