/* ==========================================================
   ヘッダー・フッターの共通部品
   ヘッダー・フッターは、表示が遅れないよう各ページの HTML に直接書き込んである
   （<!-- header:start -->〜<!-- header:end -->。tools/partials.js がこのファイルの headerHTML / footerHTML で書き込む）。
   リンクを変えるときは js/data/site.js を編集し、HANAMORI のフォルダで
     osascript -l JavaScript tools/partials.js
   を実行して、全ページを書き直す。
   ※ <div data-include="header"></div> / <div data-include="footer"></div> が残っているページには、これまでどおり JS で差し込む
   ========================================================== */
(function () {
  const u = HANAMORI.utils;
  const site = HANAMORI.site;
  const icons = HANAMORI.icons;

  function snsLinks() {
    return (
      '<div class="sns-links">' +
      '<a href="' + site.sns.instagram + '" target="_blank" rel="noopener" aria-label="Instagram（新しいタブで開く）">' + icons.instagram + "</a>" +
      '<a href="' + site.sns.x + '" target="_blank" rel="noopener" aria-label="X（新しいタブで開く）">' + icons.x + "</a>" +
      "</div>"
    );
  }

  // 今いるページのメニュー項目に印を付ける（header.css で下線と色を付ける）。
  // 各香りの商品ページは「商品一覧」の中のページなので、商品一覧に aria-current="true" を付ける
  function here() { return location.pathname.replace(/\/$/, "/index.html"); }
  function isCurrent(path) {
    const h = here();
    if (h.endsWith("/" + path)) return ' aria-current="page"';
    if (path === "html/products/index.html" && /\/html\/products\/[^/]+\.html$/.test(h) && !/trial-set\.html$/.test(h)) return ' aria-current="true"';
    return "";
  }

  // ページの最後に出す「次に読むページ」（site.js の nextRead）。tools/partials.js がフッターの手前に書き込む。
  // 次のページの写真を、縦長で上を丸めた小さなアーチ形の「扉」に入れ、右にページ名を添える（写真に文字を重ねない軽い形）。
  // 札の上の「4 / 6」と6つの点は、メニューの順番（興味 → 納得 → 安心 → 行動）の中で、次のページが何番目かを示す
  function nextHTML() {
    const h = here();
    const key = Object.keys(site.nextRead || {}).filter(function (k) { return h.endsWith("/" + k); })[0];
    if (!key) return "";
    const n = site.nextRead[key];
    const total = site.nav.length;
    const step = site.nav.map(function (x) { return x.path; }).indexOf(n.path) + 1;
    const dots = site.nav.map(function (x, i) {
      return "<i" + (i + 1 < step ? ' class="is-done"' : i + 1 === step ? ' class="is-next"' : "") + "></i>";
    }).join("");
    return (
      '<nav class="next-read reveal" aria-label="次に読むページ">' +
      '<a class="next-read__link" href="' + u.path(n.path) + '">' +
      '<span class="next-read__media">' +
      '<img src="' + u.path(n.img) + '" alt="" width="' + n.w + '" height="' + n.h + '" loading="lazy" decoding="async"></span>' +
      '<span class="next-read__card">' +
      '<span class="next-read__step"><span class="next-read__label">Next</span>' +
      '<span class="next-read__dots" aria-hidden="true">' + dots + "</span>" +
      '<span class="next-read__count" aria-hidden="true">' + step + " / " + total + "</span>" +
      '<span class="visually-hidden">（全' + total + "ページ中" + step + "ページ目）</span></span>" +
      '<span class="next-read__en">' + n.en + "</span>" +
      '<span class="next-read__title">' + n.label + "</span>" +
      '<span class="next-read__lead">' + n.lead + "</span>" +
      "</span>" +
      '<span class="next-read__arrow" aria-hidden="true"></span>' +
      "</a></nav>"
    );
  }

  function headerHTML() {
    const navItems = site.nav.map(function (n) {
      return '<li><a href="' + u.path(n.path) + '"' + isCurrent(n.path) + '><span class="sparkle" data-sparkle>' + n.label + "</span></a></li>";
    }).join("");
    const drawerItems = site.nav.concat([{ label: "お問い合わせ", en: "Contact", path: "html/contact.html" }]).map(function (n) {
      return '<li><a href="' + u.path(n.path) + '"' + isCurrent(n.path) + '><span class="en">' + n.en + "</span>" + n.label + "</a></li>";
    }).join("");

    return (
      '<header class="site-header">' +
      '<div class="site-header__inner">' +
      '<a class="site-header__logo" href="' + u.path("index.html") + '" aria-label="HANAMORI トップへ">HANAMORI<small>花と森のバスケア</small></a>' +
      '<nav class="site-nav" aria-label="メインメニュー"><ul class="site-nav__list" role="list">' + navItems + "</ul></nav>" +
      '<div class="site-header__tools">' +
      '<a class="icon-button" href="' + u.path("html/cart.html") + '" aria-label="カートを見る">' + icons.cart +
      '<span class="cart-count" data-cart-count data-count="0">0</span></a>' +
      '<button class="icon-button menu-toggle" type="button" aria-label="メニューを開く" aria-expanded="false" aria-controls="drawer"><span></span></button>' +
      "</div></div></header>" +
      '<div class="drawer" id="drawer" aria-hidden="true">' +
      '<ul class="drawer__list" role="list">' + drawerItems + "</ul>" + snsLinks() +
      "</div>"
    );
  }

  function footerHTML() {
    const links = site.footerNav.map(function (n) {
      return '<li><a href="' + u.path(n.path) + '">' + n.label + "</a></li>";
    }).join("");
    return (
      '<footer class="site-footer">' +
      '<div class="site-footer__inner">' +
      "<div>" +
      '<p class="site-footer__logo">HANAMORI</p>' +
      '<p class="site-footer__lead">1日の終わりに、花と森の香りを。</p>' +
      '<div style="margin-top:1.5rem">' + snsLinks() + "</div>" +
      "</div>" +
      '<nav aria-label="フッターメニュー"><ul class="site-footer__nav" role="list">' + links + "</ul></nav>" +
      "</div>" +
      // ページの先頭へ（浮かぶボタンにはせず、フッターの中に控えめに置く。href="#" でどのブラウザでも先頭へ戻る）
      '<p class="site-footer__top"><a href="#">ページの先頭へ<span aria-hidden="true">↑</span></a></p>' +
      '<p class="site-footer__bottom">このサイトはポートフォリオ用に制作した架空ブランドのデモサイトです。実在の商品・販売はありません。<br>&copy; HANAMORI (Portfolio Demo)</p>' +
      "</footer>"
    );
  }

  function bindMenu() {
    const toggle = document.querySelector(".menu-toggle");
    const drawer = document.getElementById("drawer");
    if (!toggle || !drawer) return;
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "メニューを開く" : "メニューを閉じる");
      drawer.classList.toggle("is-open", !open);
      drawer.setAttribute("aria-hidden", String(open));
      document.body.style.overflow = open ? "" : "hidden";
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") toggle.click();
    });
  }

  function bindScroll() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 24); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  HANAMORI.header = {
    init: function () {
      const h = document.querySelector('[data-include="header"]');
      const f = document.querySelector('[data-include="footer"]');
      if (h) h.outerHTML = headerHTML();
      if (f) f.outerHTML = footerHTML();
      // ページ内の SNS リンク置き場（[data-sns-slot]）にも同じリンクを差し込む
      document.querySelectorAll("[data-sns-slot]").forEach(function (el) { el.innerHTML = snsLinks(); });
      // ページ内の SNS のリンク先・アカウント名・アイコンも site.js から差し込む
      document.querySelectorAll("[data-sns-href]").forEach(function (el) { el.href = site.sns[el.dataset.snsHref]; });
      document.querySelectorAll("[data-sns-handle]").forEach(function (el) {
        el.textContent = site.sns[el.dataset.snsHandle].split("/").filter(Boolean).pop();
      });
      document.querySelectorAll("[data-sns-icon]").forEach(function (el) { el.innerHTML = icons[el.dataset.snsIcon]; });
      bindMenu();
      bindScroll();
    },
    snsLinks: snsLinks,
    nextHTML: nextHTML
  };
})();
