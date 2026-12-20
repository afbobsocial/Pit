(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var brand = document.querySelector('.brand.intro');
  var dock = document.querySelector('.dock');
  var introDone = false;

  var measure = function () {
    if (!brand) return;
    var gap = 11;
    var l = brand.querySelector('.brand-word.left');
    var r = brand.querySelector('.brand-word.right');
    if (l && r) {
      brand.style.setProperty('--shift-l', (l.offsetWidth + gap) + 'px');
      brand.style.setProperty('--shift-r', '-' + (r.offsetWidth + gap) + 'px');
    }
  };

  // Once the reveal is over and the visitor scrolls, the logo shrinks to icons and docks at the top.
  var onScroll = function () {
    if (!brand || !dock) return;
    var past = window.scrollY > 40;
    dock.classList.toggle('docked', past);
    brand.classList.toggle('collapsed', past && introDone);
  };

  var start = function () {
    measure();
    if (brand) { void brand.offsetWidth; brand.classList.add('go'); }
    document.body.classList.add('go');
    setTimeout(function () {
      introDone = true;
      if (brand) brand.classList.add('done');
      onScroll();
    }, reduce ? 0 : 1700);
  };

  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(function (res) { setTimeout(res, 800); })]).then(start);
  } else { start(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);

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
    b.className = 'copy';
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
})();
