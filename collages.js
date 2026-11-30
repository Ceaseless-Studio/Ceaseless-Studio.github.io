/* Стена коллажей: лайтбокс с полным постером, подписью и стрелками.
   Без библиотек. Постер перелетает из стены в лайтбокс через View Transitions,
   где их нет - открывается как раньше. Перелёт постера работает и при выключенных эффектах анимации, но короче; прочие анимации уважают prefers-reduced-motion.
   Разметка - collages.html, стили - collages.css. */
(() => {
  "use strict";

  const pieces = Array.from(document.querySelectorAll(".piece-btn"));
  const box = document.getElementById("lightbox");
  if (!pieces.length || !box) return;

  const img = document.getElementById("lb-img");
  const video = document.getElementById("lb-video");
  const elNo = document.getElementById("lb-no");
  const elTitle = document.getElementById("lb-title");
  const elNote = document.getElementById("lb-note");
  const elCaption = document.getElementById("lb-caption");
  const closeBtn = box.querySelector(".lightbox-close");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canMorph = typeof document.startViewTransition === "function";
  const MORPH = "lb-poster";

  /* диагностика: /collages.html?debug показывает, какой путь сработал */
  if (/[?&]debug/.test(location.search)) {
    const chip = document.createElement("p");
    chip.style.cssText =
      "position:fixed;left:12px;bottom:12px;z-index:99;margin:0;padding:6px 10px;" +
      "font:12px/1.4 ui-monospace,monospace;color:#ffd9d2;background:rgba(10,8,8,.92);" +
      "border:1px solid rgba(255,120,96,.45);border-radius:6px;pointer-events:none";
    chip.textContent =
      "morph: " + (canMorph ? "view transitions" : "нет API") +
      " · reduce: " + (reduced ? "да" : "нет");
    document.body.append(chip);
  }

  const pad = (n) => String(n).padStart(2, "0");
  let current = 0;
  let lastFocus = null;

  function render(index) {
    current = (index + pieces.length) % pieces.length;
    const btn = pieces[current];
    const data = btn.dataset;
    const source = btn.querySelector("img");

    elNo.textContent = pad(current + 1) + " / " + pad(pieces.length);
    elTitle.textContent = data.title || "";
    elNote.textContent = data.note || "";
    elCaption.textContent = data.caption || "";

    if (data.video) {
      img.hidden = true;
      img.removeAttribute("src");
      video.hidden = false;
      if (!video.getAttribute("src")) {
        video.src = data.video;
        video.poster = data.full || "";
      }
      // ролик грузится лениво: как только хватит данных, запускаем сами
      video.onloadeddata = () => {
        if (video.hidden || reduced) return;
        const played = video.play();
        if (played && typeof played.catch === "function") played.catch(() => {});
      };
      if (!reduced) {
        const played = video.play();
        if (played && typeof played.catch === "function") played.catch(() => {});
      }
    } else {
      video.pause();
      video.hidden = true;
      img.hidden = false;
      img.src = data.full;
      img.alt = source ? source.alt : "";
    }
  }

  /* полный кадр должен быть готов до полёта, иначе морфинг поймает пустоту */
  function preload(url) {
    return new Promise((resolve) => {
      if (!url) return resolve();
      const probe = new Image();
      probe.onload = probe.onerror = () => resolve();
      probe.src = url;
    });
  }

  function onScreen(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
  }

  /* один и тот же view-transition-name не может быть у двух элементов сразу:
     старый кадр получает имя до снимка, новый - внутри обновления, после - снимаем оба */
  function withMorph(before, after, change) {
    if (!canMorph) {
      change();
      return;
    }
    if (before) before.style.viewTransitionName = MORPH;
    const vt = document.startViewTransition(() => {
      change();
      if (after) after.style.viewTransitionName = MORPH;
      if (before) before.style.viewTransitionName = "";
    });
    const done = () => {
      if (after) after.style.viewTransitionName = "";
      if (before) before.style.viewTransitionName = "";
    };
    vt.finished.then(done, done);
  }

  function focusables() {
    return Array.from(
      box.querySelectorAll("button, [href], video[controls]")
    ).filter((el) => !el.hidden && el.offsetParent !== null);
  }

  function onKey(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(current - 1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(current + 1);
      return;
    }
    if (event.key !== "Tab") return;
    const items = focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function show(index) {
    render(index);
    box.hidden = false;
    document.documentElement.classList.add("lightbox-open");
    document.addEventListener("keydown", onKey);
    if (closeBtn) closeBtn.focus();
  }

  function open(index, trigger) {
    lastFocus = trigger || null;
    const target = pieces[(index + pieces.length) % pieces.length];
    const source = trigger ? trigger.querySelector("img") : null;

    if (!canMorph || !source || target.dataset.video || !onScreen(source)) {
      show(index);
      return;
    }
    preload(target.dataset.full).then(() => withMorph(source, img, () => show(index)));
  }

  function close() {
    const back = lastFocus ? lastFocus.querySelector("img") : null;

    const hide = () => {
      box.hidden = true;
      document.documentElement.classList.remove("lightbox-open");
      document.removeEventListener("keydown", onKey);
      video.pause();
      img.removeAttribute("src");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    };

    if (!canMorph || !back || img.hidden || !img.getAttribute("src") || !onScreen(back)) {
      hide();
      return;
    }
    withMorph(img, back, hide);
  }

  /* листаем внутри лайтбокса: постер перетекает в следующего, а не прыгает */
  function step(index) {
    const target = pieces[(index + pieces.length) % pieces.length];
    if (!canMorph || target.dataset.video) {
      render(index);
      return;
    }
    preload(target.dataset.full).then(() => {
      img.style.viewTransitionName = MORPH;
      const vt = document.startViewTransition(() => render(index));
      const done = () => {
        img.style.viewTransitionName = "";
      };
      vt.finished.then(done, done);
    });
  }

  pieces.forEach((btn, index) => {
    btn.addEventListener("click", () => open(index, btn));
  });

  box.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", close);
  });

  const prev = box.querySelector("[data-prev]");
  const next = box.querySelector("[data-next]");
  if (prev) prev.addEventListener("click", () => step(current - 1));
  if (next) next.addEventListener("click", () => step(current + 1));
})();
