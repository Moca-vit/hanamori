/* ==========================================================
   商品の表示
   - 一覧：[data-product-list]（data-filter="true" で種類別の絞り込みタブを表示）
   - 詳細：<body data-series="forest-breath"> のページの [data-product-detail]
   - 香りを気分で選ぶカード：[data-scent-list]
   ========================================================== */
(function () {
  const u = HANAMORI.utils;
  const P = HANAMORI.products;

  const typeTabs = [
    { key: "all", label: "すべて" },
    { key: "shampoo", label: "シャンプー" },
    { key: "treatment", label: "トリートメント" },
    { key: "bath6", label: "薬用入浴剤" },
    { key: "set", label: "セット" }
  ];

  // 商品名の行数を固定する：「＋」で区切った部分を必ず1行ずつにする（セットは常に2行、それ以外は1行）。
  // 画面幅やホバーのきらめき（文字をグラデーションにする演出）で折り返しが変わり、行数やカードの高さが動くのを防ぐ。
  // カードが狭いときは文字を小さくして1行に収める（card.css の .product-card__title）
  function fixedLabel(label) {
    // 「＋」のあとと、「5つの香りの／お試しセット」の「香りの」のあとで行を分ける（スマホの2列のカードで見切れないように）
    return label.split(/(?<=＋)|(?<=香りの)/).map(function (part) { return '<span class="product-card__line">' + part + "</span>"; }).join("");
  }

  // group：種類の絞り込みタブでどこに入るか（お試しセットは「薬用入浴剤」に入れる）
  function card(series, variant, group) {
    return (
      '<a class="product-card reveal" href="' + u.path(series.url) + "?type=" + variant.type + '" data-type="' + (group || variant.type) + '" data-series="' + series.id + '">' +
      '<div class="product-card__image"><img class="lazy-img" data-src="' + u.path(variant.image) + '" alt="' + series.name + " " + variant.label + '" width="400" height="500" loading="lazy"></div>' +
      '<div class="product-card__body">' +
      '<p class="product-card__series">' + series.name + "</p>" +
      '<h3 class="product-card__title"><span class="sparkle" data-sparkle>' + fixedLabel(variant.label) + "</span></h3>" +
      '<p class="product-card__notes">' + series.notes + "</p>" +
      '<p class="product-card__price">' + u.yen(variant.price) + '<small>（税込）／' + variant.sub + "</small></p>" +
      "</div></a>"
    );
  }

  // トップ：商品ラインナップ [data-lineup]
  // 種類ごとに1コマ（シャンプー・トリートメント・薬用入浴剤・セット）。押すと商品一覧を、その種類で絞り込んだ状態で開く（?type=）。
  // 写真は白いパッケージの Moon Garden を代表にする（どの香りも同じ形・同じ価格）
  const lineupItems = [
    { type: "shampoo", lead: "香りに包まれて洗う" },
    { type: "treatment", lead: "湯上がりまで香りが続く" },
    { type: "bath6", lead: "お湯に溶かす、香りの入浴剤" },
    { type: "set", lead: "同じ香りでそろえる" }
  ];
  function renderLineup() {
    document.querySelectorAll("[data-lineup]").forEach(function (box) {
      const rep = P.findSeries("moon-garden") || P.series[0];
      box.innerHTML = '<div class="grid lineup-grid grid--sp2">' + lineupItems.map(function (item, i) {
        const v = rep.variants.find(function (x) { return x.type === item.type; });
        if (!v) return "";
        return (
          '<a class="product-card reveal" data-delay="' + (i % 4) + '" href="' + u.path("html/products/index.html") + "?type=" + item.type + '">' +
          '<div class="product-card__image"><img class="lazy-img" data-src="' + u.path(v.image) + '" alt="' + v.label + '" width="400" height="500"></div>' +
          '<div class="product-card__body">' +
          '<p class="product-card__series">5 Scents</p>' +
          '<h3 class="product-card__title"><span class="sparkle" data-sparkle>' + fixedLabel(v.label) + "</span></h3>" +
          '<p class="product-card__notes">' + item.lead + "</p>" +
          '<p class="product-card__price">' + u.yen(v.price) + "<small>（税込）／" + v.sub + "</small></p>" +
          "</div></a>"
        );
      }).join("") + "</div>";
    });
  }

  function renderList() {
    document.querySelectorAll("[data-product-list]").forEach(function (box) {
      const only = box.dataset.type;                 // 特定の種類だけ表示（トップ用）
      const showTypes = only ? [only] : ["shampoo", "treatment", "bath6", "set"];
      const cards = [];
      // 一覧ページでは、主役のお試しセットを先頭に置く
      if (!only) cards.push(card(P.trialSet, P.trialSet.variants[0], "bath6"));
      showTypes.forEach(function (type) {
        P.series.forEach(function (s) {
          const v = s.variants.find(function (x) { return x.type === type; });
          if (v) cards.push(card(s, v));
        });
      });
      // スマホでも2列のコマにする（card.css の .grid--sp2）。1列だと縦に長くなるため
      let html = '<div class="grid grid--3 grid--sp2" data-cards>' + cards.join("") + "</div>";

      if (box.dataset.filter === "true") {
        html =
          '<div class="filter-tabs" role="group" aria-label="商品の種類で絞り込む">' +
          typeTabs.map(function (t, i) {
            return '<button type="button" data-filter-key="' + t.key + '" aria-pressed="' + (i === 0) + '">' + t.label + "</button>";
          }).join("") +
          "</div>" +
          // 香りで切り替えるタブ（選ぶと背景がその香りの色ににじむ）
          '<div class="filter-tabs filter-tabs--scent" role="group" aria-label="香りで絞り込む">' +
          '<button type="button" data-scent-key="all" aria-pressed="true">All</button>' +
          P.series.map(function (s) {
            return '<button type="button" data-scent-key="' + s.id + '" aria-pressed="false" style="--dot:' + s.color + '">' +
              '<span class="filter-tabs__dot" aria-hidden="true"></span>' + s.name + "</button>";
          }).join("") +
          "</div>" + html;
      }
      box.innerHTML = html;

      const state = { type: "all", scent: "all" };
      // 「?type=set」のように種類を指定して開いたら、そのタブを選んだ状態にする（お試しセットのページから来たとき）
      const preType = new URLSearchParams(location.search).get("type");
      const wash = box.closest(".section");
      if (box.dataset.filter === "true" && wash) wash.classList.add("scent-wash");

      box.addEventListener("click", function (e) {
        const typeBtn = e.target.closest("[data-filter-key]");
        const scentBtn = e.target.closest("[data-scent-key]");
        if (!typeBtn && !scentBtn) return;
        const btn = typeBtn || scentBtn;
        const attr = typeBtn ? "data-filter-key" : "data-scent-key";
        box.querySelectorAll("[" + attr + "]").forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        if (typeBtn) state.type = typeBtn.dataset.filterKey;
        if (scentBtn) {
          state.scent = scentBtn.dataset.scentKey;
          const s = P.findSeries(state.scent);
          if (wash) wash.style.setProperty("--scent-tint", s ? s.color : "transparent");
        }
        box.querySelectorAll(".product-card").forEach(function (c) {
          c.hidden = (state.type !== "all" && c.dataset.type !== state.type) ||
                     (state.scent !== "all" && c.dataset.series !== state.scent);
        });
      });
      const preBtn = preType && box.querySelector('[data-filter-key="' + preType + '"]');
      if (preBtn) preBtn.click();
    });
  }

  // 「今夜はどんな気分？」：気分の問いかけ → 香りの名前 → 説明。押すと香りの商品ページへ。
  // PC はカーソルを乗せると説明が浮かび上がる。スマホは画面に入ったときに、波紋が広がって文字が水面から浮かぶ（top.css の .mood-card、animation.js の moodWake）
  function renderScents() {
    document.querySelectorAll("[data-scent-list]").forEach(function (box) {
      // 香りの商品ページでは、いま見ている香りを除いて「ほかの香り」だけを並べる
      const list = P.series.filter(function (s) { return s.id !== document.body.dataset.series; });
      // data-pick="true"（トップ）：カードを押してもページを移らず、「今夜の香り」として選ぶ。選んだ香りは下の欄まで引き継ぐ（pickScent）。
      // 香りのページへのリンク（.mood-card__go）は、選んだカードにだけ出す（.mood-card__next。選ぶ → 詳しく見る の順にして、押し間違えを防ぐ）
      const pick = box.dataset.pick === "true";
      box.innerHTML = '<ul class="mood-list" role="list" style="--count:' + list.length + '">' + list.map(function (s, i) {
        const open = pick
          ? '<div class="mood-card mood-card--pick" data-series="' + s.id + '" style="--scent-color:' + s.color + '" data-bg="' + u.path(s.moodImage) + '">' +
            '<button type="button" class="mood-card__hit" aria-pressed="false" aria-label="' + s.name + "（" + s.night + "）を今夜の香りに選ぶ" + '"></button>' +
            '<span class="mood-card__picked" aria-hidden="true">今夜の香り</span>'
          : '<a class="mood-card" href="' + u.path(s.url) + '" style="--scent-color:' + s.color + '" data-bg="' + u.path(s.moodImage) + '">';
        const go = pick
          ? '<span class="mood-card__next"><span class="mood-card__next-inner"><a class="mood-card__go" href="' + u.path(s.url) + '">この香りのページへ →</a></span></span>'
          : '<span class="mood-card__go" aria-hidden="true">この香りを見る →</span>';
        return (
          '<li class="mood-list__item reveal" data-delay="' + (i % 4) + '">' +
          // data-bg：スマホでカードの奥にぼかして透かす写真。画面に近づいたら --mood-img に入れて読み込む（animation.js の lazyMedia、top.css のスマホ用 .mood-card::before）
          open +
          '<span class="mood-card__media"><img class="lazy-img" data-src="' + u.path(s.moodImage) + '" alt="" width="600" height="750" loading="lazy" decoding="async"></span>' +
          // PC で何もしていないときに見せる小さな札（気分と名前）。読み上げは下の本文と重なるので隠す
          '<span class="mood-card__label" aria-hidden="true"><span class="mood-card__night">' + s.night + '</span><span class="mood-card__name">' + s.name + "</span></span>" +
          '<span class="mood-card__body">' +
          '<span class="mood-card__night">' + s.night + "</span>" +
          '<span class="mood-card__name">' + s.name + "</span>" +
          '<span class="mood-card__more"><span class="mood-card__more-inner">' +
          '<span class="mood-card__desc">' + s.mood + "</span>" +
          '<span class="mood-card__notes">' + s.notes + "</span>" +
          go +
          "</span></span></span>" + (pick ? "</div>" : "</a>") + "</li>"
        );
      }).join("") + "</ul>";
      if (pick) {
        box.insertAdjacentHTML("beforeend", '<p class="visually-hidden" aria-live="polite" data-pick-status></p>');
        box.addEventListener("click", function (e) {
          const hit = e.target.closest(".mood-card__hit");
          if (hit) pickScent(hit.closest(".mood-card").dataset.series, box);
        });
      }
    });
  }

  // 今夜の香りを選ぶ（トップ）：選んだカードに印を付け、下の欄の言葉と「5つの夜」の丸に引き継ぐ。
  // [data-pick-text]："{name}" を香りの名前に置き換えた文に変える／[data-pick-show]：選ぶまで隠しておく要素
  function pickScent(id, box) {
    const s = P.findSeries(id);
    if (!s) return;
    box.querySelectorAll(".mood-card--pick").forEach(function (c) {
      const on = c.dataset.series === id;
      c.classList.toggle("is-picked", on);
      c.querySelector(".mood-card__hit").setAttribute("aria-pressed", String(on));
    });
    document.querySelectorAll("[data-pick-text]").forEach(function (el) { el.textContent = el.dataset.pickText.replace("{name}", s.name); });
    document.querySelectorAll("[data-pick-show]").forEach(function (el) { el.hidden = false; el.style.setProperty("--scent-color", s.color); });
    document.querySelectorAll(".trial-nights__item").forEach(function (li) { li.classList.toggle("is-picked", li.dataset.series === id); });
    // 「5つの夜」の同じ香りの丸も、押した状態にする（背景にその香りの写真が広がる）
    const night = document.querySelector('.trial-nights__item[data-series="' + id + '"] .trial-nights__btn');
    if (night && night.getAttribute("aria-pressed") !== "true") night.click();
    const status = box.querySelector("[data-pick-status]");
    if (status) status.textContent = s.name + " を今夜の香りに選びました";
  }

  function renderDetail() {
    const box = document.querySelector("[data-product-detail]");
    if (!box) return;
    const s = P.findSeries(document.body.dataset.series);
    if (!s) return;
    const params = new URLSearchParams(location.search);
    const wanted = params.get("type") || "set";
    // 指定の種類がない商品（お試しセットなど）は、最初の選択肢を選んでおく
    const initialType = s.variants.some(function (v) { return v.type === wanted; }) ? wanted : s.variants[0].type;
    const isBath = function (v) { return v.type.indexOf("bath") === 0; };

    const variants = s.variants.map(function (v) {
      return (
        '<label class="variant">' +
        '<input type="radio" name="sku" value="' + v.sku + '"' + (v.type === initialType ? " checked" : "") + ">" +
        '<span class="variant__name">' + v.label + "<small>" + v.sub + "</small></span>" +
        '<span class="variant__price">' + u.yen(v.price) + "</span></label>"
      );
    }).join("");

    const thumbs = s.images.map(function (src, i) {
      return '<button type="button" data-thumb="' + src + '"' + (i === 0 ? ' aria-current="true"' : "") + ' aria-label="画像' + (i + 1) + 'を表示"><img src="' + u.path(src) + '" alt="" width="72" height="72" loading="lazy"></button>';
    }).join("");

    const shareText = encodeURIComponent("HANAMORI " + s.name + " — " + s.mood);
    const shareUrl = encodeURIComponent(location.href.split("?")[0]);

    box.innerHTML =
      '<div class="product-detail container">' +
      '<div class="product-gallery">' +
      '<div class="product-gallery__main"><img data-main-image src="' + u.path(s.images[0]) + '" alt="' + s.name + 'の商品画像" width="800" height="800"></div>' +
      '<div class="product-gallery__thumbs">' + thumbs + "</div></div>" +
      '<div class="product-info">' +
      '<p class="product-info__series">' + s.name + "</p>" +
      "<h1>" + (s.title || s.nameJa + " シリーズ") + "</h1>" +
      '<p class="product-info__notes">' + (s.bathOnly ? "内容：" : "香り：") + s.notes + "</p>" +
      '<p class="product-info__desc">' + s.desc + "</p>" +
      (s.profile
        ? '<dl class="scent-profile">' + P.profileAxes.map(function (a) {
            return '<div class="scent-profile__row"><dt>' + a.label + "</dt><dd>" + profileMeter(s.profile[a.key], a.label) + "</dd></div>";
          }).join("") + "</dl>"
        : "") +
      '<form data-add-form>' +
      '<fieldset style="border:0;padding:0;margin:0"><legend class="visually-hidden">商品を選ぶ</legend><div class="variant-list">' + variants + "</div></fieldset>" +
      '<div class="purchase-row">' +
      '<div class="qty"><button type="button" data-step="-1" aria-label="数量を減らす">−</button><input type="number" name="qty" min="1" max="10" value="1" aria-label="数量"><button type="button" data-step="1" aria-label="数量を増やす">＋</button></div>' +
      '<button class="button" type="submit" id="add-to-cart">カートに入れる</button>' +
      "</div>" +
      // お試しセット：定期購入ではないことを添える。香りの商品：迷った人をお試しセットへ戻す道（文字リンクで控えめに）
      (s.id === P.trialSet.id
        ? '<p class="cta-note">送料無料・1回きりのお届けで、定期購入ではありません</p>'
        : '<p class="product-info__trial">ほかの香りも試したい方は <a class="text-link" href="' + u.path(P.trialSet.url) + '">5つの香りのお試しセット（送料無料）</a></p>') +
      "</form>" +
      '<div class="share-row">シェアする' +
      '<div class="sns-links"><a href="https://x.com/intent/post?text=' + shareText + "&url=" + shareUrl + '" target="_blank" rel="noopener" aria-label="Xでシェア（新しいタブで開く）">' + HANAMORI.icons.x + "</a></div></div>" +

      '<div class="spec-block"><h2>使い方</h2>' +
      (s.bathOnly
        ? "<p>お湯（約180L）に1包（40g）を入れ、よくかき混ぜてご入浴ください。</p></div>"
        : "<p>シャンプー：髪と頭皮を十分にぬらし、適量を手に取って泡立て、指の腹でやさしく洗います。トリートメント：シャンプー後に毛先を中心になじませ、1〜3分おいてからすすぎます。薬用入浴剤：お湯（約180L）に1包（40g）を入れ、よくかき混ぜてご入浴ください。</p></div>") +
      '<div class="spec-block"><h2>薬用入浴剤の効能効果</h2><p>' + P.bathEffects + '</p><p class="note">医薬部外品。有効成分：炭酸水素ナトリウム、乾燥硫酸ナトリウム。</p></div>' +
      '<div class="spec-block"><h2>ご注意</h2><p class="note">肌に異常が生じていないかよく注意して使用してください。肌に合わないときは使用を中止し、皮ふ科専門医等へご相談ください。' + (s.bathOnly ? "" : "シャンプー・トリートメントは化粧品です。") + '※本サイトは架空ブランドのデモのため、成分・効能は表示例です。</p></div>' +
      "</div></div>";

    // サムネイル切り替え
    const main = box.querySelector("[data-main-image]");
    box.querySelectorAll("[data-thumb]").forEach(function (b) {
      b.addEventListener("click", function () {
        main.src = u.path(b.dataset.thumb);
        box.querySelectorAll("[data-thumb]").forEach(function (x) { x.removeAttribute("aria-current"); });
        b.setAttribute("aria-current", "true");
      });
    });

    // 数量
    const qty = box.querySelector('input[name="qty"]');
    box.querySelectorAll("[data-step]").forEach(function (b) {
      b.addEventListener("click", function () {
        qty.value = Math.max(1, Math.min(10, (parseInt(qty.value, 10) || 1) + parseInt(b.dataset.step, 10)));
      });
    });

    // カートに入れる
    const form = box.querySelector("[data-add-form]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const sku = form.querySelector('input[name="sku"]:checked').value;
      HANAMORI.cart.add(sku, parseInt(qty.value, 10) || 1);
      u.toast("カートに追加しました");
    });

    // スマートフォン用の固定購入バー
    const bar = document.querySelector("[data-buy-bar]");
    if (bar) {
      const updateBar = function () {
        const v = P.findSku(form.querySelector('input[name="sku"]:checked').value).variant;
        bar.querySelector("[data-bar-label]").innerHTML = "<strong>" + v.label + "</strong>" + u.yen(v.price) + "（税込）";
      };
      form.addEventListener("change", updateBar);
      updateBar();
      bar.querySelector("button").addEventListener("click", function () { form.requestSubmit(); });
      // ページの中の「カートに入れる」やフッターが画面にある間は隠す（同じボタンを同時に2つ見せない）
      if ("IntersectionObserver" in window) {
        const seen = new Set();
        const io = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
          bar.classList.toggle("is-hidden", seen.size > 0);
          bar.inert = seen.size > 0;
        });
        [form.querySelector('button[type="submit"]'), document.querySelector(".site-footer")].filter(Boolean).forEach(function (el) { io.observe(el); });
      }
    }
    // 画面に表示中の商品画像（初期選択に合わせる）
    const selected = P.findSku(form.querySelector('input[name="sku"]:checked').value).variant;
    main.src = u.path(selected.image);
  }

  // 料金一覧（トップ）：先頭はお試しセット。ほかは全シリーズ共通の価格
  const priceTypes = ["trial5", "bath1", "bath6", "shampoo", "treatment"];
  function renderPrices() {
    document.querySelectorAll("[data-price-list]").forEach(function (box) {
      const variants = priceTypes.map(P.findType);
      box.innerHTML =
        '<ul class="price-list reveal">' +
        variants.map(function (v, i) {
          return (
            '<li class="price-list__item' + (i === 0 ? " price-list__item--first" : "") + '">' +
            '<span class="price-list__name">' + v.label + "<small>" + v.sub + "</small></span>" +
            '<span class="price-list__price">' + u.yen(v.price) + "<small>（税込）</small></span></li>"
          );
        }).join("") +
        "</ul>";
    });
  }

  // 香りの印象（1〜5）を、5つの点で表す。読み上げでは「甘さ 4（5段階）」
  function profileMeter(value, label) {
    let dots = "";
    for (let i = 1; i <= 5; i++) dots += '<span class="scent-meter__dot' + (i <= value ? " is-on" : "") + '"></span>';
    return '<span class="scent-meter" role="img" aria-label="' + label + " " + value + '（5段階）">' + dots + "</span>";
  }

  // 香りの地図（商品一覧）[data-scent-compare]
  // 横軸「すっきり ↔ 甘い」（甘さ − すっきり感）、縦軸「軽やか ↔ 深い」（深み）の図に、5つの香りを丸い写真で置く。
  // 丸を押すと、その香りの3つの目安・素材・商品ページへのリンクが図の下に出る（最初は1つ目の香りを選んでおく）。
  // 写真は図のための小さな写真（assets/images/moods/thumb/、1枚 8〜18KB）を、図が画面に近づいてから読み込む
  function renderScentCompare() {
    document.querySelectorAll("[data-scent-compare]").forEach(function (box) {
      const axes = P.profileAxes;
      // 横は「甘さ − すっきり感」を、5つの中のいちばん左・いちばん右で 0〜1 に広げる（丸どうしが近づきすぎないように）
      const raw = P.series.map(function (s) { return s.profile.sweet - s.profile.fresh; });
      const min = Math.min.apply(null, raw), max = Math.max.apply(null, raw);
      const pos = function (s) {
        return {
          x: max === min ? 0.5 : (s.profile.sweet - s.profile.fresh - min) / (max - min),   // 0：すっきり 〜 1：甘い
          y: (s.profile.deep - 1) / 4                                                         // 0：軽やか 〜 1：深い
        };
      };
      const all = P.series.map(pos);
      // 名前は丸の下に置くが、すぐ下（斜め下）に別の丸があるときは、重ならないよう丸の上に置く
      const labelTop = function (p) {
        return all.some(function (q) { return q !== p && p.y - q.y > 0 && p.y - q.y < 0.4 && Math.abs(p.x - q.x) < 0.35; });
      };
      box.innerHTML =
        '<div class="scent-map">' +
        '<div class="scent-map__field">' +
        '<span class="scent-map__axis scent-map__axis--top" aria-hidden="true">深い・落ち着き</span>' +
        '<span class="scent-map__axis scent-map__axis--bottom" aria-hidden="true">軽やか</span>' +
        '<span class="scent-map__axis scent-map__axis--left" aria-hidden="true">すっきり</span>' +
        '<span class="scent-map__axis scent-map__axis--right" aria-hidden="true">やわらか・甘い</span>' +
        '<ul class="scent-map__points" role="list">' +
        P.series.map(function (s, i) {
          const p = all[i];
          const values = axes.map(function (a) { return a.label + s.profile[a.key]; }).join("・");
          return '<li' + (labelTop(p) ? ' class="is-label-top"' : "") + ' style="--x:' + p.x + ";--y:" + p.y + ";--scent-color:" + s.color + ";--i:" + i + '">' +
            '<button type="button" class="scent-map__point" data-i="' + i + '" aria-pressed="' + (i === 0) + '" aria-controls="scent-map-detail" aria-label="' + s.name + "（" + values + "、5段階）" + '">' +
            '<span class="scent-map__photo"><img class="lazy-img" data-src="' + u.path("assets/images/moods/thumb/" + s.id + ".jpg") + '" alt="" width="160" height="200" loading="lazy" decoding="async"></span>' +
            '<span class="scent-map__name" aria-hidden="true">' + s.name + "</span></button></li>";
        }).join("") +
        "</ul></div>" +
        '<div class="scent-map__detail" id="scent-map-detail" aria-live="polite"></div>' +
        "</div>";
      const detail = box.querySelector(".scent-map__detail");
      const points = box.querySelectorAll(".scent-map__point");
      detail.innerHTML = '<span class="scent-map__d-bgs" aria-hidden="true"></span><div class="scent-map__d-body"></div>';
      const bgs = detail.firstChild;
      const body = detail.lastChild;
      let current = 0;
      let seen = !("IntersectionObserver" in window);
      function show(i) {
        const s = P.series[i];
        current = i;
        points.forEach(function (b, j) { b.setAttribute("aria-pressed", String(j === i)); });
        detail.style.setProperty("--scent-color", s.color);
        const src = thumb(i);
        // 素材の札は3つまで（写真の上に浮かべる）
        const chips = s.notes.split("・").slice(0, 3).map(function (n) { return "<li>" + n + "</li>"; }).join("");
        body.innerHTML =
          '<div class="scent-map__d-head">' +
          '<span class="scent-map__d-photo"><img src="' + src + '" alt="" width="160" height="200" loading="lazy" decoding="async"></span>' +
          '<span class="scent-map__d-text"><span class="scent-map__d-name">' + s.name + "</span>" +
          '<span class="scent-map__d-notes">' + s.notes + "</span></span></div>" +
          '<ul class="scent-map__bars" role="list">' + axes.map(function (a, n) {
            const v = s.profile[a.key];
            return '<li><span class="scent-map__bar-label">' + a.label + '</span><span class="scent-map__bar" role="img" aria-label="' + a.label + " " + v + '（5段階）"><span style="--v:' + v + ";--n:" + n + '"></span></span></li>';
          }).join("") + "</ul>" +
          '<div class="scent-map__d-foot">' +
          '<ul class="scent-map__chips" role="list" aria-hidden="true">' + chips + "</ul>" +
          '<p class="scent-map__d-more"><a class="text-link" href="' + u.path(s.url) + '">' + s.name + " のページへ</a></p></div>";
        scene();
        grow();
      }
      // 写真は図の丸と同じ小さな写真。図の丸ですでに読み込んでいればそれを使い回す（新しい読み込みは増えない）
      function thumb(i) {
        const img = points[i].querySelector("img");
        return (img && (img.currentSrc || img.getAttribute("src"))) || u.path("assets/images/moods/thumb/" + P.series[i].id + ".jpg");
      }
      // カードの下半分に、香りの写真を大きくぼかして敷く。切り替えると、前の写真の上に次の写真がゆっくり重なる。
      // 写真は元の写真（moods/*-tone.webp）を 400×500 に縮めて、あらかじめぼかしておいたもの（moods/blur/、1枚 11〜15KB）。
      // ブラウザでぼかす処理をしないので軽く、なめらか。説明が画面に近づくまでは敷かない（ページを開いた時点では読み込まない）
      function scene() {
        if (!seen) return;
        const olds = Array.prototype.slice.call(bgs.children);
        const layer = document.createElement("span");
        layer.style.backgroundImage = "url('" + u.path("assets/images/moods/blur/" + P.series[current].id + ".jpg") + "')";
        bgs.appendChild(layer);
        requestAnimationFrame(function () { layer.classList.add("is-on"); });
        setTimeout(function () { olds.forEach(function (o) { o.remove(); }); }, 1000);
      }
      // 目盛りが伸びる：説明が初めて画面に入ったとき、と香りを切り替えたとき
      function grow() {
        if (!seen) return;
        detail.classList.remove("is-swap");
        void detail.offsetWidth;   // 同じ香りでも、もう一度0から伸ばす
        detail.classList.add("is-swap");
      }
      if (!seen) {
        const io = new IntersectionObserver(function (es) {
          if (!es[0].isIntersecting) return;
          io.disconnect();
          seen = true;
          scene();
          grow();
        }, { threshold: 0.4 });
        io.observe(detail);
      }
      box.addEventListener("click", function (e) {
        const b = e.target.closest(".scent-map__point");
        if (b) show(+b.dataset.i);
      });
      show(0);
    });
  }

  // 香りで変わる、今夜の20分（バスタイムの過ごし方）[data-scent-scenes]
  // 5つの香りの丸を押すと、その香りの「こんな夜に」と「おすすめの過ごし方」が出て、香りの写真が押した場所から背景に広がる。
  // ページの外へは飛ばさない（次に読む「成分とこだわり」への流れを切らないため）。
  // 丸の写真は小さな写真（moods/thumb/）、背景はあらかじめぼかした写真（moods/blur/）。背景は欄が画面に入ってから読み込む
  function renderScentScenes() {
    document.querySelectorAll("[data-scent-scenes]").forEach(function (box) {
      const section = box.closest("section");
      box.innerHTML =
        '<div class="scenes__picker" role="group" aria-label="香りを選ぶ">' +
        P.series.map(function (s, i) {
          return '<button type="button" class="scenes__btn" data-i="' + i + '" aria-pressed="' + (i === 0) + '" aria-controls="scenes-card" style="--scent-color:' + s.color + '">' +
            '<span class="scenes__photo"><img class="lazy-img" data-src="' + u.path("assets/images/moods/thumb/" + s.id + ".jpg") + '" alt="" width="160" height="200" decoding="async"></span>' +
            '<span class="scenes__label">' + s.name + "</span></button>";
        }).join("") +
        "</div>" +
        '<div class="scenes__card" id="scenes-card" aria-live="polite"></div>';
      const btns = box.querySelectorAll(".scenes__btn");
      const card = box.querySelector(".scenes__card");
      const bg = document.createElement("div");
      bg.className = "trial-bg scenes-bg";
      bg.setAttribute("aria-hidden", "true");
      section.insertBefore(bg, section.firstChild);
      const still = u.reducedMotion();
      let seen = !("IntersectionObserver" in window);
      let current = 0;

      // 押した丸の真ん中から、香りの写真が水のように広がる（トップの「5つの夜」と同じ動き）
      function spread(i) {
        if (!seen) return;
        const s = P.series[i];
        const r = section.getBoundingClientRect();
        const br = btns[i].getBoundingClientRect();
        const x = br.left + br.width / 2 - r.left;
        const y = br.top + br.height / 2 - r.top;
        const radius = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
        const olds = Array.prototype.slice.call(bg.querySelectorAll(".trial-bg__layer"));
        const layer = document.createElement("div");
        layer.className = "trial-bg__layer";
        layer.style.backgroundImage = "url('" + u.path("assets/images/moods/blur/" + s.id + ".jpg") + "')";
        layer.style.setProperty("--x", x + "px");
        layer.style.setProperty("--y", y + "px");
        layer.style.setProperty("--r", Math.ceil(radius) + "px");
        bg.appendChild(layer);
        bg.classList.add("is-on");
        const done = function () { olds.forEach(function (l) { l.remove(); }); };
        if (still) { layer.classList.add("is-open"); done(); return; }
        layer.getBoundingClientRect();   // 広がる前の状態を一度描かせてから広げる
        layer.classList.add("is-open");
        setTimeout(done, 1500);
      }
      function show(i) {
        const s = P.series[i];
        current = i;
        btns.forEach(function (b, j) { b.setAttribute("aria-pressed", String(j === i)); });
        card.style.setProperty("--scent-color", s.color);
        card.innerHTML =
          '<p class="scenes__night">' + s.night + "</p>" +
          '<h3 class="scenes__name">' + s.name + "</h3>" +
          '<p class="scenes__ritual">' + s.ritual + "</p>" +
          '<p class="scenes__notes">' + s.notes + "</p>";
        // 下の20分の手順の言葉にも、選んだ香りの名前と素材を入れる
        document.querySelectorAll("[data-scene-name]").forEach(function (el) { el.textContent = s.name; });
        document.querySelectorAll("[data-scene-notes]").forEach(function (el) { el.textContent = s.notes; });
        document.querySelectorAll("[data-scene-steps]").forEach(function (el) { el.style.setProperty("--scent-color", s.color); });
        spread(i);
      }
      box.addEventListener("click", function (e) {
        const b = e.target.closest(".scenes__btn");
        if (b && +b.dataset.i !== current) show(+b.dataset.i);
      });
      show(0);
      // 欄が画面に入ったら、選んである香りの写真を1回広げる（押すと景色が変わることも伝わる）
      if (!seen) {
        const io = new IntersectionObserver(function (es) {
          if (!es[0].isIntersecting) return;
          io.disconnect();
          seen = true;
          spread(current);
        }, { threshold: 0.5 });
        io.observe(box);
      }
    });
  }

  // お試しセットのお得さ：単品（1包）を5つ買う場合と比べる [data-trial-compare]
  function renderTrialCompare() {
    document.querySelectorAll("[data-trial-compare]").forEach(function (box) {
      const one = P.findType("bath1"), trial = P.trialSet.variants[0], fee = HANAMORI.site.shippingFee;
      box.innerHTML =
        '<table class="compare-table"><caption class="visually-hidden">お試しセットと単品5包の比較</caption>' +
        '<thead><tr><th scope="col"></th><th scope="col">単品を5包</th><th scope="col">お試しセット</th></tr></thead><tbody>' +
        '<tr><th scope="row">商品代</th><td>' + u.yen(one.price * 5) + '</td><td>' + u.yen(trial.price) + "</td></tr>" +
        '<tr><th scope="row">送料</th><td>' + u.yen(fee) + "</td><td>無料</td></tr>" +
        '<tr><th scope="row">香り</th><td>選んだ香り</td><td>5つの香り 各1包</td></tr>' +
        '<tr class="compare-table__total"><th scope="row">お支払い</th><td>' + u.yen(one.price * 5 + fee) + '</td><td><strong>' + u.yen(trial.price) + "</strong></td></tr>" +
        "</tbody></table>" +
        '<p class="note">価格はすべて税込。単品の送料は、ほかの商品と合わせて' + u.yen(HANAMORI.site.freeShippingFrom) + "以上で無料になります。</p>";
    });
  }

  // 5日間の香りめぐり（お試しセットのページ）[data-scent-tour]：1日1包、気分に合わせて
  function renderScentTour() {
    document.querySelectorAll("[data-scent-tour]").forEach(function (box) {
      box.innerHTML = '<ol class="scent-tour" role="list">' + P.series.map(function (s, i) {
        return (
          '<li class="scent-tour__item reveal" data-delay="' + (i % 4) + '">' +
          '<span class="scent-tour__media"><img src="' + u.path(s.moodImage) + '" alt="" width="600" height="750" loading="lazy" decoding="async"></span>' +
          '<span class="scent-tour__day en">Night ' + (i + 1) + "</span>" +
          '<span class="scent-tour__night">' + s.night + "</span>" +
          '<span class="scent-tour__name">' + s.name + "</span>" +
          '<span class="scent-tour__notes">' + s.notes + "</span></li>"
        );
      }).join("") + "</ol>";
    });
  }

  // お試しした方の声：[data-voices]（中身は site.js の voices）
  function renderVoices() {
    document.querySelectorAll("[data-voices]").forEach(function (box) {
      box.innerHTML = '<div class="voice-list">' + HANAMORI.site.voices.map(function (v, i) {
        return (
          '<figure class="voice-card reveal" data-delay="' + i + '">' +
          '<blockquote class="voice-card__text"><p>' + u.escape(v.text) + "</p></blockquote>" +
          '<figcaption class="voice-card__who">' + u.escape(v.who) + '<span class="voice-card__scent">' + u.escape(v.scent) + "</span></figcaption>" +
          "</figure>"
        );
      }).join("") + "</div>";
    });
  }

  // トップ：声を、時間の流れの中の決まった場所に1つずつ置く [data-voice-at="start|soak|trial"]
  // 声に書かれた香りの色を縁に使い、上の「今夜はどんな気分？」のカードとつなげる
  function renderVoicesAt() {
    document.querySelectorAll("[data-voice-at]").forEach(function (box) {
      const v = HANAMORI.site.voices.find(function (x) { return x.at === box.dataset.voiceAt; });
      if (!v) return;
      const s = P.series.find(function (x) { return x.name === v.scent; });
      box.innerHTML =
        '<figure class="voice-bubble reveal"' + (s ? ' style="--scent-color:' + s.color + '"' : "") + ">" +
        '<blockquote class="voice-bubble__text"><p>' + u.escape(v.text) + "</p></blockquote>" +
        '<figcaption class="voice-bubble__who">' + u.escape(v.who) +
        (s ? '<a class="voice-bubble__scent" href="' + u.path(s.url) + '">' + u.escape(v.scent) + "</a>" : "") +
        "</figcaption></figure>";
    });
  }

  // トップ：お試しセットの5包を「5つの夜」として並べる [data-trial-nights]
  // 1つを押すと、その香りの写真が、押した場所から水が広がるようにセクションの背景いっぱいに広がる。
  // もう一度押すと元の背景に戻る（top.css の .trial-bg）
  function renderTrialNights() {
    document.querySelectorAll("[data-trial-nights]").forEach(function (box) {
      box.innerHTML = '<ol class="trial-nights" role="list">' + P.series.map(function (s, i) {
        return (
          '<li class="trial-nights__item reveal" data-delay="' + (i % 4) + '" data-series="' + s.id + '" style="--scent-color:' + s.color + ";--i:" + i + '">' +
          '<button type="button" class="trial-nights__btn" aria-pressed="false" data-night-bg="' + u.path(s.moodImage) + '">' +
          '<span class="trial-nights__media"><img class="lazy-img" data-src="' + u.path(s.moodImage) + '" alt="" width="600" height="750" decoding="async"></span>' +
          '<span class="trial-nights__day en">Night ' + (i + 1) + "</span>" +
          '<span class="trial-nights__name">' + s.name + '</span><span class="visually-hidden">の写真を背景に広げる</span></button></li>'
        );
      }).join("") + "</ol>";

      const section = box.closest("section");
      if (!section) return;
      const bg = document.createElement("div");
      bg.className = "trial-bg";
      bg.setAttribute("aria-hidden", "true");
      section.insertBefore(bg, section.firstChild);
      const still = u.reducedMotion();

      box.addEventListener("click", function (e) {
        const btn = e.target.closest(".trial-nights__btn");
        if (!btn) return;
        const on = btn.getAttribute("aria-pressed") !== "true";
        box.querySelectorAll(".trial-nights__btn").forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn && on)); });

        // 広がりの中心：押した場所（キーボードで押したときはボタンの真ん中）
        const r = section.getBoundingClientRect();
        const br = btn.getBoundingClientRect();
        const x = (e.clientX || br.left + br.width / 2) - r.left;
        const y = (e.clientY || br.top + br.height / 2) - r.top;
        const radius = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));

        // 水の輪（押した場所から2重に広がる）
        if (!still) {
          const ring = document.createElement("span");
          ring.className = "trial-bg__ring";
          ring.style.left = x + "px";
          ring.style.top = y + "px";
          ring.style.setProperty("--scent-color", btn.parentNode.style.getPropertyValue("--scent-color"));
          bg.appendChild(ring);
          ring.addEventListener("animationend", function () { ring.remove(); });
        }

        const olds = Array.prototype.slice.call(bg.querySelectorAll(".trial-bg__layer"));
        if (!on) {   // 同じ香りをもう一度押した：写真を消して元の背景へ
          bg.classList.remove("is-on");
          olds.forEach(function (l) { l.classList.add("is-leaving"); setTimeout(function () { l.remove(); }, 900); });
          return;
        }
        const layer = document.createElement("div");
        layer.className = "trial-bg__layer";
        layer.style.backgroundImage = "url('" + btn.dataset.nightBg + "')";
        layer.style.setProperty("--x", x + "px");
        layer.style.setProperty("--y", y + "px");
        layer.style.setProperty("--r", Math.ceil(radius) + "px");
        bg.appendChild(layer);
        bg.classList.add("is-on");
        const done = function () { olds.forEach(function (l) { l.remove(); }); };
        if (still) { layer.classList.add("is-open"); done(); return; }
        layer.getBoundingClientRect();           // 広がる前の状態を一度描かせてから広げる
        layer.classList.add("is-open");
        setTimeout(done, 1500);
      });

      // スマホ・タブレット（指で操作するとき、または画面の幅が 959px まで）：押せることを、言葉の注釈ではなく、最初の1回だけの自動再生で見せる（top.css の .trial-tap など）
      //   1. 欄が画面に入ったら、1つ目の丸を指で押したような波紋とへこみ → 景色が一瞬広がって、元に戻る
      //   2. そのあとは、5つの丸が順番に、ゆっくり脈打つ輪で光り続ける（自分で押したら止める）
      // 動きを控える設定のときは何もしない
      if (still || !("IntersectionObserver" in window)) return;
      // PC（カーソルで操作でき、幅が 960px 以上）：欄が画面にある間だけ、ランダムな丸から水の輪がときどき広がり、押せることを伝える
      if (!window.matchMedia("(hover: none), (pointer: coarse), (max-width: 959px)").matches) {
        const btns = Array.prototype.slice.call(box.querySelectorAll(".trial-nights__btn"));
        let timer = 0;
        let last = -1;
        const ripple = function () {
          // 乗せている丸・押してある丸は選ばない。同じ丸が続かないようにする
          const pool = btns.filter(function (b, i) { return i !== last && !b.matches(":hover") && b.getAttribute("aria-pressed") !== "true"; });
          if (pool.length) {
            const b = pool[Math.floor(Math.random() * pool.length)];
            last = btns.indexOf(b);
            b.classList.remove("is-ripple");
            void b.offsetWidth;   // 同じ丸でも、もう一度最初から広げる
            b.classList.add("is-ripple");
            setTimeout(function () { b.classList.remove("is-ripple"); }, 3200);
          }
          timer = setTimeout(ripple, 2200 + Math.random() * 1800);
        };
        new IntersectionObserver(function (es) {
          clearTimeout(timer);
          if (es[0].isIntersecting) timer = setTimeout(ripple, 900);
        }, { threshold: 0.4 }).observe(box);
        return;
      }
      const list = box.querySelector(".trial-nights");
      const first = box.querySelector(".trial-nights__btn");   // 見本で押す丸
      const timers = [];
      let used = false;
      const later = function (fn, ms) { timers.push(setTimeout(fn, ms)); };
      const stop = function () {
        used = true;
        timers.forEach(clearTimeout);
        list.classList.remove("is-pulsing");
      };
      // 自分で押したとき（プログラムで押したときは isTrusted が false）
      box.addEventListener("click", function (e) { if (e.isTrusted && e.target.closest(".trial-nights__btn")) stop(); });
      const tap = function () {
        const media = first.querySelector(".trial-nights__media");
        const t = document.createElement("span");
        t.className = "trial-tap";
        media.appendChild(t);
        setTimeout(function () { t.remove(); }, 1500);
        first.classList.add("is-demo");
        setTimeout(function () { first.classList.remove("is-demo"); }, 700);
      };
      const io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        if (used) return;
        // 上で今夜の香りを選んでいれば、その丸がすでに押された状態なので、見本は見せずに脈打つ輪だけにする
        if (box.querySelector(".trial-nights__item.is-picked")) { list.classList.add("is-pulsing"); return; }
        later(tap, 500);
        later(function () { if (first.getAttribute("aria-pressed") !== "true") first.click(); }, 700);
        later(function () { if (first.getAttribute("aria-pressed") === "true") first.click(); }, 2300);
        later(function () { list.classList.add("is-pulsing"); }, 3200);
      }, { threshold: 0.6 });
      io.observe(list);
    });
  }

  // site.js の値を差し込む（送料・発送の目安など）
  function renderSiteValues() {
    document.querySelectorAll("[data-site-yen]").forEach(function (el) {
      el.textContent = u.yen(HANAMORI.site[el.dataset.siteYen]);
    });
    document.querySelectorAll("[data-site-text]").forEach(function (el) {
      el.textContent = HANAMORI.site[el.dataset.siteText];
    });
    // 商品の価格。例：data-price-of="trial5" → ¥1,500（お試しセット）、"bath1" → ¥330
    document.querySelectorAll("[data-price-of]").forEach(function (el) {
      const v = P.findType(el.dataset.priceOf);
      if (v) el.textContent = u.yen(v.price);
    });
  }

  // スマートフォンの追従ボタン：お試しのボタンが画面にないときだけ下から出す
  // 隠す目印：ファーストビュー、ページ内のお試しボタン、フッター（ボタンが2つ並ばないように）
  function trialBar() {
    const bar = document.querySelector("[data-trial-bar]");
    if (!bar || !("IntersectionObserver" in window)) return;
    // ファーストビューは、少しスクロールしたら（下端が画面の7割の高さより上に来たら）出す。
    // トップのファーストビューにはボタンを置いていないので、ここが最初のお試しへの入口になる
    const hero = document.querySelector(".hero, .page-hero");
    // ほかのお試しへの誘い（本文の購入ボタン・文字リンク、次に読むページ）やフッターが画面にある間は隠す。
    // 同じ誘いを同時に2つ見せない（ヘッダーのメニューは常に見えているので数えない）
    const targets = [document.querySelector(".site-footer, footer")]
      .concat(Array.prototype.slice.call(document.querySelectorAll('main a[href*="trial-set"], .next-read a[href*="trial-set"]')))
      .filter(Boolean);
    const seen = new Set();
    // 自分から開いて価格を見せることはしない（売り込みが強くなるため）。開くのは、触れた・カーソルを乗せたときだけ（misc.css）
    const onChange = function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      const show = seen.size === 0;
      bar.classList.toggle("is-visible", show);
      bar.inert = !show;            // 隠れている間はキーボードでも選ばれないように
      if (!show) bar.classList.remove("is-open");
    };
    const io = new IntersectionObserver(onChange);
    bar.inert = true;
    targets.forEach(function (t) { io.observe(t); });
    if (hero) new IntersectionObserver(onChange, { rootMargin: "-70% 0px 0px 0px" }).observe(hero);
  }


  HANAMORI.product = {
    init: function () {
      renderList();
      renderLineup();
      renderScents();
      renderPrices();
      renderVoices();
      renderVoicesAt();
      renderTrialNights();
      renderTrialCompare();
      renderScentCompare();
      renderScentScenes();
      renderScentTour();
      renderSiteValues();
      renderDetail();
      trialBar();
    }
  };
})();
