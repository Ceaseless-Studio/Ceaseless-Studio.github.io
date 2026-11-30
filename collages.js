/* Стена коллажей: лайтбокс с полным постером, подписью и стрелками.
   Без библиотек. Постер срывается со стены и летит в лайтбокс (и обратно) -
   полёт собран вручную на клоне картинки, поэтому работает в любом браузере
   и не зависит от системной настройки анимаций, только укорачивается.
   Разметка - collages.html, стили - collages.css. */
(() => {
  "use strict";

  const pieces = Array.from(document.querySelectorAll(".piece-btn"));
  const box = document.getElementById("lightbox");
  if (!pieces.length || !box) return;

  const img = document.getElementById("lb-img");
  const video = document.getElementById("lb-video");
  const backdrop = box.querySelector(".lightbox-backdrop");
  const elNo = document.getElementById("lb-no");
  const elTitle = document.getElementById("lb-title");
  const elNote = document.getElementById("lb-note");
  const elCaption = document.getElementById("lb-caption");
  const closeBtn = box.querySelector(".lightbox-close");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* полёт постера: по умолчанию 600 мс, `?fly=NNN` замедляет для проверки */
  const flyParam = Number((location.search.match(/[?&]fly=(\d+)/) || [])[1]);
  const FLY = Math.min(6000, Math.max(200, flyParam || (reduced ? 300 : 600)));

  /* постеры садятся на стену по очереди: анимацию ведёт Motion, CSS про неё не знает.
     прозрачность намеренно не трогаем - на медленной сети стена успела бы повисеть пустой */
  (() => {
    if (reduced || typeof window.siteMotion !== "function") return;
    const frames = Array.from(document.querySelectorAll(".wall-piece .piece-frame img"));
    const copies = Array.from(document.querySelectorAll(".wall-piece .piece-copy"));
    if (!frames.length) return;

    window
      .siteMotion()
      .then((Motion) => {
        if (!Motion || typeof Motion.animate !== "function") return;
        try {
          Motion.animate(
            frames,
            { y: [16, 0], scale: [0.97, 1] },
            {
              delay: Motion.stagger ? Motion.stagger(0.07, { start: 0.08 }) : 0,
              duration: 0.85,
              easing: [0.22, 0.7, 0.2, 1],
            }
          );
          Motion.animate(
            copies,
            { y: [10, 0] },
            {
              delay: Motion.stagger ? Motion.stagger(0.07, { start: 0.22 }) : 0.2,
              duration: 0.7,
              easing: [0.22, 0.7, 0.2, 1],
            }
          );
        } catch (error) {
          /* без Motion постеры просто стоят на месте */
        }
      })
      .catch(() => {});
  })();
  const pad = (n) => String(n).padStart(2, "0");
  let current = 0;
  let lastFocus = null;
  let backdropFade = null;
  let copyAnim = null;
  const debug = /[?&]debug/.test(location.search);
  const trace = debug ? (window.__lbTrace = []) : null;
  const mark = (name) => {
    if (trace) trace.push(Math.round(performance.now()) + " " + name);
  };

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

  /* полный кадр должен быть готов до полёта, иначе клон полетит пустым.
     Заодно запоминаем его пропорции - по ним считаем, куда он прилетит,
     не дожидаясь, пока браузер разложит картинку в лайтбоксе. */
  function preload(url) {
    return new Promise((resolve) => {
      if (!url) return resolve(null);
      const probe = new Image();
      probe.onload = () => resolve({ w: probe.naturalWidth, h: probe.naturalHeight });
      probe.onerror = () => resolve(null);
      probe.src = url;
    });
  }

  /* куда сядет постер: колонка сцены, ограничение 86vh, по центру */
  function posterBox(stage, nat) {
    const rect = stage.getBoundingClientRect();
    const maxH = window.innerHeight * 0.86;
    const ratio = nat && nat.w > 0 && nat.h > 0 ? nat.w / nat.h : 4 / 5;
    let w = rect.width;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    return { w: Math.round(w), h: Math.round(h) };
  }

  function onScreen(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
  }

  function fadeBackdrop(to) {
    if (!backdrop) return;
    if (backdropFade) backdropFade.cancel();
    backdropFade = backdrop.animate([{ opacity: to }, { opacity: 1 - to }], {
      duration: FLY,
      easing: "cubic-bezier(.65, 0, .35, 1)",
      fill: "both",
    });
  }

  /* клон встаёт на место назначения, а стартует с места картинки:
     так кадр «летит» из стены в лайтбокс и обратно одним и тем же кодом */
  function fly(from, to, src, onDone) {
    if (!src || to.width < 8 || to.height < 8) {
      mark("skip flight " + Math.round(to.width) + "x" + Math.round(to.height));
      onDone();
      return;
    }
    mark("fly " + Math.round(from.width) + "x" + Math.round(from.height) + " -> " + Math.round(to.width) + "x" + Math.round(to.height));
    const ghost = document.createElement("img");
    ghost.src = src;
    ghost.alt = "";
    ghost.setAttribute("aria-hidden", "true");
    ghost.style.cssText =
      "position:fixed;pointer-events:none;z-index:80;object-fit:contain;" +
      "border-radius:10px;box-shadow:0 26px 70px rgba(0,0,0,.7);" +
      "left:" + to.left + "px;top:" + to.top + "px;" +
      "width:" + to.width + "px;height:" + to.height + "px;";
    document.body.append(ghost);

    const sx = from.width / to.width;
    const sy = from.height / to.height;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);

    let settled = false;
    let unhook = () => {};
    const done = () => {
      if (settled) return;
      settled = true;
      unhook();
      ghost.remove();
      onDone();
    };

    const anim = ghost.animate(
      [
        { transform: "translate(" + dx + "px," + dy + "px) scale(" + sx + "," + sy + ")" },
        { transform: "translate(0px,0px) scale(1,1)" },
      ],
      { duration: FLY, easing: "cubic-bezier(.65, 0, .35, 1)", fill: "both" }
    );
    anim.onfinish = () => { mark("fly-finish"); done(); };
    anim.oncancel = done;
    /* если вкладку свернули и кадры не рисуются, клон не должен остаться */
    const onHide = () => {
      if (document.hidden) done();
    };
    document.addEventListener("visibilitychange", onHide);
    unhook = () => document.removeEventListener("visibilitychange", onHide);
    // страховка: если кадры не рисуются, клон не должен остаться на экране
    setTimeout(done, FLY + 260);
  }

  function focusables() {
    return Array.from(box.querySelectorAll("button, [href], video[controls]")).filter(
      (el) => !el.hidden && el.offsetParent !== null
    );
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

  /* осевшие анимации панели и фона: иначе кадр летит в ещё не доехавшую рамку */
  function settleChrome() {
    box.querySelectorAll(".lightbox-panel, .lightbox-backdrop").forEach((el) => {
      if (typeof el.getAnimations !== "function") return;
      el.getAnimations().forEach((anim) => {
        try {
          anim.finish();
        } catch (err) {
          /* анимации без конца просто пропускаем */
        }
      });
    });
  }

  function open(index, trigger) {
    lastFocus = trigger || null;
    const target = pieces[(index + pieces.length) % pieces.length];
    const source = trigger ? trigger.querySelector("img") : null;
    const from = source ? source.getBoundingClientRect() : null;
    const src = target.dataset.full || (source && source.currentSrc) || "";

    if (!from || target.dataset.video || !onScreen(source)) {
      mark("instant: video or offscreen");
      show(index);
      return;
    }
    mark("open " + index);

    try {
      /* летит тот кадр, что уже висит на стене: он загружен, поэтому полёт
         начинается в тот же кадр; полноразмерный постер догружается под ним */
      const nat = { w: source.naturalWidth, h: source.naturalHeight };
      const ghostSrc = source.currentSrc || source.src;
      const stage = box.querySelector(".lightbox-stage");

      show(index);
      settleChrome();
      const size = posterBox(stage, nat);
      /* размер задаём руками, поэтому место назначения известно сразу:
         ждать кадр не нужно, полёт стартует в момент клика */
      img.style.width = size.w + "px";
      img.style.height = size.h + "px";
      const to = img.getBoundingClientRect();
      img.style.visibility = "hidden";
      fadeCopy(0, FLY);

      fly(from, to, ghostSrc, () => {
        /* подпись возвращаем к обычному состоянию: если анимация не доиграла
           (вкладка была свёрнута), она не должна оставить её прозрачной */
        if (copyAnim) {
          copyAnim.cancel();
          copyAnim = null;
        }
        img.style.visibility = "";
        img.style.width = "";
        img.style.height = "";
      });
    } catch (error) {
      /* что-то пошло не так в полёте: кадр всё равно должен быть виден */
      if (copyAnim) {
        copyAnim.cancel();
        copyAnim = null;
      }
      img.style.visibility = "";
      img.style.width = "";
      img.style.height = "";
    }
  }

  /* подпись справа догоняет постер: держится скрытой и проявляется к посадке */
  function fadeCopy(from, duration) {
    const copy = box.querySelector(".lightbox-copy");
    if (!copy) return;
    if (copyAnim) copyAnim.cancel();
    if (from === 1) {
      copyAnim = copy.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: Math.min(220, duration),
        easing: "ease-out",
        fill: "both",
      });
      return;
    }
    copyAnim = copy.animate(
      [
        { opacity: 0, transform: "translateY(10px)", offset: 0 },
        { opacity: 0, transform: "translateY(10px)", offset: .62 },
        { opacity: 1, transform: "none", offset: 1 },
      ],
      { duration, easing: "ease-out", fill: "both" }
    );
  }

  function close() {
    const back = lastFocus ? lastFocus.querySelector("img") : null;
    const src = img.getAttribute("src");

    const finish = () => {
      if (copyAnim) {
        copyAnim.cancel();
        copyAnim = null;
      }
      if (backdropFade) {
        backdropFade.cancel();
        backdropFade = null;
      }
      img.style.visibility = "";
      box.hidden = true;
      document.documentElement.classList.remove("lightbox-open");
      document.removeEventListener("keydown", onKey);
      video.pause();
      img.removeAttribute("src");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    };

    if (!back || img.hidden || !src || !onScreen(back)) {
      finish();
      return;
    }

    const from = img.getBoundingClientRect();
    const to = back.getBoundingClientRect();
    img.style.visibility = "hidden";
    fadeCopy(1, FLY);
    fadeBackdrop(0);
    try {
      fly(from, to, src, finish);
    } catch (error) {
      finish();
    }
  }

  /* листаем внутри лайтбокса: кадр сменяется мягко, без перелёта */
  function step(index) {
    const target = pieces[(index + pieces.length) % pieces.length];
    if (target.dataset.video) {
      render(index);
      return;
    }
    preload(target.dataset.full).then(() => {
      render(index);
      img.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: reduced ? 120 : 240,
        easing: "ease-out",
      });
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
