/* нить актов: на главной акты размечены руками, на остальных страницах
   она собирается сама из секций, у которых есть заголовок */
(() => {
  const ROMAN = ["I", "II", "III", "IV"];

  /* разложить выбранные секции по высоте страницы и не дать точкам слипнуться */
  function placeMarks(marks, limit, viewH, gap) {
    const raw = marks.map(({ el }) => {
      const top = el.getBoundingClientRect().top + window.scrollY - viewH * 0.34;
      return Math.min(100, Math.max(2, (top / limit) * 100));
    });

    const sorted = raw.slice().sort((a, b) => a - b);
    let last = -Infinity;
    const pushed = sorted.map((value) => {
      last = Math.max(value, last + gap);
      return last;
    });

    /* если точки вылезли за низ, сжимаем всю шкалу, сохраняя порядок */
    const scale = pushed[pushed.length - 1] > 96 ? 96 / pushed[pushed.length - 1] : 1;

    /* возвращаем значения в исходном порядке актов */
    const order = raw
      .map((value, index) => ({ value, index }))
      .sort((a, b) => a.value - b.value);
    const result = new Array(raw.length);
    order.forEach((entry, i) => {
      result[entry.index] = pushed[i] * scale;
    });
    return result;
  }

  function buildRail() {
    if (document.querySelector(".act-rail")) return;

    const sections = Array.from(document.querySelectorAll("main section"))
      .filter((el) => el.querySelector("h2"))
      .map((el) => ({
        el,
        top: el.getBoundingClientRect().top + window.scrollY,
      }))
      .sort((a, b) => a.top - b.top);

    if (sections.length < 3) return;

    /* четыре акта: начало, две трети и финал страницы, каждый - ближайшая секция */
    const span = sections[sections.length - 1].top - sections[0].top;
    const targets = sections.length >= 4
      ? [0, 1 / 3, 2 / 3, 1].map((part) => sections[0].top + span * part)
      : sections.map((entry) => entry.top);

    const used = new Set();
    const picks = [];
    targets.forEach((target) => {
      let best = -1;
      let bestGap = Infinity;
      sections.forEach((entry, index) => {
        if (used.has(index)) return;
        const distance = Math.abs(entry.top - target);
        if (distance < bestGap) {
          bestGap = distance;
          best = index;
        }
      });
      if (best >= 0) {
        used.add(best);
        picks.push(sections[best]);
      }
    });

    if (picks.length < 3) return;
    picks.sort((a, b) => a.top - b.top);

    const rail = document.createElement("aside");
    rail.className = "act-rail";
    rail.setAttribute("aria-hidden", "true");

    const track = document.createElement("span");
    track.className = "act-rail-track";
    const fill = document.createElement("span");
    fill.className = "act-rail-fill";
    track.append(fill);

    const list = document.createElement("ol");
    list.className = "act-rail-list";

    picks.forEach((entry, index) => {
      if (!entry.el.id) entry.el.id = "act-" + (index + 1);

      const item = document.createElement("li");
      item.className = "act-rail-item" + (index === 0 ? " is-active" : "");
      item.dataset.act = entry.el.id;

      const number = document.createElement("b");
      number.textContent = ROMAN[index] || String(index + 1);
      const label = document.createElement("span");
      /* на страницах ботов заголовки двуязычные: берём английскую половину */
      label.textContent = entry.el
        .querySelector("h2")
        .textContent.split("/")[0]
        .replace(/\s+/g, " ")
        .trim()
        .replace(/[.,:;!?]+$/, "")
        .toLowerCase();

      item.append(number, label);
      list.append(item);
    });

    rail.append(track, list);
    document.body.append(rail);
  }

  buildRail();

  const rail = document.querySelector(".act-rail");
  if (!rail) return;

  const items = Array.from(rail.querySelectorAll(".act-rail-item"));
  const fill = rail.querySelector(".act-rail-fill");

  /* каждый акт становится кнопкой: клик уводит к секции, работает и с клавиатуры */
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  rail.removeAttribute("aria-hidden");
  rail.setAttribute("role", "navigation");
  rail.setAttribute("aria-label", "Acts on this page");

  items.forEach((item) => {
    if (item.querySelector(".act-rail-jump")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "act-rail-jump";

    const dot = document.createElement("i");
    dot.className = "act-rail-dot";
    dot.setAttribute("aria-hidden", "true");
    button.append(dot);

    while (item.firstChild) button.append(item.firstChild);
    item.append(button);

    const target = document.getElementById(item.dataset.act);
    if (!target) return;
    button.addEventListener("click", () => {
      const top = target.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.22;
      /* подсветку ставим сразу: плавный скролл может занять секунду */
      items.forEach((other) => other.classList.toggle("is-active", other === item));
      button.setAttribute("aria-current", "true");
      snap(item);
      lastActive = item;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: reduced ? "auto" : "smooth",
      });
    });
  });

  const marks = items
    .map((item) => ({ item, el: document.getElementById(item.dataset.act) }))
    .filter((entry) => entry.el);

  if (!fill || marks.length < 2) return;

  const limit = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  let stops = [];

  /* точка акта стоит там, где секция подходит к верхней трети экрана */
  function layout() {
    const at = placeMarks(marks, limit(), window.innerHeight, 9);
    const bottom = limit();
    stops = marks.map(({ item, el }, index) => ({
      item,
      el,
      at: at[index],
      /* последний акт может не дотянуться до верхней трети: тогда он ждёт низа */
      start: Math.min(bottom, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.34),
    }));
    stops.forEach(({ item, at: position }) => {
      item.style.setProperty("--at", position.toFixed(2) + "%");
    });
  }

  /* нить идёт по тем же точкам, поэтому всегда доходит до зажжённого акта */
  function fillHeight(y) {
    const first = stops[0];
    if (y <= first.start) {
      return first.start > 0 ? (first.at * y) / first.start : 0;
    }
    for (let i = stops.length - 1; i >= 0; i -= 1) {
      if (y >= stops[i].start) {
        const from = stops[i];
        const to = stops[i + 1];
        if (!to) {
          const tail = Math.max(1, limit() - from.start);
          const frac = Math.min(1, (y - from.start) / tail);
          return from.at + (100 - from.at) * frac;
        }
        const span = Math.max(1, to.start - from.start);
        const frac = Math.min(1, Math.max(0, (y - from.start) / span));
        return from.at + (to.at - from.at) * frac;
      }
    }
    return 0;
  }

  let queued = false;
  let lastActive = null;

  /* точка акта щёлкает пружиной, когда акт меняется: Motion приходит по требованию */
  function snap(item) {
    if (reduced) return;
    const dot = item.querySelector(".act-rail-dot");
    if (!dot || typeof window.siteMotion !== "function") return;
    window
      .siteMotion()
      .then((Motion) => {
        if (!Motion || typeof Motion.animate !== "function") return;
        try {
          Motion.animate(
            dot,
            { scale: [1, 1.55, 1] },
            { type: "spring", stiffness: 520, damping: 16, restDelta: 0.001 }
          );
        } catch (error) {
          /* без пружины точка просто меняет цвет */
        }
      })
      .catch(() => {});
  }

  function paint() {
    queued = false;
    const y = window.scrollY;
    fill.style.height = Math.min(100, Math.max(0, fillHeight(y))).toFixed(2) + "%";

    const mark = window.innerHeight * 0.38;
    let current = marks[0].item;
    marks.forEach(({ item, el }) => {
      if (el.getBoundingClientRect().top <= mark) current = item;
    });
    /* у самого низа последний акт должен гореть, даже если до его трети не дотянуть */
    if (y >= limit() - 2) current = marks[marks.length - 1].item;
    items.forEach((item) => {
      const active = item === current;
      item.classList.toggle("is-active", active);
      item.querySelector(".act-rail-jump").setAttribute("aria-current", active ? "true" : "false");
    });

    if (current !== lastActive) {
      if (lastActive) snap(current);
      lastActive = current;
    }
  }

  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(paint);
  }

  layout();
  paint();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    layout();
    onScroll();
  });
  window.addEventListener("load", () => {
    layout();
    paint();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    layout();
    paint();
  });
})();
