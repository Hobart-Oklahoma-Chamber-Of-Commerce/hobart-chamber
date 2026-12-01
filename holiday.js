/* =====================================================================
   HOBART CHAMBER — SEASONAL CHRISTMAS LAYER
   ---------------------------------------------------------------------
   One file themes every public page. Each page loads it with:
     <script src="holiday.js" defer></script>

   THE SWITCH (change this one line):
     'auto' = on from Nov 20 through Jan 6 each year, off the rest of the year
     'on'   = always on
     'off'  = always off
   Preview any page either way by adding ?holiday=on or ?holiday=off to its URL.

   Visitors can turn the snowfall off from the button in the holiday ribbon.
   Nothing here touches forms, Firestore, the calendar, directory, or admin.
   ===================================================================== */
var HOLIDAY_MODE = 'auto';

(function () {
  'use strict';

  /* ---------- decide whether the theme is on ---------- */
  function isOn() {
    var q = '';
    try { q = (location.search.match(/[?&]holiday=(on|off)/) || [])[1] || ''; } catch (e) {}
    if (q === 'on') return true;
    if (q === 'off') return false;
    if (HOLIDAY_MODE === 'on') return true;
    if (HOLIDAY_MODE === 'off') return false;
    var d = new Date(), m = d.getMonth() + 1, day = d.getDate();
    return (m === 11 && day >= 20) || m === 12 || (m === 1 && day <= 6);
  }
  if (!isOn()) return;

  var doc = document, root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SNOW_KEY = 'hcc-holiday-snow';

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- palette + styles ---------- */
  var RED = '#b3122e', RED_BRIGHT = '#e0243f', GREEN = '#0f5b3a', GREEN_LIGHT = '#1f8a55', GOLD = '#dab65e';

  var css = ''
    + 'html.xmas{--xm-red:' + RED + ';--xm-red-bright:' + RED_BRIGHT + ';--xm-green:' + GREEN + ';--xm-green-light:' + GREEN_LIGHT + ';--xm-gold:' + GOLD + ';}'

    /* string lights */
    + '.xm-lights{position:absolute;left:0;right:0;top:100%;height:24px;pointer-events:none;overflow:hidden;display:flex;justify-content:space-around;'
    +   'background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2744%27 height=%2724%27%3E%3Cpath d=%27M0 2 Q22 13 44 2%27 fill=%27none%27 stroke=%27%23173322%27 stroke-width=%271.6%27/%3E%3C/svg%3E") repeat-x 0 0;background-size:44px 24px;}'
    + '.xm-lights.xm-static{position:relative;top:0;background-color:#0e2056;height:26px;}'
    + '.xm-bulb{position:relative;width:44px;flex:0 0 44px;height:24px;}'
    + '.xm-bulb i{position:absolute;left:50%;top:7px;width:9px;height:13px;margin-left:-4.5px;border-radius:50% 50% 50% 50%/42% 42% 58% 58%;background:var(--c);box-shadow:0 0 6px 1px var(--c),0 0 14px 2px var(--g);animation:xm-twinkle 2.6s ease-in-out infinite;animation-delay:var(--d);}'
    + '.xm-bulb i:before{content:"";position:absolute;left:2px;top:-3px;width:5px;height:4px;border-radius:1px;background:#2b3a2f;}'
    + '@keyframes xm-twinkle{0%,100%{opacity:1;filter:brightness(1.15);}50%{opacity:.45;filter:brightness(.8);box-shadow:0 0 2px 0 var(--c);}}'

    /* snow canvas */
    + '.xm-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:150;}'

    /* home hero: festive glow, greeting ribbon, wreath around the emblem */
    + 'html.xmas section.hero{isolation:isolate;}'
    + '.xm-hero-glow{position:absolute;inset:0;pointer-events:none;z-index:1;'
    +   'background:radial-gradient(ellipse 55% 60% at 0% 0%,rgba(179,18,46,.42),transparent 70%),radial-gradient(ellipse 50% 55% at 100% 100%,rgba(15,91,58,.5),transparent 70%),radial-gradient(ellipse 40% 30% at 50% 0%,rgba(218,182,94,.18),transparent 70%);}'
    + '.xm-greet{display:inline-flex;align-items:center;gap:10px;margin:0 0 20px;padding:9px 18px 9px 14px;border-radius:999px;'
    +   'background:linear-gradient(135deg,' + RED + ',#8a0e24);border:1.5px solid ' + GOLD + ';color:#fff;font-family:"Playfair Display",serif;font-weight:800;font-size:clamp(15px,2.2vw,19px);letter-spacing:.3px;'
    +   'box-shadow:0 8px 24px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.25);}'
    + '.xm-greet svg{width:22px;height:22px;flex:0 0 22px;}'
    + '.xm-greet small{font-family:Inter,sans-serif;font-weight:600;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:' + GOLD + ';margin-left:4px;}'
    + '.xm-wreath{position:absolute;right:calc(6% - 40px);top:50%;width:440px;height:440px;transform:translateY(-50%);pointer-events:none;z-index:1;filter:drop-shadow(0 10px 22px rgba(0,0,0,.35));}'
    + '@media(max-width:1080px){.xm-wreath{display:none;}}'
    + '@media(max-width:640px){.xm-greet small{display:none;}}'

    /* home stat bar: candy-cane ribbon edge */
    + 'html.xmas .stat-bar{position:relative;}'
    + 'html.xmas .stat-bar:before{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:repeating-linear-gradient(-45deg,' + RED + ' 0 10px,#fff 10px 16px,' + GREEN + ' 16px 26px,#fff 26px 32px);}'

    /* holiday ribbon above each footer */
    + '.xm-ribbon{position:relative;background:linear-gradient(180deg,' + GREEN + ',#0a4029);color:#fff;text-align:center;padding:26px 20px 24px;overflow:hidden;font-family:Inter,sans-serif;}'
    + '.xm-ribbon:before,.xm-ribbon:after{content:"";position:absolute;left:0;right:0;height:6px;background:repeating-linear-gradient(-45deg,' + RED + ' 0 10px,#fff 10px 16px,' + GOLD + ' 16px 26px,#fff 26px 32px);}'
    + '.xm-ribbon:before{top:0;}.xm-ribbon:after{bottom:0;}'
    + '.xm-ribbon-in{position:relative;display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap;max-width:1100px;margin:0 auto;}'
    + '.xm-ribbon h4{font-family:"Playfair Display",serif;font-weight:800;font-size:clamp(19px,3vw,27px);line-height:1.2;margin:0;color:#fff;}'
    + '.xm-ribbon h4 span{color:' + GOLD + ';}'
    + '.xm-ribbon p{margin:6px 0 0;font-size:13px;color:rgba(255,255,255,.78);letter-spacing:.3px;}'
    + '.xm-ribbon svg.xm-holly{width:46px;height:34px;flex:0 0 46px;}'
    + '.xm-snowbtn{margin-top:12px;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:6px 14px;font:600 12px Inter,sans-serif;cursor:pointer;}'
    + '.xm-snowbtn:hover{background:rgba(255,255,255,.2);}'
    + '@media(max-width:640px){.xm-ribbon svg.xm-holly{display:none;}}'

    /* motion + print */
    + '@media(prefers-reduced-motion:reduce){.xm-bulb i{animation:none;}}'
    + '@media print{.xm-lights,.xm-snow,.xm-hero-glow,.xm-wreath,.xm-greet,.xm-ribbon{display:none !important;}}';

  /* ---------- small SVG pieces ---------- */
  function hollySvg(cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 46 34" aria-hidden="true">'
      + '<path d="M22 20 C14 6 4 10 2 6 C6 14 2 18 6 22 C10 20 14 24 22 20Z" fill="' + GREEN_LIGHT + '" stroke="#0a3d26" stroke-width="1"/>'
      + '<path d="M24 20 C32 6 42 10 44 6 C40 14 44 18 40 22 C36 20 32 24 24 20Z" fill="' + GREEN_LIGHT + '" stroke="#0a3d26" stroke-width="1"/>'
      + '<circle cx="19" cy="23" r="4.2" fill="' + RED_BRIGHT + '"/><circle cx="27" cy="23" r="4.2" fill="' + RED_BRIGHT + '"/><circle cx="23" cy="28" r="4.2" fill="' + RED + '"/>'
      + '<circle cx="18" cy="21.5" r="1.2" fill="#fff" opacity=".7"/><circle cx="26" cy="21.5" r="1.2" fill="#fff" opacity=".7"/>'
      + '</svg>';
  }

  function treeSvg() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">'
      + '<path d="M12 2l1.1 2.3 2.5.3-1.8 1.7.5 2.5L12 7.6 9.7 8.8l.5-2.5L8.4 4.6l2.5-.3z" fill="' + GOLD + '"/>'
      + '<path d="M12 7l5 6h-2.5l4 5H5.5l4-5H7z" fill="' + GREEN_LIGHT + '"/>'
      + '<rect x="10.5" y="18" width="3" height="3.5" fill="#7a4a1e"/>'
      + '<circle cx="10" cy="13.5" r="1" fill="#fff"/><circle cx="14.2" cy="15.8" r="1" fill="' + GOLD + '"/><circle cx="9.4" cy="17" r="1" fill="#ff6b81"/>'
      + '</svg>';
  }

  function wreathSvg() {
    var s = '<svg class="xm-wreath" viewBox="0 0 440 440" aria-hidden="true">', i, a, x, y, rot, r, greens = ['#0f5b3a', '#167246', '#1f8a55', '#0b4a2f'];
    /* three rings of leaves */
    var rings = [[198, 46, 0], [208, 52, 4], [190, 40, 8]];
    for (r = 0; r < rings.length; r++) {
      for (i = 0; i < rings[r][1]; i++) {
        a = (i / rings[r][1]) * Math.PI * 2 + rings[r][2] * Math.PI / 180;
        x = 220 + Math.cos(a) * rings[r][0];
        y = 220 + Math.sin(a) * rings[r][0];
        rot = (a * 180 / Math.PI) + 90 + ((i % 2) ? 28 : -28);
        s += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="7" ry="17" fill="' + greens[(i + r) % 4] + '" transform="rotate(' + rot.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
      }
    }
    /* berries and gold ornaments */
    for (i = 0; i < 18; i++) {
      a = (i / 18) * Math.PI * 2 + 0.17;
      x = 220 + Math.cos(a) * 200;
      y = 220 + Math.sin(a) * 200;
      if (i % 3 === 0) {
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7.5" fill="' + GOLD + '" stroke="#a37b2c" stroke-width="1"/>'
          + '<circle cx="' + (x - 2.4).toFixed(1) + '" cy="' + (y - 2.4).toFixed(1) + '" r="2" fill="#fff" opacity=".8"/>';
      } else {
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5.5" fill="' + RED_BRIGHT + '"/>'
          + '<circle cx="' + (x + 6).toFixed(1) + '" cy="' + (y + 3).toFixed(1) + '" r="4.5" fill="' + RED + '"/>'
          + '<circle cx="' + (x - 1.6).toFixed(1) + '" cy="' + (y - 1.8).toFixed(1) + '" r="1.4" fill="#fff" opacity=".75"/>';
      }
    }
    /* red bow at the bottom */
    s += '<g transform="translate(220 412)">'
      + '<path d="M-6 4 L-34 46 L-20 44 L-14 56 L4 8Z" fill="#8a0e24"/>'
      + '<path d="M6 4 L34 46 L20 44 L14 56 L-4 8Z" fill="#8a0e24"/>'
      + '<path d="M0 0 C-20 -26 -58 -26 -56 -4 C-54 16 -20 12 0 0Z" fill="' + RED + '" stroke="#6e0b1d" stroke-width="2"/>'
      + '<path d="M0 0 C20 -26 58 -26 56 -4 C54 16 20 12 0 0Z" fill="' + RED + '" stroke="#6e0b1d" stroke-width="2"/>'
      + '<path d="M-10 -6 C-22 -16 -40 -14 -44 -6" fill="none" stroke="#ff6b81" stroke-width="2" opacity=".6"/>'
      + '<path d="M10 -6 C22 -16 40 -14 44 -6" fill="none" stroke="#ff6b81" stroke-width="2" opacity=".6"/>'
      + '<rect x="-11" y="-11" width="22" height="20" rx="5" fill="' + RED_BRIGHT + '" stroke="#6e0b1d" stroke-width="2"/>'
      + '</g></svg>';
    return s;
  }

  /* ---------- string lights ---------- */
  var BULBS = [['#ff3352', 'rgba(255,51,82,.55)'], ['#ffd34d', 'rgba(255,211,77,.55)'], ['#35d06b', 'rgba(53,208,107,.55)'], ['#7fd0ff', 'rgba(127,208,255,.55)'], ['#fff3c4', 'rgba(255,243,196,.6)']];

  function buildLights(el) {
    var w = el.clientWidth || window.innerWidth, n = Math.max(6, Math.round(w / 44)), html = '', i, c;
    for (i = 0; i < n; i++) {
      c = BULBS[i % BULBS.length];
      html += '<span class="xm-bulb"><i style="--c:' + c[0] + ';--g:' + c[1] + ';--d:' + (-((i * 0.37) % 2.6)).toFixed(2) + 's"></i></span>';
    }
    el.innerHTML = html;
  }

  function addLights() {
    var hosts = ['nav', 'header', '.top-bar', '.fc-top', '.sh-top'], host = null, i, el, c, cs0;
    for (i = 0; i < hosts.length && !host; i++) {
      c = doc.querySelector(hosts[i]);
      if (!c) continue;
      cs0 = getComputedStyle(c);
      /* a bar that clips or scrolls its overflow would hide the lights, so skip it */
      if (cs0.overflowX === 'visible' && cs0.overflowY === 'visible') host = c;
    }
    el = doc.createElement('div');
    el.className = 'xm-lights';
    el.setAttribute('aria-hidden', 'true');
    if (host) {
      var cs = getComputedStyle(host);
      if (cs.position === 'static') host.style.position = 'relative';
      /* behind dropdown menus inside a stacking host, above the page below it */
      el.style.zIndex = (cs.zIndex !== 'auto') ? '-1' : '40';
      host.appendChild(el);
    } else {
      el.className += ' xm-static';
      doc.body.insertBefore(el, doc.body.firstChild);
    }
    buildLights(el);
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { buildLights(el); }, 200); });
  }

  /* ---------- home page hero ---------- */
  function decorateHero() {
    var hero = doc.querySelector('section.hero');
    if (!hero) return;
    var glow = doc.createElement('div');
    glow.className = 'xm-hero-glow';
    glow.setAttribute('aria-hidden', 'true');
    var content = hero.querySelector('.hero-content');
    hero.insertBefore(glow, hero.querySelector('.hero-emblem') || content || null);

    if (hero.querySelector('.hero-emblem')) {
      var w = doc.createElement('div');
      w.innerHTML = wreathSvg();
      hero.insertBefore(w.firstChild, content || null);
    }
    if (content) {
      var g = doc.createElement('div');
      g.className = 'xm-greet';
      g.innerHTML = treeSvg() + '<span>Merry Christmas from Hobart</span><small>Season&rsquo;s Greetings</small>';
      content.insertBefore(g, content.firstChild);
    }
  }

  /* ---------- holiday ribbon above the footer ---------- */
  function addRibbon() {
    var r = doc.createElement('section');
    r.className = 'xm-ribbon';
    r.setAttribute('aria-label', 'Season’s greetings');
    r.innerHTML = '<div class="xm-ribbon-in">' + hollySvg('xm-holly')
      + '<div><h4>Merry Christmas <span>&amp;</span> Happy New Year</h4>'
      + '<p>From your Hobart Chamber of Commerce family to yours</p>'
      + (reduceMotion ? '' : '<button type="button" class="xm-snowbtn"></button>')
      + '</div>' + hollySvg('xm-holly') + '</div>';
    var foot = doc.querySelector('footer');
    if (foot && foot.parentNode) foot.parentNode.insertBefore(r, foot);
    else doc.body.appendChild(r);
    return r.querySelector('.xm-snowbtn');
  }

  /* ---------- snowfall (light, pauses when hidden, off for reduced motion) ---------- */
  function Snow() {
    var cv = doc.createElement('canvas'), ctx = cv.getContext('2d'), flakes = [], running = false, raf = 0, W = 0, H = 0, dpr = 1, last = 0;
    cv.className = 'xm-snow';
    cv.setAttribute('aria-hidden', 'true');
    if (!ctx) return null;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.max(18, Math.min(70, Math.round(W * H / 17000)));
      while (flakes.length < want) flakes.push(make(true));
      if (flakes.length > want) flakes.length = want;
    }
    function make(anywhere) {
      var r = Math.random() * 2.2 + 1;
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -6, r: r, vy: 0.25 + r * 0.22, sway: Math.random() * Math.PI * 2, sw: 0.4 + Math.random() * 0.8, a: 0.55 + Math.random() * 0.4 };
    }
    function frame(ts) {
      if (!running) return;
      var dt = last ? Math.min((ts - last) / 16.7, 3) : 1, i, f;
      last = ts;
      ctx.clearRect(0, 0, W, H);
      for (i = 0; i < flakes.length; i++) {
        f = flakes[i];
        f.y += f.vy * dt;
        f.sway += 0.012 * dt;
        f.x += Math.sin(f.sway) * f.sw * 0.35 * dt;
        if (f.y > H + 6) { flakes[i] = make(false); continue; }
        if (f.x < -6) f.x = W + 6; else if (f.x > W + 6) f.x = -6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')';
        ctx.fill();
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = 'rgba(120,145,200,' + (f.a * 0.35).toFixed(2) + ')';
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; last = 0; cv.style.display = ''; raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); cv.style.display = 'none'; }

    doc.body.appendChild(cv);
    size();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(size, 200); });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) { running = false; cancelAnimationFrame(raf); } else if (api.on) start(); });
    var api = { on: false, start: function () { api.on = true; start(); }, stop: function () { api.on = false; stop(); } };
    return api;
  }

  /* ---------- go ---------- */
  function init() {
    root.classList.add('xmas');
    var st = doc.createElement('style');
    st.id = 'xm-holiday-css';
    st.appendChild(doc.createTextNode(css));
    (doc.head || root).appendChild(st);

    try { addLights(); } catch (e) {}
    try { decorateHero(); } catch (e) {}
    var btn = null;
    try { btn = addRibbon(); } catch (e) {}

    if (reduceMotion) return;
    var snow = null;
    try { snow = Snow(); } catch (e) {}
    if (!snow) { if (btn) btn.style.display = 'none'; return; }
    function label() { if (btn) btn.textContent = snow.on ? '❄ Turn snow off' : '❄ Let it snow'; }
    if (store(SNOW_KEY) !== 'off') snow.start();
    label();
    if (btn) btn.addEventListener('click', function () {
      if (snow.on) { snow.stop(); store(SNOW_KEY, 'off'); } else { snow.start(); store(SNOW_KEY, 'on'); }
      label();
    });
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
