(function () {
  "use strict";
  var me = document.currentScript;
  var indexUrl = (me && me.dataset.index) || "/index.json";
  var root = document.documentElement;

  // 다크 모드 버튼: 선택은 이 브라우저에만 기억한다(저장이 막혀 있어도 전환은 된다)
  var themeBtn = document.getElementById("theme");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var dark = root.dataset.theme
        ? root.dataset.theme === "dark"
        : window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
      var next = dark ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) { /* 저장 불가: 이번 방문에만 적용 */ }
    });
  }

  // 카드 대표 이미지(주로 외부 주소)를 못 불러오면 사진 영역을 뺀다
  function dropImage(img) {
    var card = img.closest(".card");
    if (card) card.classList.remove("has-img");
    img.remove();
  }
  document.addEventListener("error", function (e) {
    if (e.target && e.target.matches && e.target.matches("img.card-img")) dropImage(e.target);
  }, true);
  Array.prototype.forEach.call(document.querySelectorAll("img.card-img"), function (img) {
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) dropImage(img);
  });

  // 검색
  var input = document.getElementById("q");
  var box = document.getElementById("results");
  if (!input || !box) return;
  var data = null, loading = null;

  function load() {
    if (data) return Promise.resolve(data);
    if (!loading) {
      loading = fetch(indexUrl).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }).then(function (j) { data = j; return j; })
        .catch(function () { loading = null; return null; });
    }
    return loading;
  }

  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function mark(text, q) {
    var i = text.toLowerCase().indexOf(q);
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
  }
  function snippet(s, q) {
    var i = s.toLowerCase().indexOf(q);
    if (i < 0) return s.slice(0, 70);
    var from = Math.max(0, i - 25);
    return (from > 0 ? "…" : "") + s.slice(from, from + 80) + "…";
  }

  function render(q) {
    if (!q) { box.hidden = true; box.innerHTML = ""; return; }
    load().then(function (items) {
      if (input.value.trim().toLowerCase() !== q) return;
      if (!items) {
        box.innerHTML = '<p class="none">검색 목록을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.</p>';
        box.hidden = false;
        return;
      }
      var hits = items.filter(function (p) {
        return (p.t + " " + p.c + " " + p.g.join(" ") + " " + p.s).toLowerCase().indexOf(q) >= 0;
      }).slice(0, 8);
      box.innerHTML = hits.length
        ? hits.map(function (p) {
            return '<a href="' + esc(p.u) + '"><b>' + mark(p.t, q) + "</b><small>" + esc(p.d) + " · " + esc(p.c) + "</small><small>" + mark(snippet(p.s, q), q) + "</small></a>";
          }).join("")
        : '<p class="none">“' + esc(q) + '”에 맞는 글이 없습니다.</p>';
      box.hidden = false;
    });
  }

  var timer;
  input.addEventListener("focus", load, { once: true });
  input.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { render(input.value.trim().toLowerCase()); }, 120);
  });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { input.value = ""; render(""); input.blur(); }
    if (e.key === "Enter") { var first = box.querySelector("a"); if (first) location.href = first.href; }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".search")) box.hidden = true;
  });
  // "/" 키로 검색창으로 이동(다른 입력칸에 쓰는 중이면 무시)
  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault();
    input.focus();
  });
})();

