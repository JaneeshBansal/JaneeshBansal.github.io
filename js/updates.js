(function () {
  var feed = document.querySelector('.feed');
  if (!feed) return;
  feed.classList.add('js');
  var posts = Array.prototype.slice.call(feed.querySelectorAll('.post'));

  // Post count in the profile header
  var count = document.getElementById('post-count');
  if (count) count.textContent = posts.length;

  // Tabs: filter posts by topic, or by having photos/video
  var tabs = Array.prototype.slice.call(feed.querySelectorAll('.feed-tabs button'));
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var f = tab.getAttribute('data-filter');
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
      posts.forEach(function (p) {
        var tags = (p.getAttribute('data-tags') || '').split(' ');
        var hasMedia = !!p.querySelector('figure, iframe');
        var show = f === 'all' || (f === 'media' ? hasMedia : tags.indexOf(f) !== -1);
        p.hidden = !show;
        if (show) p.classList.add('visible');
      });
    });
  });

  // Fade posts in as they scroll into view
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    posts.forEach(function (p) { io.observe(p); });
  } else {
    posts.forEach(function (p) { p.classList.add('visible'); });
  }

  // Likes: remembered on this device only
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} }
  feed.querySelectorAll('.act-like').forEach(function (btn) {
    var key = 'like:' + btn.getAttribute('data-id');
    var set = function (on) {
      btn.classList.toggle('liked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.querySelector('span').textContent = on ? 'Liked' : 'Like';
    };
    set(store(key) === '1');
    btn.addEventListener('click', function () {
      var on = !btn.classList.contains('liked');
      set(on);
      store(key, on ? '1' : '0');
      if (on) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); }
    });
  });

  // Share: native share sheet where available, otherwise copy the link
  feed.querySelectorAll('.act-share').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = location.origin + location.pathname + '#' + btn.getAttribute('data-id');
      var label = btn.querySelector('span');
      var done = function () { label.textContent = 'Link copied'; setTimeout(function () { label.textContent = 'Share'; }, 1800); };
      if (navigator.share) {
        navigator.share({ title: 'Janeesh Kaur Bansal', url: url }).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(done, function () { prompt('Copy this link:', url); });
      } else {
        prompt('Copy this link:', url);
      }
    });
  });
})();
