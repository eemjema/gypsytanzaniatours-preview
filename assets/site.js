/* This site's own behaviour: the phone menu, the reveal on scroll, the trip price, the trip builder. Reusable behaviour is in assets/ui/. */
(function () {
    function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
    var show = window.UiKit.show;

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

    all('[data-trip]').forEach(function (trip) {
        var prices = JSON.parse(trip.getAttribute('data-prices')), keys = Object.keys(prices), state = {pkg: keys[0], adults: 2, children: 0};
        var scope = [trip].concat(all('.mbar'));
        function usd(n) { return '$' + n.toLocaleString('en-US'); }
        function put(name, text) { scope.forEach(function (root) { all('[data-out="' + name + '"]', root).forEach(function (el) { el.textContent = text; }); }); }
        function draw() {
            var p = prices[state.pkg], size = Math.min(state.adults, 6), pp = p.pp[size - 1];
            put('pp', usd(pp));
            put('total', usd(pp * state.adults));
            put('who', state.adults + (state.adults === 1 ? ' adult' : ' adults'));
            put('name', p.name);
            put('line', p.line);
            all('[data-out="kids"]', trip).forEach(function (el) { show(el, !!state.children); });
            all('[data-pkg]', trip).forEach(function (el) { el.hidden = el.getAttribute('data-pkg') !== state.pkg; });
            all('[data-pick]', trip).forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-pick') === state.pkg); });
            all('[data-size-on]', trip).forEach(function (el) { el.setAttribute('data-size-on', size); });
            all('input[name=pkg]', trip).forEach(function (el) { el.checked = el.value === state.pkg; });
        }
        trip.addEventListener('step', function (e) { state[e.detail.key] = e.detail.value; draw(); });
        all('input[name=pkg]', trip).forEach(function (el) { el.addEventListener('change', function () { state.pkg = el.value; draw(); }); });
        all('[data-pick]', trip).forEach(function (el) { el.addEventListener('click', function () { state.pkg = el.getAttribute('data-pick'); draw(); }); });
        draw();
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