// 사진 모자이크(숏코드 mosaic): 마지막 줄 채우기와 클릭 미리보기.
// 칸은 원본 사진 링크(<a href>)라서 스크립트가 없어도 원본은 열린다.
// 본문의 일반 이미지(![설명](경로))도 같은 미리보기로 크게 본다. 링크로 감싼 이미지는 링크를 그대로 둔다.
(function () {
  "use strict";
  var boxes = document.querySelectorAll(".mosaic");
  var pics = Array.prototype.filter.call(document.querySelectorAll(".prose img"), function (p) {
    return !p.closest("a, .mosaic");
  });
  if (!boxes.length && !pics.length) return;
  pics.forEach(function (p) {
    p.classList.add("zoomable");
    p.tabIndex = 0;
    p.setAttribute("role", "button");
    p.setAttribute("aria-label", (p.alt ? p.alt + " — " : "") + "크게 보기");
  });
  var GAP = 6;

  // 마지막 줄이 비면 그 줄 맨 오른쪽 사진을 넓혀 줄 끝까지 채운다(열 수가 바뀌면 다시 계산).
  // 빈칸 메우기(dense) 배치라 DOM 순서상 마지막 사진이 맨 아래에 있다는 보장이 없어 위치로 찾는다.
  function fillLast(box) {
    var tiles = Array.prototype.slice.call(box.children);
    tiles.forEach(function (t) { t.style.gridColumn = ""; });
    var o = box.getBoundingClientRect();
    // 칸 위치(모자이크 기준). 확대 중인 칸의 transform은 offset 값에 영향을 주지 않는다
    var at = tiles.map(function (t) { return { t: t, x: t.offsetLeft, y: t.offsetTop, r: t.offsetLeft + t.offsetWidth, b: t.offsetTop + t.offsetHeight }; });
    var last = at.reduce(function (a, c) { return c.b > a.b || (c.b === a.b && c.x > a.x) ? c : a; });
    var edge = at.reduce(function (m, c) { return Math.max(m, c.r); }, 0);
    var left = at.reduce(function (m, c) { return Math.min(m, c.x); }, Infinity);
    // 오른쪽 같은 높이에 다른 사진이 있으면(여러 줄짜리 칸 옆) 건드리지 않는다
    var blocked = at.some(function (c) { return c !== last && c.x >= last.r && c.y < last.b && c.b > last.y; });
    if (blocked || last.r >= edge - 1) return;
    var cols = getComputedStyle(box).gridTemplateColumns.split(" ").length;
    var gap = parseFloat(getComputedStyle(box).columnGap) || GAP;
    var colW = (o.width + gap) / cols;
    last.t.style.gridColumn = (Math.round((last.x - left) / colW) + 1) + " / -1";
  }
  var fillObs = window.ResizeObserver && new ResizeObserver(function (es) { es.forEach(function (e) { fillLast(e.target); }); });
  Array.prototype.forEach.call(boxes, function (b) { if (fillObs) fillObs.observe(b); else fillLast(b); });

  // 미리보기 창은 처음 열 때 한 번만 만든다
  var lb, img, cap, count, stage, tiles = [], cur = 0, busy = false, x0 = null, y0 = 0, swiped = false;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="';

  function build() {
    lb = document.createElement("dialog");
    lb.className = "lb";
    lb.setAttribute("aria-label", "사진 미리보기");
    lb.innerHTML = '<div class="lb-in"><div class="lb-bar"><span class="lb-count"></span>' +
      '<button type="button" class="close" aria-label="닫기">' + ICON + 'M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="lb-stage"><img alt="">' +
      '<button type="button" class="prev" aria-label="이전 사진">' + ICON + 'M15 5l-7 7 7 7"/></svg></button>' +
      '<button type="button" class="next" aria-label="다음 사진">' + ICON + 'M9 5l7 7-7 7"/></svg></button></div>' +
      '<p class="lb-cap"></p></div>';
    document.body.appendChild(lb);
    img = lb.querySelector(".lb-stage img");
    cap = lb.querySelector(".lb-cap");
    count = lb.querySelector(".lb-count");
    stage = lb.querySelector(".lb-stage");
    lb.querySelector(".close").addEventListener("click", close);
    lb.querySelector(".prev").addEventListener("click", function () { step(-1); });
    lb.querySelector(".next").addEventListener("click", function () { step(1); });
    lb.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
    // 사진과 버튼 바깥(어두운 부분)을 누르면 닫기
    lb.addEventListener("click", function (e) {
      if (swiped) { swiped = false; return; }
      if (e.target === lb || e.target === stage || e.target.classList.contains("lb-in")) close();
    });
    // 휴대폰: 옆으로 밀어 넘기기
    stage.addEventListener("pointerdown", function (e) { x0 = e.clientX; y0 = e.clientY; swiped = false; });
    stage.addEventListener("pointerup", function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - y0)) { swiped = true; step(dx < 0 ? 1 : -1); }
    });
  }

  // 모자이크 칸(<a>)과 본문 이미지(<img>)를 같은 방식으로 다룬다
  function info(t) {
    if (t.tagName !== "IMG") return { src: t.href, alt: t.querySelector("img").alt, cap: t.dataset.cap || "", meta: t.dataset.meta || "" };
    var src = t.currentSrc || t.src;
    var name = decodeURIComponent(src.split(/[?#]/)[0].split("/").pop() || "");
    return { src: src, alt: t.alt, cap: t.title || t.alt || "", meta: name + (t.naturalWidth ? " · " + t.naturalWidth + "×" + t.naturalHeight : "") };
  }

  function show(i) {
    cur = (i + tiles.length) % tiles.length;
    var t = info(tiles[cur]);
    img.src = t.src;
    img.alt = t.alt;
    cap.textContent = t.cap;
    var sm = document.createElement("small");
    sm.textContent = t.meta;
    cap.appendChild(sm);
    count.textContent = (cur + 1) + " / " + tiles.length;
  }

  function moving() { return !(still && still.matches) && img.animate; }
  // 누른 칸 위치에서 미리보기 위치로(reverse면 반대로) 옮겨 가는 움직임
  function flip(tile, reverse) {
    if (!moving() || !tile) return Promise.resolve();
    var a = tile.getBoundingClientRect(), b = img.getBoundingClientRect();
    if (!b.width) return Promise.resolve();
    var s = Math.max(a.width / b.width, a.height / b.height);
    var x = (b.width - a.width / s) / 2, y = (b.height - a.height / s) / 2;
    var frames = [
      { transform: "translate(" + (a.left + a.width / 2 - b.left - b.width / 2) + "px," + (a.top + a.height / 2 - b.top - b.height / 2) + "px) scale(" + s + ")",
        clipPath: "inset(" + y + "px " + x + "px)", borderRadius: "8px" },
      { transform: "none", clipPath: "inset(0)", borderRadius: "6px" }
    ];
    if (reverse) frames.reverse();
    var ms = reverse ? 240 : 320;
    var an = img.animate(frames, { duration: ms, easing: "cubic-bezier(.2,.7,.2,1)", fill: reverse ? "forwards" : "none" });
    // 백그라운드 탭 등에서 애니메이션이 늦게 끝나도 열고 닫기가 막히지 않게 시간 상한을 둔다
    return Promise.race([an.finished, new Promise(function (ok) { setTimeout(ok, ms + 80); })]);
  }
  function ready() {
    if (img.complete) return Promise.resolve();
    return new Promise(function (ok) { img.onload = img.onerror = ok; });
  }

  function open(tile) {
    if (busy) return;
    if (!lb) build();
    busy = true;
    // 모자이크는 같은 모자이크 안에서, 본문 이미지는 본문 이미지끼리 넘겨 본다
    tiles = tile.tagName === "IMG" ? pics : Array.prototype.slice.call(tile.parentNode.querySelectorAll(".tile"));
    lb.classList.toggle("single", tiles.length < 2);
    show(tiles.indexOf(tile));
    lb.classList.add("fade");
    lb.showModal();
    ready().then(function () { return flip(tile, false); }).then(function () { busy = false; }, function () { busy = false; });
  }
  function close() {
    if (busy || !lb.open) return;
    busy = true;
    var t = tiles[cur], r = t.getBoundingClientRect();
    var visible = r.bottom > 0 && r.top < innerHeight;
    if (visible) lb.classList.remove("fade");
    (visible ? flip(t, true) : Promise.resolve()).catch(function () {}).then(function () {
      lb.close();
      if (img.getAnimations) img.getAnimations().forEach(function (an) { an.cancel(); });
      t.focus({ preventScroll: !visible });
      busy = false;
    });
  }
  function step(d) {
    if (busy || tiles.length < 2) return;
    show(cur + d);
    if (moving()) img.animate([{ opacity: 0, transform: "translateX(" + d * 24 + "px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "ease-out" });
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest(".mosaic .tile, .prose img.zoomable");
    // 새 탭 열기(Ctrl·Cmd·Shift·가운데 클릭)는 그대로 둔다. dialog를 못 쓰는 브라우저도 원본 링크로 연다
    if (!t || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !window.HTMLDialogElement) return;
    e.preventDefault();
    open(t);
  });
  // 본문 이미지는 링크가 아니라서 키보드(Enter·Space)로 여는 길을 따로 둔다
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if ((e.key !== "Enter" && e.key !== " ") || !t.classList || !t.classList.contains("zoomable") || !window.HTMLDialogElement) return;
    e.preventDefault();
    open(t);
  });
})();
