/* ==========================================================
   成分とこだわり（html/ingredients.html・css/pages/ingredients.css）
   1つの情報は1か所に、1つの部品には1つの役割だけ：
   - スクロール＝読み進める：章が画面の真ん中に来たら、進み具合と（PC は）左の写真を切り替える
   - 右端の香りのしずく＝香りを選ぶ：香りの章を読んでいる間だけ浮かぶ。押すと、本がその香りのページへふわっとめくれる
     （本が画面の外にあるときは、本までなめらかに移動してからめくる）。今のページの香りの丸が伸びて名前が出る
   - 香りの本＝香りの内容を見せる：1ページに1つの香り。指で横に払う・左右の矢印キーでもめくれる
   - 右下のお試しボタンは変えない
   ========================================================== */
window.HANAMORI = window.HANAMORI || {};

(function () {
  function init() {
    const root = document.querySelector("[data-ingredients]");
    if (!root || !HANAMORI.products) return;
    const P = HANAMORI.products;
    const u = HANAMORI.utils;
    const series = P.series;
    const still = u.reducedMotion();
    const hasIO = "IntersectionObserver" in window;

    // 効能効果（医薬部外品の表示。products.js の bathEffects）
    const effects = root.querySelector("[data-effects]");
    if (effects) effects.innerHTML = P.bathEffects.split("、").map(function (t, i) { return '<li style="--i:' + i + '">' + t + "</li>"; }).join("");

    // ---- スクロール：章ごとに進み具合と左の写真を切り替える ----
    const stage = root.querySelector(".ing-stage");
    const shots = stage.querySelectorAll("img");
    const bars = stage.querySelectorAll(".ing-progress i");
    const chapters = root.querySelectorAll(".ing-ch");
    let chapterNow = 0;
    let pageNow = 0;
    function paintProgress() {
      bars.forEach(function (b, i) {
        // 香りの章（3つ目）は、本のページを進めた分だけ満ちる
        const p = i < chapterNow ? 100 : i > chapterNow ? 0 : (i === 2 ? (pageNow + 1) / series.length * 100 : 50);
        b.style.setProperty("--p", p + "%");
      });
    }
    function showChapter(el) {
      chapterNow = Array.prototype.indexOf.call(chapters, el);
      shots.forEach(function (im) { im.classList.toggle("is-on", im.dataset.shot === el.dataset.shot); });
      paintProgress();
    }

    // ---- 香りの本 ----
    const book = root.querySelector("[data-book]");
    const pagesBox = book.querySelector("[data-pages]");
    const status = book.querySelector("[data-book-status]");
    pagesBox.innerHTML = series.map(function (s, i) {
      return (
        '<article class="ing-page' + (i === 0 ? " is-current" : "") + '" style="--c:' + s.color + '" aria-labelledby="ing-page-' + s.id + '"' + (i === 0 ? "" : " inert") + ">" +
        '<img class="ing-page__photo" src="' + u.path(s.moodImage) + '" alt="" width="600" height="750" loading="lazy" decoding="async">' +
        '<div class="ing-page__body">' +
        '<p class="ing-page__no">' + (i + 1) + " / " + series.length + "</p>" +
        '<h3 class="ing-page__name" id="ing-page-' + s.id + '">' + s.name + "</h3>" +
        '<p class="ing-page__mood">' + s.mood + "</p>" +
        '<ul class="ing-notes">' + s.notes.split("・").map(function (n, j) { return '<li style="--i:' + j + '">' + n + "</li>"; }).join("") + "</ul>" +
        // お試しへの入口は右下のお試しボタンに任せる（同じ役割を本の中に重ねない）
        '<p class="ing-page__links"><a href="' + u.path(s.url) + '" data-to-scent>' + s.name + " のページへ →</a></p>" +
        "</div>" +
        '<span class="ing-page__corner" aria-hidden="true"></span>' +
        "</article>"
      );
    }).join("");
    const pages = pagesBox.querySelectorAll(".ing-page");

    // 右端の香りのしずく
    const rail = document.querySelector("[data-rail]");
    rail.innerHTML = series.map(function (s, i) {
      return '<button type="button" class="ing-tab" style="--c:' + s.color + ";--i:" + i + ";--img:url('" + u.path(s.moodImage) + "')\" data-i=\"" + i + '" aria-current="false" aria-label="' + s.name + ' のページを開く">' +
        '<span class="ing-tab__name" aria-hidden="true">' + s.name + '</span><span class="ing-tab__dot" aria-hidden="true"></span></button>';
    }).join("");
    const tabs = rail.querySelectorAll(".ing-tab");

    function paintBook() {
      const s = series[pageNow];
      tabs.forEach(function (t, i) { t.setAttribute("aria-current", String(i === pageNow)); });
      stage.style.setProperty("--c", s.color);
      status.textContent = (pageNow + 1) + " / " + series.length + "　" + s.name;
      paintProgress();
    }

    // n ページ目を開く（めくる向きは番号の大小で決める）
    function turnTo(n) {
      if (n < 0 || n >= series.length || n === pageNow) return;
      const dir = n > pageNow ? "next" : "prev";
      const from = pages[pageNow];
      const to = pages[n];
      pagesBox.classList.remove("is-hint");
      from.classList.remove("is-current", "is-in-next", "is-in-prev");
      from.setAttribute("inert", "");
      to.removeAttribute("inert");
      if (!still) {
        from.classList.add("is-out-" + dir);
        from.addEventListener("animationend", function done() {
          from.removeEventListener("animationend", done);
          from.classList.remove("is-out-next", "is-out-prev");
        });
        to.classList.add("is-in-" + dir);
      }
      to.classList.add("is-current");
      pageNow = n;
      paintBook();
    }

    // しずくを押す：本が画面に見えていればそのままめくる。見えていなければ、本までなめらかに移動してからめくる
    rail.addEventListener("click", function (e) {
      const t = e.target.closest(".ing-tab");
      if (!t) return;
      const n = +t.dataset.i;
      const r = pagesBox.getBoundingClientRect();
      const visible = r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.4;
      if (visible) { turnTo(n); return; }
      pagesBox.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
      setTimeout(function () { turnTo(n); }, still ? 0 : 450);
    });
    pagesBox.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); turnTo(pageNow + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); turnTo(pageNow - 1); }
    });
    // 指で横に払ってもめくれる（縦のスクロールはそのまま）
    let sx = null;
    let sy = 0;
    pagesBox.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") { sx = e.clientX; sy = e.clientY; } });
    pagesBox.addEventListener("pointerup", function (e) {
      if (sx === null) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) turnTo(pageNow + (dx < 0 ? 1 : -1));
    });
    pagesBox.addEventListener("pointercancel", function () { sx = null; });

    // 香りのページへ移るとき、香りの名前を行き先の名前（product.css の .product-info__series）へつなぐ
    pagesBox.addEventListener("click", function (e) {
      if (!e.target.closest("[data-to-scent]")) return;
      const name = pages[pageNow].querySelector(".ing-page__name");
      if (name) name.style.viewTransitionName = "scent-name";
    });

    paintBook();

    if (hasIO) {
      root.classList.add("is-ready");   // 動きの準備ができたときだけ、文字や写真を沈めておく
      const stepIo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) showChapter(e.target); });
      }, { rootMargin: "-55% 0px -40% 0px" });
      const inIo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); inIo.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -20% 0px" });
      chapters.forEach(function (c) { stepIo.observe(c); inIo.observe(c); });

      // 香りの章が画面にある間だけ、右端のしずくを浮かべる
      const aroma = root.querySelector(".ing-ch--aroma");
      const railIo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { rail.classList.toggle("is-shown", e.isIntersecting); });
      }, { rootMargin: "-20% 0px -20% 0px" });
      railIo.observe(aroma);
      // 本が画面の中ほどにある間は、PC の左の写真の下端を今の香りの色ににじませる。
      // 初めて来たときは、ページの角を持ち上げて「めくれる」ことを伝える
      let hinted = false;
      const bookIo = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) root.dataset.book = ""; else delete root.dataset.book;
          if (e.isIntersecting && !hinted && !still) { hinted = true; pagesBox.classList.add("is-hint"); }
        });
      }, { rootMargin: "-25% 0px -25% 0px" });
      bookIo.observe(pagesBox);
    } else {
      chapters.forEach(function (c) { c.classList.add("is-in"); });
      rail.classList.add("is-shown");
    }
    showChapter(chapters[0]);
  }

  HANAMORI.ingredients = { init: init };
})();
