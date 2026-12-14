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

  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (window.__bbUpdating) location.reload();
  });

  window.addEventListener('load', function () {
    var first = !navigator.serviceWorker.controller;
    navigator.serviceWorker.register(base + 'sw.js', { scope: base }).then(function (reg) {
      if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', function () {
          if (w.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(w);
          if (w.state === 'activated' && first) {
            first = false;
            var box = toast('These labs now work offline too.');
            setTimeout(function () { box.remove(); }, 6000);
          }
        });
      });
    }).catch(function () {});
  });
})();
