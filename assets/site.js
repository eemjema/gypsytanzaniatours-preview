/* Product behaviour shared by the Home directions: the phone menu, the reveal on scroll, tab sets, the trip builder. */
(function () {
    function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

    var burger = document.querySelector('.burger'), drawer = document.getElementById('drawer');
    if (burger && drawer) {
        var setMenu = function (open) {
            drawer.classList.toggle('open', open);
            burger.setAttribute('aria-expanded', open ? 'true' : 'false');
            document.documentElement.style.overflow = open ? 'hidden' : '';
        };
        burger.addEventListener('click', function () { setMenu(!drawer.classList.contains('open')); });
        all('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
        window.addEventListener('resize', function () { if (window.innerWidth > 1080) { setMenu(false); } });
    }

    var items = all('.rv');
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
            });
        }, {rootMargin: '0px 0px -6% 0px'});
        items.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });
    } else {
        items.forEach(function (el) { el.classList.add('in'); });
    }

    all('[data-tabs]').forEach(function (set) {
        var tabs = all('[data-tab]', set), panels = all('[data-panel]', set);
        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                tabs.forEach(function (t) { t.classList.toggle('on', t === tab); t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
                panels.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === tab.getAttribute('data-tab')); });
                set.setAttribute('data-on', tab.getAttribute('data-tab'));
            });
        });
    });

    all('[data-chain]').forEach(function (chain) {
        var legs = all('[data-leg]', chain), line = chain.querySelector('[data-chain-line]'), sum = chain.querySelector('[data-chain-sum]');
        function draw() {
            var on = legs.filter(function (l) { return l.classList.contains('on'); });
            if (!on.length) {
                line.textContent = 'Choose a first leg';
                sum.textContent = 'Kilimanjaro, a safari, Zanzibar or a day trip';
                return;
            }
            var days = 0, price = 0, extra = [];
            on.forEach(function (l) {
                days += +l.getAttribute('data-days');
                var p = +l.getAttribute('data-price');
                if (p) { price += p; } else { extra.push(l.getAttribute('data-name')); }
            });
            line.innerHTML = on.map(function (l) { return l.getAttribute('data-name'); }).join('<em>on</em>');
            sum.textContent = 'From ' + days + (days === 1 ? ' day' : ' days') +
                (price ? ' · from $' + price.toLocaleString('en-US') + ' per person' : '') +
                (extra.length ? (price ? ' + ' : ' · ') + extra.join(' and ') + ' on request' : '');
        }
        legs.forEach(function (l) {
            l.addEventListener('click', function () {
                l.classList.toggle('on');
                l.setAttribute('aria-pressed', l.classList.contains('on') ? 'true' : 'false');
                draw();
            });
        });
        draw();
    });
})();
