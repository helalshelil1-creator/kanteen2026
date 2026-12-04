/* Centers leftover cards in the last row of equal-width card grids (visual only, uses CSS translate) */
(function () {
    function run() {
        var rtl = getComputedStyle(document.documentElement).direction === 'rtl';
        document.querySelectorAll('body *').forEach(function (g) {
            if (g.children.length < 3 || g.children.length > 80) return;
            var cs = getComputedStyle(g);
            if (cs.display !== 'grid') return;
            var kids = Array.prototype.filter.call(g.children, function (c) {
                var s = getComputedStyle(c); return s.display !== 'none' && s.position !== 'absolute' && s.position !== 'fixed';
            });
            kids.forEach(function (c) { if (c.dataset.coShift) { c.style.translate = ''; delete c.dataset.coShift; } });
            var cols = cs.gridTemplateColumns.split(' ').filter(function (x) { return x && x !== 'none'; }).length;
            if (cols < 2 || kids.length < 3) return;
            var ok = true, w0 = kids[0].getBoundingClientRect().width;
            kids.forEach(function (c) {
                var s = getComputedStyle(c);
                if ((s.gridColumnStart + s.gridColumnEnd).indexOf('span') > -1 || Math.abs(c.getBoundingClientRect().width - w0) > 3) ok = false;
            });
            if (!ok) return;
            var r = kids.length % cols;
            if (!r) return;
            var gap = parseFloat(cs.columnGap) || 0;
            var shift = (cols - r) / 2 * (w0 + gap) * (rtl ? -1 : 1);
            kids.slice(kids.length - r).forEach(function (c) { c.style.translate = shift + 'px 0'; c.dataset.coShift = '1'; });
        });
    }
    var t;
    function later() { clearTimeout(t); t = setTimeout(run, 150); }
    window.addEventListener('resize', later);
    window.addEventListener('load', later);
    if (document.readyState !== 'loading') later(); else document.addEventListener('DOMContentLoaded', later);
    new MutationObserver(function (m) {
        if (m.every(function (x) { return x.type === 'attributes'; })) return;
        later();
    }).observe(document.documentElement, { childList: true, subtree: true });
})();

/* Start loading lazy images well before they scroll into view (no empty image areas on fast scroll) */
(function () {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.loading = 'eager'; io.unobserve(e.target); } });
    }, { rootMargin: '2500px 0px' });
    function scan() { document.querySelectorAll('img[loading="lazy"]').forEach(function (i) { io.observe(i); }); }
    if (document.readyState !== 'loading') scan(); else document.addEventListener('DOMContentLoaded', scan);
    new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
})();
