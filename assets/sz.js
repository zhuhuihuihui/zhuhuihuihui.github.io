/* scottzhu.com shared layout. Runs once at the end of <body> on every app-site page and turns the flat
   single-column markup into designed sections: hero with phone shot, feature cards, fact tiles, FAQ accordion,
   CTA band, and a sticky app card on tool/article pages. Text is never changed, only wrapped; without JS the
   page still reads fine with sz.css alone. */
(function () {
  var b = document.body, main = document.querySelector('main');
  setTimeout(function () { document.documentElement.classList.remove('sz-wait'); }, 0);
  if (!b || !main || b.classList.contains('sz-blog') || main.dataset.szDone) return;
  main.dataset.szDone = '1';
  var app = b.getAttribute('data-app') || '';
  // sites on their own domain (e.g. www.blefinder.com) load this script from scottzhu.com: take icons from there too
  var base = document.currentScript ? new URL(document.currentScript.src).origin : '';
  var icon = app ? base + '/assets/icons/' + app + '.png' : '';
  var navEl = main.querySelector(':scope > nav');
  // mark the pill for the page we are on (links are ./, page.html or extensionless page)
  function norm(p) { return decodeURIComponent(p).replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '') || '/'; }
  if (navEl) {
    var here = norm(location.pathname), hit = null;
    navEl.querySelectorAll('a[href]').forEach(function (a) {
      a.removeAttribute('aria-current');
      var u = new URL(a.getAttribute('href'), location.href);
      if (u.origin === location.origin && norm(u.pathname) === here && !hit) hit = a;
    });
    if (hit) { hit.setAttribute('aria-current', 'page'); requestAnimationFrame(function () { if (navEl.scrollWidth > navEl.clientWidth) navEl.scrollLeft = hit.offsetLeft - 16; }); }
  }
  var appName = navEl && navEl.querySelector('a') ? navEl.querySelector('a').textContent.trim() : '';
  var store = main.querySelector('a[href*="apps.apple.com"]');
  var storeHref = store ? store.getAttribute('href') : '';
  var storeText = store ? store.textContent.trim() : '';

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  function img(src, cls, alt) { var i = new Image(); i.src = src; i.className = cls; i.alt = alt || ''; i.decoding = 'async'; i.onerror = function () { i.remove(); }; return i; }
  function storeBtn(cls) {
    var a = el('a', 'sz-store ' + (cls || '')); a.href = storeHref;
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.6 1.3-.1 1.7-.8 3.3-.8 1.5 0 1.9.8 3.3.8 1.4 0 2.2-1.2 3-2.5 1-1.4 1.3-2.8 1.4-2.9-.1 0-2.6-1-2.4-4.1zM13.9 5c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z"/></svg><span></span>';
    a.querySelector('span').textContent = storeText || 'App Store';
    return a;
  }

  // ---- split main's children into: nav, head (k, h1, intro), body nodes, cta, footer
  var kids = Array.prototype.slice.call(main.children);
  var footer = main.querySelector(':scope > footer');
  var h1 = main.querySelector(':scope > h1');
  if (!h1) return;
  var k = main.querySelector(':scope > .k');
  var isLanding = !!main.querySelector(':scope > #in-short, :scope > img.shot, :scope > img.plate');
  var head = [], rest = [], seenH1 = false, inHead = true;
  kids.forEach(function (n) {
    if (n === navEl || n === footer || n === k) return;
    if (n === h1) { seenH1 = true; return; }
    if (!seenH1) { rest.push(n); return; }
    if (inHead && (n.tagName === 'P' || n.id === 'in-short') && !n.classList.contains('cta') && !(isLanding && n.querySelector('img.shot'))) {
      if (!isLanding && head.length >= 2) inHead = false; else { head.push(n); return; }
    } else if (inHead && isLanding && n.classList && n.classList.contains('tryit')) { head.push(n); return; }
    inHead = false; rest.push(n);
  });

  var shell = el('div', 'sz-page' + (isLanding ? ' sz-landing' : ' sz-inner'));

  // ---- hero
  var hero = el('section', 'sz-hero'), hw = el('div', 'sz-hero-in'), copy = el('div', 'sz-hero-copy');
  if (navEl) hero.appendChild(navEl);
  if (icon) {
    var badge = el('div', 'sz-appid'); badge.appendChild(img(icon, 'sz-appicon', ''));
    if (appName) badge.appendChild(el('span', 'sz-appname')).textContent = appName;
    copy.appendChild(badge);
  }
  if (k) copy.appendChild(k);
  copy.appendChild(h1);
  var btnRow = null;
  head.forEach(function (n) {
    if (n.querySelector && n.querySelector('a.btn') && n.textContent.trim() === (n.querySelector('a.btn').textContent.trim())) {
      btnRow = el('div', 'sz-actions'); if (storeHref) btnRow.appendChild(storeBtn('sz-store-lg')); n.remove(); copy.appendChild(btnRow); return;
    }
    if (n.id === 'in-short') n.classList.add('sz-lede');
    copy.appendChild(n);
  });
  if (isLanding && !btnRow && storeHref) { btnRow = el('div', 'sz-actions'); btnRow.appendChild(storeBtn('sz-store-lg')); copy.appendChild(btnRow); }
  hw.appendChild(copy);
  var shot = null;
  rest = rest.filter(function (n) {
    if (!shot && n.matches && (n.matches('img.shot, img.plate') || (n.tagName === 'P' && n.children.length === 1 && n.querySelector('img.shot, img.plate')))) { shot = n.matches('img.shot, img.plate') ? n : n.querySelector('img.shot, img.plate'); if (n !== shot) n.remove(); return false; }
    return true;
  });
  if (isLanding && shot) {
    var phone = el('div', shot.classList.contains('plate') ? 'sz-plateframe' : 'sz-phone'); shot.removeAttribute('width'); shot.removeAttribute('height'); phone.appendChild(shot);
    var art = el('div', 'sz-hero-art'); art.appendChild(el('div', 'sz-glow')); art.appendChild(phone); hw.appendChild(art);
  }
  hero.appendChild(hw); shell.appendChild(hero);

  // ---- body sections: group by h2
  var groups = [], cur = { h: null, nodes: [] };
  rest.forEach(function (n) {
    if (n.tagName === 'H2') { if (cur.h || cur.nodes.length) groups.push(cur); cur = { h: n, nodes: [] }; }
    else cur.nodes.push(n);
  });
  if (cur.h || cur.nodes.length) groups.push(cur);

  var faqQs = [];
  document.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
    try { var j = JSON.parse(s.textContent); (Array.isArray(j) ? j : [j]).forEach(function (o) { if (o['@type'] === 'FAQPage') (o.mainEntity || []).forEach(function (q) { faqQs.push((q.name || '').trim()); }); }); } catch (e) {}
  });
  function isFaq(g) {
    var h3s = g.nodes.filter(function (n) { return n.tagName === 'H3'; });
    if (h3s.length < 2) return false;
    var hit = h3s.filter(function (h) { return faqQs.indexOf(h.textContent.trim()) >= 0; }).length;
    return hit >= Math.ceil(h3s.length / 2);
  }
  function isFacts(g) { return g.h && g.h.id === 'key-facts'; }
  function isCompare(g) { return g.h && g.h.id === 'compare'; }
  function isTool(g) { return g.nodes.some(function (n) { return n.classList && (n.classList.contains('tool') || (n.querySelector && n.querySelector('.tool'))); }); }

  var plain = groups.filter(function (g) { return g.h; });
  var cardPage = !isLanding && plain.length >= 4 && plain.every(function (g) { return g.nodes.length <= 3 && g.nodes.every(function (n) { return /^(P|UL|OL|H3)$/.test(n.tagName); }); });
  var body = el('div', 'sz-body'), col = el('div', 'sz-col');
  var featWrap = null;
  function flushFeat() { featWrap = null; }
  var ctaNodes = [];
  groups.forEach(function (g, gi) {
    // pull the closing CTA out of whatever group it is in
    g.nodes = g.nodes.filter(function (n) { if (n.classList && n.classList.contains('cta')) { ctaNodes.push(n); return false; } return true; });
    if (!g.h && !g.nodes.length) return;
    if (!g.h) { // content before the first h2 (tools, intro extras)
      var pre = el('div', 'sz-pre'); g.nodes.forEach(function (n) { pre.appendChild(n); }); col.appendChild(pre); return;
    }
    if (isFaq(g)) {
      flushFeat();
      var sec = el('section', 'sz-sec sz-faq'); sec.appendChild(g.h);
      var list = el('div', 'sz-faq-list'), d = null;
      g.nodes.forEach(function (n) {
        if (n.tagName === 'H3') { d = el('details', 'sz-q'); var s = el('summary'); s.appendChild(n); d.appendChild(s); list.appendChild(d); if (list.children.length === 1) d.open = true; }
        else if (d) { if (!d.querySelector('.sz-a')) d.appendChild(el('div', 'sz-a')); d.querySelector('.sz-a').appendChild(n); }
        else sec.appendChild(n);
      });
      sec.appendChild(list); col.appendChild(sec); return;
    }
    if (isFacts(g)) {
      flushFeat();
      var fs = el('section', 'sz-sec sz-factsec'); fs.appendChild(g.h);
      g.nodes.forEach(function (n) {
        if (n.tagName === 'TABLE' && !n.tHead) {
          var grid = el('dl', 'sz-facts');
          n.querySelectorAll('tr').forEach(function (tr) {
            var th = tr.querySelector('th'), td = tr.querySelector('td'); if (!th || !td) return;
            var t = el('div', 'sz-fact'), dt = el('dt'), dd = el('dd'); dt.innerHTML = th.innerHTML; dd.innerHTML = td.innerHTML;
            t.appendChild(dt); t.appendChild(dd); grid.appendChild(t);
          });
          fs.appendChild(grid); n.remove();
        } else fs.appendChild(n);
      });
      col.appendChild(fs); return;
    }
    var simple = (isLanding || cardPage) && !isCompare(g) && !isTool(g) && g.nodes.every(function (n) { return /^(P|UL|OL)$/.test(n.tagName); }) && g.nodes.length <= 3;
    if (simple) {
      if (!featWrap) { var fsec = el('section', 'sz-sec sz-featsec'); featWrap = el('div', 'sz-feats'); fsec.appendChild(featWrap); col.appendChild(fsec); }
      var card = el('article', 'sz-feat'); var num = el('span', 'sz-feat-n'); num.textContent = String(featWrap.children.length + 1).padStart(2, '0');
      card.appendChild(num); card.appendChild(g.h); g.nodes.forEach(function (n) { card.appendChild(n); }); featWrap.appendChild(card); return;
    }
    flushFeat();
    var s2 = el('section', 'sz-sec' + (isCompare(g) ? ' sz-compare' : '') + (isTool(g) ? ' sz-toolsec' : ''));
    s2.appendChild(g.h); g.nodes.forEach(function (n) { if (n.tagName === 'TABLE') { var w = el('div', 'sz-tablewrap'); w.appendChild(n); s2.appendChild(w); } else s2.appendChild(n); });
    col.appendChild(s2);
  });
  // a landing page's feature grid reads better with an even count
  col.querySelectorAll('.sz-feats').forEach(function (f) { if (f.children.length % 2 === 1 && f.children.length > 1) f.lastElementChild.classList.add('sz-feat-wide'); });

  body.appendChild(col);
  if (!isLanding && storeHref && icon) {
    var aside = el('aside', 'sz-side'), sc = el('div', 'sz-sidecard');
    sc.appendChild(img(icon, 'sz-sideicon', ''));
    if (appName) sc.appendChild(el('strong', 'sz-sidename')).textContent = appName;
    var meta = document.querySelector('meta[name="description"]');
    sc.appendChild(storeBtn('sz-store-sm'));
    aside.appendChild(sc); body.appendChild(aside); body.classList.add('sz-has-side');
  }
  if (cardPage) shell.classList.add('sz-cards');
  shell.appendChild(body);

  // ---- CTA band
  if (ctaNodes.length && storeHref) {
    var band = el('section', 'sz-band'), bi = el('div', 'sz-band-in');
    if (icon) bi.appendChild(img(icon, 'sz-bandicon', ''));
    var bt = el('div', 'sz-band-copy');
    if (appName) bt.appendChild(el('strong', 'sz-band-name')).textContent = appName;
    var txt = ctaNodes.map(function (n) { return n.textContent.trim(); }).join(' ').replace(storeText, '').trim();
    if (txt) bt.appendChild(el('p', '')).textContent = txt;
    bi.appendChild(bt); bi.appendChild(storeBtn('sz-store-lg sz-store-inv'));
    band.appendChild(bi); shell.appendChild(band);
    ctaNodes.forEach(function (n) { n.remove(); });
  } else ctaNodes.forEach(function (n) { shell.appendChild(n); });

  if (footer) shell.appendChild(footer);
  main.innerHTML = ''; main.appendChild(shell);
  b.classList.add('sz-js');
  document.documentElement.classList.remove('sz-wait');
})();
