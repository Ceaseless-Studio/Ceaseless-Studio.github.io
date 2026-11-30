/* Вывеска ON AIR: зажигается, когда занавес уже ушёл со сцены.
   Отдельный файл, чтобы не трогать общий site.js ради одной лампы. */
(() => {
  "use strict";

  const lamp = document.querySelector(".on-air");
  if (!lamp) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const settle = () => lamp.classList.add("is-steady");

  const light = () => {
    if (lamp.classList.contains("is-lit")) return;
    void lamp.offsetWidth; /* чтобы классы не склеились в один кадр и стрёк успел проиграть */
    lamp.classList.remove("is-cold");
    lamp.classList.add("is-lit");
    setTimeout(settle, 1200);
  };

  /* без анимаций зажигаем сразу и без стрёка */
  if (reduced) {
    lamp.classList.remove("is-cold");
    lamp.classList.add("is-lit");
    settle();
    return;
  }

  lamp.classList.add("is-cold");

  const curtain = document.querySelector(".curtain");
  const curtainGone = !curtain || curtain.classList.contains("done");

  if (curtainGone) {
    requestAnimationFrame(light);
    return;
  }

  const observer = new MutationObserver(() => {
    if (!curtain.classList.contains("done")) return;
    observer.disconnect();
    requestAnimationFrame(light);
  });

  observer.observe(curtain, { attributes: true, attributeFilter: ["class"] });

  /* занавес убирает себя не позже 2,4 с - лампа не должна остаться погасшей */
  setTimeout(light, 2600);
})();
