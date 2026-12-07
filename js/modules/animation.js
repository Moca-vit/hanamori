/* ==========================================================
   演出まわり
   - ファーストビュー：コピーを1文字ずつ分割し、読み込み完了で順に表示
   - スクロールで要素がふわっと現れる（.reveal）
   - 画像の奥行き（.parallax-img）
   - 湯気が晴れる欄（トップの .steam）
   - ファーストビューの商品の奥行き（マウス／スクロールに合わせて揺れる）
   - 漂う光の粒（[data-particles]）
   - 20分のバスタイムの線がスクロールで満ちる（[data-night-line]）
   動きはすべて「視差効果を減らす」設定のときは止める
   ========================================================== */
(function () {
  const u = HANAMORI.utils;

  function splitChars() {
    document.querySelectorAll("[data-split]").forEach(function (el) {
      const text = el.textContent;
      el.setAttribute("aria-label", text.replace(/\s+/g, ""));
      el.innerHTML = Array.from(text).map(function (ch, i) {
        if (ch === "\n") return "<br>";
        return '<span class="char" aria-hidden="true" style="--i:' + i + '">' + (ch === " " ? "&nbsp;" : ch) + "</span>";
      }).join("");
      el.classList.add("is-split");   // top.css：分け終わるまで隠していたコピーを出す
    });
  }

  // 画像を読み終えてから演出を始める。読み込みが遅くても 2.5 秒で開始する
  function startWhenReady() {
    const hero = document.querySelector(".hero");
    if (!hero) { document.body.classList.add("is-loaded"); return; }
    const imgs = Array.from(hero.querySelectorAll("img"));
    let done = false;
    const start = function () {
      if (done) return;
      done = true;
      requestAnimationFrame(function () { document.body.classList.add("is-loaded"); });
    };
    Promise.all(imgs.map(function (img) {
      return img.complete ? Promise.resolve() : new Promise(function (r) { img.addEventListener("load", r); img.addEventListener("error", r); });
    })).then(start);
    setTimeout(start, 2500);
  }

  function reveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || u.reducedMotion()) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px 15% 0px" });   // 画面の下端より少し手前で始め、スクロールに遅れないようにする
    items.forEach(function (el) { io.observe(el); });
  }

  function parallax() {
    const imgs = document.querySelectorAll("[data-parallax]");
    if (!imgs.length || u.reducedMotion()) return;
    let ticking = false;
    const update = function () {
      const vh = window.innerHeight;
      imgs.forEach(function (img) {
        const rect = img.parentElement.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        // 画像は枠より 15% 高い（top.css の .parallax-img img）。動かせるのはこの余り（spare）の中だけ。
        // 以前は「画面中央からの距離 × 速さ」をそのまま動かしていたため、枠が画面の下半分にあるとき
        // 余りより大きく上へずれて、枠の下に白い隙間が出ていた。進み具合を -1〜1 に収めて、はみ出さないようにする
        const speed = parseFloat(img.dataset.parallax) || 0.15;
        const spare = img.offsetHeight - rect.height;
        const progress = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2)));
        const amount = Math.min(1, speed / 0.22);   // 速さの値が大きいほど大きく動かす（0.22 で余りを使い切る）
        const shift = -spare / 2 - progress * (spare / 2) * amount;   // 0（画像の上端が枠の上端）〜 -spare（下端が枠の下端）
        img.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0)";
      });
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  // 音のない短い動画（data-autoplay-video）は、画面に入ったら再生し、外れたら止める。
  // 動きを減らす設定の人には再生せず、poster の1枚だけを見せる
  function autoplayVideos() {
    const videos = document.querySelectorAll("video[data-autoplay-video]");
    if (!videos.length || u.reducedMotion() || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        const v = e.target;
        if (e.isIntersecting) {
          v.preload = "auto";
          const p = v.play();
          if (p && p.catch) p.catch(function () {});   // 省電力モードなどで自動再生できないときは poster のまま
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.25 });
    videos.forEach(function (v) { io.observe(v); });
  }

  // ファーストビューの奥行き：手前の商品ほど大きく動かし、背景の森はわずかに反対へ。
  // PC はマウス、スマホはスクロールに合わせる。目標へ毎フレーム少しずつ近づけて、やわらかく追いかけさせる
  function heroDepth() {
    const hero = document.querySelector(".hero");
    if (!hero || u.reducedMotion()) return;
    const bgs = document.querySelectorAll(".hero__bg");   // 森はこの下の欄（.steam__forest）にもある
    const items = [
      { el: hero.querySelector(".hero__product--1"), depth: 1.0 },  // トリートメント（手前）
      { el: hero.querySelector(".hero__product--2"), depth: 0.6 },  // シャンプー
      { el: hero.querySelector(".hero__product--3"), depth: 0.35 }  // 入浴剤（奥）
    ].filter(function (it) { return it.el; });
    if (!items.length) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    function frame() {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      items.forEach(function (it) {
        it.el.style.setProperty("--dx", (cx * 26 * it.depth).toFixed(2) + "px");
        it.el.style.setProperty("--dy", (cy * 16 * it.depth).toFixed(2) + "px");
      });
      bgs.forEach(function (bg) {
        bg.style.setProperty("--bgx", (cx * -10).toFixed(2) + "px");
        bg.style.setProperty("--bgy", (cy * -6).toFixed(2) + "px");
      });
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) requestAnimationFrame(frame);
      else running = false;
    }
    function kick() {
      if (!running) { running = true; requestAnimationFrame(frame); }
    }

    if (window.matchMedia("(hover: hover)").matches) {
      hero.addEventListener("pointermove", function (e) {
        const r = hero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        kick();
      });
      hero.addEventListener("pointerleave", function () { tx = 0; ty = 0; kick(); });
    } else {
      window.addEventListener("scroll", function () {
        tx = 0;
        ty = -Math.min(1, window.scrollY / window.innerHeight) * 5;
        kick();
      }, { passive: true });
    }
  }

  // 20分のバスタイム：読んでいる手順に合わせて写真を切り替え、時間の流れの線を読み進めた分だけ満たす（top.css の .night-line に --progress を 0〜1 で渡す）
  // 線の上端が画面の6割の高さに来たら0、下端が来たら1
  function nightLine() {
    const line = document.querySelector("[data-night-line]");
    if (!line) return;
    // PC：画面の真ん中に来た手順の写真に切り替える（top.css の .night__frame[data-active]）
    const frame = document.querySelector("[data-night-frame]");
    const steps = Array.prototype.slice.call(line.querySelectorAll(".night-step"));
    if (frame && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) frame.dataset.active = String(steps.indexOf(e.target));
        });
      }, { rootMargin: "-45% 0px -45% 0px" });
      steps.forEach(function (st) { io.observe(st); });
    }
    if (u.reducedMotion()) { line.style.setProperty("--progress", "1"); return; }
    let ticking = false;
    const update = function () {
      const r = line.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (window.innerHeight * 0.6 - r.top) / r.height));
      line.style.setProperty("--progress", p.toFixed(3));
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function particles() {
    if (u.reducedMotion()) return;
    document.querySelectorAll("[data-particles]").forEach(function (box) {
      const count = parseInt(box.dataset.particles, 10) || 14;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const s = document.createElement("span");
        const size = 4 + Math.random() * 10;
        s.style.width = s.style.height = size + "px";
        s.style.left = Math.random() * 100 + "%";
        s.style.animationDuration = 14 + Math.random() * 16 + "s";
        s.style.animationDelay = -Math.random() * 20 + "s";
        s.style.setProperty("--drift", (Math.random() * 80 - 40).toFixed(0) + "px");
        frag.appendChild(s);
      }
      box.appendChild(frag);
    });
  }

  // 「今夜はどんな気分？」のスマホ：カードが画面の下4分の1より上に入ったら .is-awake を付け、
  // 波紋と、水面から浮かぶ文字を1回再生する（top.css のスマホ用 .mood-card）。PC はカーソルを乗せたときに動くので何もしない
  function moodWake() {
    if (window.matchMedia("(min-width: 960px) and (hover: hover)").matches) return;
    if (u.reducedMotion() || !("IntersectionObserver" in window)) return;   // このときは文字を最初から見せる
    document.querySelectorAll(".mood-list").forEach(function (list) {
      list.classList.add("is-wake-ready");
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("is-awake"); io.unobserve(e.target); }
        });
      }, { rootMargin: "0px 0px -25% 0px", threshold: 0.6 });
      list.querySelectorAll(".mood-card").forEach(function (card) { io.observe(card); });
      // 奥のぼかした写真の揺れは、カードが画面の近くにある間だけ動かす（離れたら止めて、スマホを軽くする）
      const near = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { e.target.classList.toggle("is-near", e.isIntersecting); });
      }, { rootMargin: "100px 0px 100px 0px" });
      list.querySelectorAll(".mood-card").forEach(function (card) { near.observe(card); });
    });
  }

  // 画像は、その場所に着く少し前（画面の下 300px 手前）に来たものから順に読み込む。
  // 最初の画面の画像以外は、HTML・JS で src の代わりに data-src を書いておく（読み込んだら .is-ready でふわっと出す）。
  // data-bg：背景に使う写真（気分カードの奥に透かす写真）。近づいたら --mood-img に入れる
  function lazyMedia() {
    // 湯気の欄（トップ）の写真は、ファーストビューと重なっていて最初から画面に入ってしまうため、ここでは読み込まない。
    // steam() が、スクロールが始まってから（または読み込み完了の少しあと）読み込む。動きを控える設定のときだけ、ここで普通に読み込む
    const steamOwns = !u.reducedMotion() && "IntersectionObserver" in window;
    const items = Array.prototype.slice.call(document.querySelectorAll("img[data-src], [data-bg]")).filter(function (el) {
      return !(steamOwns && el.closest("[data-steam]"));
    });
    const load = function (el) {
      if (el.dataset.src) {
        el.addEventListener("load", function () { el.classList.add("is-ready"); }, { once: true });
        el.addEventListener("error", function () { el.classList.add("is-ready"); }, { once: true });
        el.src = el.dataset.src;
        el.removeAttribute("data-src");
        if (el.complete) el.classList.add("is-ready");
      }
      if (el.dataset.bg) {
        el.style.setProperty("--mood-img", "url('" + el.dataset.bg + "')");
        el.removeAttribute("data-bg");
      }
    };
    if (!("IntersectionObserver" in window)) { items.forEach(load); return; }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { load(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: "300px 0px 300px 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  // 今日の疲れは今日のうちにそっと。（index.html の [data-steam]・top.css の .steam）
  // この欄をファーストビューの後ろに重ね（main に .is-steam）、森をその場に残したまま、次の順に進める：
  //   ファーストビューが流れ去る（--h 0→1）：湯気が立ちこめ、葉先にしずくがふくらむ
  //   欄を1.35画面分だけ留める（--p 0→1）：森が湯船に変わり、しずくが落ちて輪が広がり、湯気が晴れる。言葉としずくが現れる
  // 動きを控える設定のときは何もしない（CSS が、ファーストビューは今までどおり、この欄は晴れた写真と言葉を最初から見せる）
  function steam() {
    const pin = document.querySelector("[data-steam]");
    const hero = document.querySelector(".hero");
    if (!pin || !hero || u.reducedMotion()) return;
    const main = pin.parentElement;
    const stage = pin.querySelector(".steam__stage");
    const copy = pin.querySelector("[data-steam-copy]");
    const steps = pin.querySelectorAll("[data-at]");
    const drops = pin.querySelectorAll("[data-drop]");
    const fall = pin.querySelector(".steam__fall");
    const splash = pin.querySelector(".steam__splash");
    const narrow = window.matchMedia("(max-width: 959px)");
    // しずくが湯船に着く --p。PC は湯気が晴れ始める 0.4 の少し前。
    // スマホは画面の真ん中に落ちるので、言葉より先に着かせ、言葉は輪の中から浮かぶ（data-at-sp：スマホで言葉が出る --p）
    const land = function () { return narrow.matches ? 0.18 : 0.36; };
    let heroH = 0;
    // 写真は、ファーストビューの読み込みを邪魔しないよう、スクロールが始まってから（または読み込み完了の 1.5 秒後に）読み込む
    let loaded = false;
    function loadImages() {
      if (loaded) return;
      loaded = true;
      pin.querySelectorAll("img[data-src]").forEach(function (el) {
        el.addEventListener("load", function () { el.classList.add("is-ready"); }, { once: true });
        el.addEventListener("error", function () { el.classList.add("is-ready"); }, { once: true });
        el.src = el.dataset.src;
        el.removeAttribute("data-src");
      });
    }
    window.addEventListener("load", function () { setTimeout(loadImages, 1500); }, { once: true });
    pin.classList.add("is-ready");
    main.classList.add("is-steam");
    function measure() {
      heroH = hero.offsetHeight;
      main.style.setProperty("--hero-h", heroH + "px");
      // スマホ：言葉を「画面の真ん中（ヘッダーの半分だけ下）」から「画面の下」へ沈める距離
      copy.style.setProperty("--lift", "0px");
      if (!narrow.matches) return;
      const s = stage.getBoundingClientRect();
      const c = copy.getBoundingClientRect();
      const centerTop = (s.height - c.height) / 2 + 36;
      copy.style.setProperty("--lift", Math.max(0, c.top - s.top - centerTop) + "px");
    }
    const clamp = function (v) { return Math.min(1, Math.max(0, v)); };
    let ticking = false;
    function frame() {
      ticking = false;
      const vh = window.innerHeight;
      const r = pin.getBoundingClientRect();
      // 欄を通り過ぎたら、揺れの動きを止めて計算もしない
      const off = r.bottom < -vh * 0.2;
      pin.classList.toggle("is-off", off);
      if (off) return;
      const y = -r.top;
      if (y > 0) loadImages();                          // この欄（＝ファーストビューの上端）からのスクロール量
      const pinLen = r.height - heroH - vh;      // 留めている長さ
      const h = clamp(y / heroH);
      const p = clamp((y - heroH) / pinLen);
      // しずく：ファーストビューが 3〜6 割流れた間にふくらみ、6 割から LAND まで落ちる
      const g = clamp((h - 0.3) / 0.3);
      const fStart = heroH * 0.6;
      const fEnd = heroH + pinLen * land();
      const f = clamp((y - fStart) / (fEnd - fStart));
      stage.style.setProperty("--h", h.toFixed(3));
      stage.style.setProperty("--p", p.toFixed(3));
      stage.style.setProperty("--g", g.toFixed(3));
      stage.style.setProperty("--f", (f * f).toFixed(3));
      fall.classList.toggle("is-landed", f >= 1);
      splash.classList.toggle("is-on", f >= 1);
      const sp = narrow.matches;
      steps.forEach(function (el) { el.classList.toggle("is-on", p >= +((sp && el.dataset.atSp) || el.dataset.at)); });
      drops.forEach(function (el) { el.classList.toggle("is-on", p >= +el.dataset.drop); });
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(frame); }
    }, { passive: true });
    window.addEventListener("resize", function () { measure(); frame(); });
    window.addEventListener("load", function () { measure(); frame(); });
    measure();
    frame();
  }

  // 選んだ理由（index.html の .reasons）：スマホ・タブレットで番号をタップすると、きらきらした光が丸く1周する。
  // 写真の点と、同じ番号の丸い拡大写真（.reasons__lens）が一緒に光る。飾りなので、押せる部品（button）にはしない
  function reasonsSparkle() {
    const box = document.querySelector(".reasons");
    if (!box) return;
    const narrow = window.matchMedia("(max-width: 1079px)");
    const still = u.reducedMotion();
    const dots = box.querySelectorAll(".reasons__dot");
    const lenses = box.querySelectorAll(".reasons__lens");
    function orbit(el) {
      if (!el) return;
      const old = el.querySelector(".reasons__orbit");
      if (old) old.remove();
      const pad = el.classList.contains("reasons__dot") ? 9 : 7;
      const r = el.offsetWidth / 2 + pad;
      const o = document.createElement("span");
      o.className = "reasons__orbit";
      o.setAttribute("aria-hidden", "true");
      o.style.setProperty("--pad", pad + "px");
      // 星は光の尾が通るのに合わせて、上から時計回りに順にまたたく
      if (!still) {
        for (let i = 0; i < 6; i++) {
          const a = i * 60 + 25 + Math.random() * 20;
          const s = document.createElement("i");
          s.className = "reasons__spark";
          s.style.cssText = "--a:" + a.toFixed(0) + "deg;--r:" + r + "px;--d:" + (a / 360 * 0.8).toFixed(2) + "s;--s:" + (0.6 + Math.random() * 0.6).toFixed(2);
          o.appendChild(s);
        }
      }
      el.appendChild(o);
      setTimeout(function () { o.remove(); }, 1800);
    }
    function fire(i) {
      if (!narrow.matches) return;
      orbit(dots[i]);
      orbit(lenses[i]);
    }
    dots.forEach(function (d, i) { d.addEventListener("click", function () { fire(i); }); });
    lenses.forEach(function (l, i) { l.addEventListener("click", function () { fire(i); }); });
  }

  HANAMORI.animation = {
    init: function () {
      lazyMedia();
      moodWake();
      splitChars();
      startWhenReady();
      reveal();
      parallax();
      steam();
      reasonsSparkle();
      autoplayVideos();
      heroDepth();
      nightLine();
      particles();
    }
  };
})();
