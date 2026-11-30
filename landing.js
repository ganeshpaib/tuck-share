// The landing page's moving parts: the phone that plays through what TuckMe
// does, the how-it-works rows and the feature tabs. A shared list never runs any of it.
(function () {
  if (document.documentElement.classList.contains('is-share')) return;

  var root = document.getElementById('landing');
  var scenes = root.querySelectorAll('.stage .scene');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEP_MS = 4600;
  // A scene that tells a longer story says how long it needs.
  function lengthOf(scene) { return +scene.getAttribute('data-ms') || STEP_MS; }
  var current = -1;
  var timer = null;
  var visible = true;

  function show(i) {
    current = i;
    scenes.forEach(function (s, n) {
      // Off and on again in one frame would not restart the scene's animations.
      s.classList.remove('on');
    });
    void root.offsetWidth;
    scenes[i].classList.add('on');
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    if (still || !visible || document.hidden) return;
    timer = setTimeout(function () { show((current + 1) % scenes.length); }, lengthOf(scenes[current]));
  }

  function pause() {
    clearTimeout(timer);
    root.classList.add('paused');
  }

  function resume() {
    root.classList.remove('paused');
    // Start the current scene over rather than mid-way.
    show(current < 0 ? 0 : current);
  }

  if (still) {
    root.classList.add('still');
    show(0);
  } else {
    // Begin once the phone has dropped into its pocket.
    setTimeout(function () { if (current < 0) show(0); }, 1250);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (current < 0) return;
        if (visible) resume(); else pause();
      }, { threshold: 0.25 }).observe(root.querySelector('.phone'));
    }
    document.addEventListener('visibilitychange', function () {
      if (current < 0) return;
      if (document.hidden) pause(); else if (visible) resume();
    });
  }

  // How it works: each row comes in as it scrolls into view, and its phone
  // plays that step over and over while the row is on screen.
  var rows = Array.prototype.slice.call(root.querySelectorAll('.how-row'));
  function replay(row) {
    var scene = row.querySelector('.scene');
    scene.classList.remove('on');
    void scene.offsetWidth;
    scene.classList.add('on');
  }
  if (still || !('IntersectionObserver' in window)) {
    rows.forEach(function (row) { row.classList.add('seen'); row.querySelector('.scene').classList.add('on'); });
  } else {
    root.classList.add('js-reveal');
    rows.forEach(function (row) {
      var loop = null;
      var length = lengthOf(row.querySelector('.scene'));
      function stop() { clearInterval(loop); loop = null; }
      function start() {
        if (loop || document.hidden) return;
        replay(row);
        loop = setInterval(function () { replay(row); }, length);
      }
      new IntersectionObserver(function (entries) {
        row.inView = entries[0].isIntersecting;
        if (row.inView) { row.classList.add('seen'); start(); } else { stop(); }
      }, { threshold: 0.35 }).observe(row);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else if (row.inView) start();
      });
    });
  }

  // Ways to find it again: each chip shows its panel, its words and its screen.
  // While the section is on screen the chips take turns by themselves, until
  // the visitor picks one: from then on it stays on their choice.
  var kinds = root.querySelector('.kinds');
  var strip = root.querySelector('.kinds-tabs');
  var tabs = Array.prototype.slice.call(strip.querySelectorAll('[role="tab"]'));
  var panel = root.querySelector('.kinds-panel');
  var KIND_MS = 4200;
  var kindTimer = null;
  var kindsVisible = false;
  var picked = still;
  function kindIndex() {
    return tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
  }
  function nextKind() {
    clearTimeout(kindTimer);
    if (picked || !kindsVisible || document.hidden) return;
    kindTimer = setTimeout(function () {
      choose(tabs[(kindIndex() + 1) % tabs.length], false);
      nextKind();
    }, KIND_MS);
  }
  function stopKinds() {
    picked = true;
    clearTimeout(kindTimer);
    kinds.classList.remove('auto');
  }
  function choose(tab, focus) {
    var k = tab.getAttribute('data-k');
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    panel.setAttribute('data-k', k);
    // Off and on again, so the screen and the chip's timer start over.
    panel.querySelectorAll('.ks').forEach(function (s) { s.classList.remove('on'); });
    strip.classList.remove('ticking');
    void panel.offsetWidth;
    panel.querySelector('.ks[data-k="' + k + '"]').classList.add('on');
    strip.classList.add('ticking');
    // Keep the chosen chip in view inside its row, without scrolling the page.
    var left = tab.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + tab.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: left - 16, behavior: still ? 'auto' : 'smooth' });
    }
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, n) {
    t.addEventListener('click', function () { stopKinds(); choose(t, false); });
    t.addEventListener('keydown', function (e) {
      var to = e.key === 'ArrowRight' ? n + 1 : e.key === 'ArrowLeft' ? n - 1 : null;
      if (to === null) return;
      e.preventDefault();
      stopKinds();
      choose(tabs[(to + tabs.length) % tabs.length], true);
    });
  });
  if (!picked && 'IntersectionObserver' in window) {
    kinds.classList.add('auto');
    new IntersectionObserver(function (entries) {
      kindsVisible = entries[0].isIntersecting;
      if (kindsVisible && !picked) {
        // Start the shown chip's timer from the beginning as it comes into view.
        choose(tabs[kindIndex()], false);
        nextKind();
      } else {
        clearTimeout(kindTimer);
      }
    }, { threshold: 0.4 }).observe(panel);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && kindsVisible && !picked) { choose(tabs[kindIndex()], false); nextKind(); }
      else clearTimeout(kindTimer);
    });
  }


  // Contact us: the link opens the visitor's mail app, but many phones and
  // browsers have none set up (or block it inside an embedded page), so the
  // address also shows in a note at the bottom with a Copy button.
  var contacts = root.querySelectorAll('[data-contact]');
  if (contacts.length) {
    var address = contacts[0].getAttribute('data-contact');
    var note = document.createElement('div');
    note.className = 'dl-toast contact-toast';
    note.setAttribute('role', 'status');
    var line = document.createElement('span');
    line.append('Write to us at ');
    var addr = document.createElement('b');
    addr.textContent = address;
    line.append(addr);
    var copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'toast-btn';
    copy.textContent = 'Copy';
    note.append(line, copy);
    // Inside the landing page, whose colours and motion curve it uses.
    root.appendChild(note);
    var hideNote = null;
    function showNote() {
      copy.textContent = 'Copy';
      note.classList.add('show');
      clearTimeout(hideNote);
      hideNote = setTimeout(function () { note.classList.remove('show'); }, 9000);
    }
    copy.addEventListener('click', function () {
      function done() { copy.textContent = 'Copied'; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(address).then(done, function () { selectAddress(); });
      } else {
        selectAddress();
      }
    });
    // Where copying isn't allowed, select the address so it can be copied by hand.
    function selectAddress() {
      var r = document.createRange();
      r.selectNodeContents(addr);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    }
    contacts.forEach(function (c) { c.addEventListener('click', function () { showNote(); }); });
  }

  // The footer's logo: its T drops into the pocket the first time the footer
  // comes into view.
  var footIco = root.querySelector('.foot-ico');
  if (footIco && root.classList.contains('js-reveal')) {
    new IntersectionObserver(function (entries, obs) {
      if (!entries[0].isIntersecting) return;
      footIco.classList.add('seen');
      obs.disconnect();
    }, { threshold: 0.1 }).observe(root.querySelector('.foot'));
  }
})();
