/* нить актов: точки встают по своим секциям, а нить заполняется по скроллу */
(() => {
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
