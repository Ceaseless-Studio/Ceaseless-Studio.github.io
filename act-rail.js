/* нить актов: на главной акты размечены руками, на остальных страницах
   она собирается сама из секций, у которых есть заголовок */
(() => {
  function buildRail() {
    if (document.querySelector(".act-rail")) return;

    const sections = Array.from(document.querySelectorAll("main section")).filter(
      (el) => el.querySelector("h2")
    );
    if (sections.length < 3) return;

    /* берём четыре секции, разложенные по странице */
    const total = sections.length;
    const picks = total >= 4
      ? [0, Math.round((total - 1) / 3), Math.round(((total - 1) * 2) / 3), total - 1]
      : sections.map((_, i) => i);
    const roman = ["I", "II", "III", "IV"];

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

    const seen = new Set();
    picks.forEach((sectionIndex, i) => {
      if (seen.has(sectionIndex)) return;
      seen.add(sectionIndex);
      const el = sections[sectionIndex];
      if (!el.id) el.id = "act-" + (i + 1);

      const item = document.createElement("li");
      item.className = "act-rail-item" + (i === 0 ? " is-active" : "");
      item.dataset.act = el.id;

      const number = document.createElement("b");
      number.textContent = roman[i] || String(i + 1);
      const label = document.createElement("span");
      /* на страницах ботов заголовки двуязычные: берём английскую половину */
      label.textContent = el.querySelector("h2").textContent.split("/")[0].replace(/\s+/g, " ").trim().toLowerCase();

      item.append(number, label);
      list.append(item);
    });

    if (list.children.length < 3) return;
    rail.append(track, list);
    document.body.append(rail);
  }

  buildRail();

  const rail = document.querySelector(".act-rail");
  if (!rail) return;

  const items = Array.from(rail.querySelectorAll(".act-rail-item"));
  const fill = rail.querySelector(".act-rail-fill");
  const marks = items
    .map((item) => ({ item, el: document.getElementById(item.dataset.act) }))
    .filter((entry) => entry.el);

  if (!fill || marks.length < 2) return;

  const limit = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  /* точка акта стоит там, где секция подходит к верхней трети экрана */
  function layout() {
    const span = limit();
    marks.forEach(({ item, el }) => {
      const top = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.34;
      const at = Math.min(100, Math.max(2, (top / span) * 100));
      item.style.setProperty("--at", at.toFixed(2) + "%");
    });
  }

  let queued = false;

  function paint() {
    queued = false;
    const span = limit();
    const progress = Math.min(1, Math.max(0, window.scrollY / span));
    fill.style.height = (progress * 100).toFixed(2) + "%";

    const mark = window.innerHeight * 0.38;
    let current = marks[0].item;
    marks.forEach(({ item, el }) => {
      if (el.getBoundingClientRect().top <= mark) current = item;
    });
    items.forEach((item) => item.classList.toggle("is-active", item === current));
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
