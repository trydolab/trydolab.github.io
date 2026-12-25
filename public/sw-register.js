/* DoLab: turn on offline use in production builds, and offer updates kindly.
   Plain script with no imports. It never sends data anywhere. */
(function () {
  if (!('serviceWorker' in navigator) || !document.currentScript) return;
  var base = new URL('./', document.currentScript.src).pathname;
  var asked = false;

  function toast(text, actions) {
    var old = document.querySelector('.bb-update');
    if (old) old.remove();
    var box = document.createElement('div');
    box.className = 'bb-update';
    var p = document.createElement('p');
    p.setAttribute('role', 'status');
    p.textContent = text;
    box.appendChild(p);
    (actions || []).forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = a.main ? 'bb-btn' : 'bb-btn bb-btn-quiet';
      b.textContent = a.label;
      b.addEventListener('click', function () {
        var hadFocus = document.activeElement === b;
        a.run();
        box.remove();
        if (hadFocus && !window.__bbUpdating) {
          var title = document.querySelector('main h1');
          if (title) {
            title.setAttribute('tabindex', '-1');
            title.focus({ preventScroll: true });
          }
        }
      });
      box.appendChild(b);
    });
    document.body.appendChild(box);
    return box;
  }

  function offerUpdate(worker) {
    if (asked) return;
    asked = true;
    toast('A newer version of these labs is ready.', [
      { label: 'Update now', main: true, run: function () { window.__bbUpdating = true; worker.postMessage({ type: 'SKIP_WAITING' }); } },
      { label: 'Later', run: function () {} },
    ]);
  }

  // The offline helper answers only when every file is kept, so the message is never early.
  function sayWhenAllKept(worker, type) {
    var channel = new MessageChannel();
    channel.port1.onmessage = function () {
      if (document.querySelector('.bb-update')) return; // never cover the update offer
      var box = toast('These labs now work offline too.');
      setTimeout(function () { box.remove(); }, 6000);
    };
    worker.postMessage({ type: type }, [channel.port2]);
  }

  // Once this page's own pictures are in, ask for each lab's first picture in the theme on screen.
  var later;
  function keepOpenings() {
    clearTimeout(later);
    var worker = navigator.serviceWorker.controller;
    if (!worker || (navigator.connection && navigator.connection.saveData)) return;
    var theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    var hidden = theme === 'dark' ? 'bb-shot-light' : 'bb-shot-dark';
    var busy = Array.prototype.some.call(document.images, function (img) {
      if (img.complete || img.classList.contains(hidden)) return false;
      return img.loading !== 'lazy' || !!img.closest('[data-lab]') || (img.getClientRects().length > 0 && img.getBoundingClientRect().top < innerHeight);
    });
    if (busy) later = setTimeout(keepOpenings, 1000);
    else worker.postMessage({ type: 'OPENING', theme: theme });
  }

  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (window.__bbUpdating) location.reload();
    else keepOpenings();
  });

  window.addEventListener('load', function () {
    var first = !navigator.serviceWorker.controller;
    keepOpenings();
    new MutationObserver(keepOpenings).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    // Ask the offline helper to fetch any page a poor connection made it miss.
    if (!first) sayWhenAllKept(navigator.serviceWorker.controller, 'TOP_UP');
    navigator.serviceWorker.register(base + 'sw.js', { scope: base }).then(function (reg) {
      if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', function () {
          if (w.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(w);
          if (w.state === 'activated' && first) {
            first = false;
            sayWhenAllKept(w, 'CHECK');
          }
        });
      });
    }).catch(function () {});
  });
})();
