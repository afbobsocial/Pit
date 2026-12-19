(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Split headings into letters for the blur-in reveal. Screen readers get the whole text.
  document.querySelectorAll('.split').forEach(function (el) {
    var text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    var i = 0;
    text.split(/(\s+)/).forEach(function (word) {
      if (/^\s+$/.test(word)) { el.appendChild(document.createTextNode(' ')); return; }
      var w = document.createElement('span');
      w.style.display = 'inline-block';
      w.style.whiteSpace = 'nowrap';
      w.setAttribute('aria-hidden', 'true');
      Array.from(word).forEach(function (c) {
        var s = document.createElement('span');
        s.className = 'ch';
        s.style.setProperty('--i', Math.min(i++, 24));
        s.textContent = c;
        w.appendChild(s);
      });
      el.appendChild(w);
    });
  });

  // Tables scroll sideways on small screens.
  document.querySelectorAll('.prose table').forEach(function (t) {
    var wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    t.parentNode.insertBefore(wrap, t);
    wrap.appendChild(t);
  });

  // Copy button on every prompt box.
  document.querySelectorAll('.prose pre').forEach(function (pre) {
    if (!navigator.clipboard) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn copy';
    b.textContent = 'Copy';
    b.addEventListener('click', function () {
      var code = pre.querySelector('code') || pre;
      navigator.clipboard.writeText(code.innerText.replace(/\n$/, '')).then(function () {
        b.textContent = 'Copied';
        setTimeout(function () { b.textContent = 'Copy'; }, 1600);
      });
    });
    pre.appendChild(b);
  });

  // The pink lens on the home page drifts toward the pointer.
  var lens = document.querySelector('.lens');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (lens && fine && !reduce) {
    var tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    lens.style.transition = 'none';
    var tick = function () {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      lens.style.setProperty('--lx', x.toFixed(1) + 'px');
      lens.style.setProperty('--ly', y.toFixed(1) + 'px');
      raf = (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener('pointermove', function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 140;
      ty = (e.clientY / window.innerHeight - 0.5) * 90;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  }
})();
