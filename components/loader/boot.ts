/**
 * Inlined as the first element of <body>, so the browser runs it while reading
 * the page, before any of the app's own code has downloaded. The app has no
 * server requests, so its only waiting time is page start. If the app is not
 * usable SHOW_AFTER ms after the page first draws, the games from
 * public/loader/ stand in until it is.
 *
 * Everything here stays outside React's tree: the games' seat is created and
 * removed by this script only, so React never finds content it did not render.
 */
export const loaderBoot = `(function () {
  'use strict';
  var KIT = '/loader/cognitive-loader.js';
  var SHOW_AFTER = 300;
  var HANDS_UP = 20000;
  var up = false, done = false, played = false;
  var host, inst, born, timers = [];

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clear() { timers.forEach(clearTimeout); timers = []; }

  // no real percentage exists while the app starts, so the bar eases towards 100%
  function tick() {
    if (done) return;
    var t = (Date.now() - born) / 1000;
    inst.setProgress(100 * (1 - Math.pow(0.5, t / 5)));
    later(tick, 250);
  }

  function enter() {
    if (!inst) return;
    clear();
    document.documentElement.classList.remove('nkl-loading');
    host.removeEventListener('pointerdown', touch, true);
    document.removeEventListener('keydown', keyTouch, true);
    inst.destroy();
    inst = null;
    host.remove();
    // other listeners of this same key press or click still see the games as up
    setTimeout(function () { up = false; }, 0);
  }

  function show() {
    if (done) return;
    // adding to the page while it is still being read would land inside the app's markup
    if (document.readyState === 'loading') return document.addEventListener('DOMContentLoaded', show, { once: true });
    host = document.createElement('div');
    host.id = 'cl-host';
    document.body.appendChild(host);
    var kit = document.createElement('script');
    kit.src = KIT;
    kit.onload = mount;
    document.head.appendChild(kit);
  }

  function mount() {
    if (done) return host.remove();
    up = true;
    born = Date.now();
    inst = window.CognitiveLoader.mount(host, {
      brandName: 'Nebula KnowLab',
      defaultGame: 'zip',
      autoSimulate: false,
      onEnterApp: enter
    });
    inst.setProgress(0, 'Starting Nebula KnowLab');
    host.classList.add('is-up');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && host.animate) {
      host.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    }
    host.addEventListener('pointerdown', touch, true);
    document.addEventListener('keydown', keyTouch, true);
    // keep Tab and screen readers out of the app that sits behind the games (see host.css);
    // <html> is the one element React lets scripts change before startup (suppressHydrationWarning)
    document.documentElement.classList.add('nkl-loading');
    later(tick, 250);
    // the app never signalled it is ready: let the learner in by hand
    later(function () { if (inst && !done) inst.complete(); }, HANDS_UP);
  }

  function touch() { played = true; }
  function keyTouch(e) { if (/^[123hm]$/i.test(e.key)) played = true; }

  window.NklLoader = {
    ready: function () {
      done = true;
      if (!inst) return;
      clear();
      inst.complete();
      if (!played) later(enter, 600);
    },
    active: function () { return up; }
  };

  requestAnimationFrame(function () { later(show, SHOW_AFTER); });
})();`

declare global {
  interface Window {
    NklLoader?: { ready: () => void; active: () => boolean }
  }
}

/** True while the games are on screen, so the app's keyboard shortcuts stay out of their way. */
export const loaderActive = (): boolean => typeof window !== 'undefined' && !!window.NklLoader?.active()
