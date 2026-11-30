/*!
 * loader.js - page loader for Yomyom catalog shops
 * Add right after the body tag a script tag with src="loader.js" and data-name="Muslimat"
 * Then call PageLoader.hide() when products are rendered,
 * and PageLoader.error() if loading fails.
 */
(function () {
  var script = document.currentScript;
  var shopName = (script && script.getAttribute('data-name')) || 'Muslimat';
  var subtitle = (script && script.getAttribute('data-subtitle')) || 'Perfumes & Cosmetics';
  var started = Date.now();
  var done = false;

  // Line icons (same style as the shop's category badges)
  var icons = [
    '<path d="M4 8h16l-1.2 12H5.2z"/><path d="M8 8V6a4 4 0 018 0v2"/>',                                   // bag
    '<path d="M9 2h6M10 2v3h4V2M8 8h8l1 2v11a1 1 0 01-1 1H8a1 1 0 01-1-1V10z"/><path d="M9 5l-1 3M15 5l1 3"/>', // perfume bottle
    '<rect x="4" y="12" width="16" height="9" rx="2"/><path d="M5 12V9a2 2 0 012-2h10a2 2 0 012 2v3"/><path d="M8 16.5h8"/>', // cream jar
    '<rect x="8" y="6" width="8" height="15" rx="2"/><path d="M10 6V4a2 2 0 012-2 2 2 0 012 2v2"/><path d="M8 11h8"/>',   // lotion tube
    '<path d="M10 3h3v3h-3zM9 6h5l1 2v12a1 1 0 01-1 1H9a1 1 0 01-1-1V8z"/><path d="M3 8l2-1M3 11l2-.5M3 14l2 .5"/>',       // body spray
    '<rect x="9" y="11" width="6" height="10" rx="1"/><path d="M10 11V7l2-4 2 4v4"/>'                                       // lipstick
  ];

  function item(p) {
    return '<span class="pl-item"><svg viewBox="0 0 24 24">' + p + '</svg></span>';
  }
  var half = '';
  for (var r = 0; r < 4; r++) for (var i = 0; i < icons.length; i++) half += item(icons[i]);

  var css =
    '#pl-root{position:fixed;inset:0;z-index:9999;background:#0E2E22;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;transition:opacity .5s ease,visibility .5s;overflow:hidden}' +
    '#pl-root.pl-hide{opacity:0;visibility:hidden}' +
    '#pl-root::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 90% -10%,rgba(201,162,39,.18),transparent 55%),radial-gradient(circle at 5% 110%,rgba(201,162,39,.12),transparent 50%);pointer-events:none}' +
    '.pl-belt{width:100%;overflow:hidden;position:relative;-webkit-mask-image:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);mask-image:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent)}' +
    '.pl-track{display:flex;width:max-content;animation:pl-run 9s linear infinite}' +
    '.pl-half{display:flex}' +
    '.pl-item{width:92px;height:64px;display:flex;align-items:center;justify-content:center;flex-shrink:0}' +
    '.pl-item svg{width:42px;height:42px;fill:none;stroke:#DFC373;stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round;animation:pl-bob 1.8s ease-in-out infinite}' +
    '.pl-item:nth-child(even) svg{animation-delay:.6s}' +
    '.pl-item:nth-child(3n) svg{animation-delay:1.2s}' +
    '.pl-name{font-family:"Fraunces",Georgia,serif;font-weight:700;font-size:1.9rem;letter-spacing:.03em;color:#FAF6EE;text-align:center;position:relative}' +
    '.pl-sub{font-family:"Fraunces",Georgia,serif;font-style:italic;font-size:1rem;color:#DFC373;margin-top:2px;text-align:center;position:relative}' +
    '.pl-bar{width:120px;height:2px;border-radius:2px;background:rgba(201,162,39,.25);overflow:hidden;position:relative}' +
    '.pl-bar span{display:block;width:40%;height:100%;background:#C9A227;animation:pl-slide 1.2s ease-in-out infinite}' +
    '.pl-msg{font-family:"Inter",sans-serif;color:#F1E7D2;text-align:center;padding:0 30px;font-size:.92rem;position:relative}' +
    '.pl-btn{font-family:"Inter",sans-serif;background:#C9A227;color:#0E2E22;border:none;padding:11px 26px;border-radius:999px;font-weight:700;font-size:.9rem;cursor:pointer;position:relative}' +
    '@keyframes pl-run{from{transform:translateX(-50%)}to{transform:translateX(0)}}' +
    '@keyframes pl-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
    '@keyframes pl-slide{0%{transform:translateX(-100%)}100%{transform:translateX(350%)}}' +
    '@media (prefers-reduced-motion:reduce){.pl-track,.pl-item svg{animation:none}.pl-bar span{animation-duration:2.4s}}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement('div');
  root.id = 'pl-root';
  root.setAttribute('role', 'status');
  root.setAttribute('aria-label', 'Loading');
  root.innerHTML = loaderHtml();
  document.body.insertBefore(root, document.body.firstChild);

  function loaderHtml() {
    return '<div class="pl-belt"><div class="pl-track"><div class="pl-half">' + half +
      '</div><div class="pl-half">' + half + '</div></div></div>' +
      '<div><div class="pl-name">' + esc(shopName) + '</div><div class="pl-sub">' + esc(subtitle) + '</div></div>' +
      '<div class="pl-bar"><span></span></div>';
  }

  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  // Wait for the first few product pictures (max 3 seconds)
  function waitForImages() {
    var imgs = Array.prototype.slice.call(document.querySelectorAll('#grid .card-img img'), 0, 6);
    var all = Promise.all(imgs.map(function (img) {
      return img.complete ? 1 : new Promise(function (res) { img.onload = img.onerror = res; });
    }));
    return Promise.race([all, new Promise(function (res) { setTimeout(res, 3000); })]);
  }

  function hide() {
    if (done) return;
    done = true;
    clearTimeout(failsafe);
    waitForImages().then(function () {
      var wait = Math.max(0, 900 - (Date.now() - started)); // show at least 0.9s so the animation is seen
      setTimeout(function () {
        root.classList.add('pl-hide');
        setTimeout(function () { if (root.parentNode) root.parentNode.removeChild(root); }, 600);
      }, wait);
    });
  }

  function error(msg) {
    done = true;
    clearTimeout(failsafe);
    root.classList.remove('pl-hide');
    root.innerHTML =
      '<div class="pl-name">' + esc(shopName) + '</div>' +
      '<p class="pl-msg">' + esc(msg || "Couldn't load the shop. Please check your internet and try again.") + '</p>' +
      '<button class="pl-btn" type="button">Try again</button>';
    root.querySelector('.pl-btn').onclick = function () { location.reload(); };
  }

  // If the page never calls hide(), don't trap the customer behind the loader
  var failsafe = setTimeout(function () { error(); }, 15000);

  window.PageLoader = { hide: hide, error: error };
})();
