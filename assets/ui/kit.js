/* In-house behaviours, each driven by a data attribute and none tied to a brand:
 *   <details>                      opens and closes with a slide
 *   [data-openall]                 opens or closes every <details> in its .anchor
 *   [data-tabs] [data-tab] [data-panel]   a tab set
 *   [data-stepper] [data-dec] [data-inc] <output>   a count; fires "step" with {key, value}
 *   [data-next] [data-contact]     reveals the rest of a form
 *   [data-sort="#list"] [data-by]  sorts a list by a data attribute
 *   [data-spy] .spy-now .spy-links marks the link of the section in view; on a phone the list folds behind .spy-now
 * UiKit.show(el, on) and UiKit.fold(details, open) are there for a site's own scripts. */
(function () {
    function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function slide(el, open, done) {
        if (still || !el.animate) { if (done) { done(); } return; }
        var h = el.scrollHeight + 'px';
        el.style.overflow = 'hidden';
        el.animate([{height: open ? '0px' : h, opacity: open ? 0 : 1}, {height: open ? h : '0px', opacity: open ? 1 : 0}],
            {duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)'}).onfinish = function () {
            el.style.overflow = '';
            if (done) { done(); }
        };
    }

    function show(el, on) {
        if (el.hidden !== on) { return; }
        if (on) { el.hidden = false; slide(el, true); } else { slide(el, false, function () { el.hidden = true; }); }
    }

    function fold(d, open) {
        var body = d.querySelector('summary').nextElementSibling;
        if (d.open === open || !body) { return; }
        if (open) { d.open = true; slide(body, true); } else { slide(body, false, function () { d.open = false; }); }
    }

    all('details').forEach(function (d) {
        d.querySelector('summary').addEventListener('click', function (e) {
            e.preventDefault();
            fold(d, !d.open);
        });
    });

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

    all('[data-stepper]').forEach(function (st) {
        var out = st.querySelector('output'), min = +st.getAttribute('data-min'), dec = st.querySelector('[data-dec]');
        function set(v) {
            v = Math.max(min, Math.min(12, v));
            out.textContent = v;
            dec.disabled = v <= min;
            st.dispatchEvent(new CustomEvent('step', {bubbles: true, detail: {key: st.getAttribute('data-stepper'), value: v}}));
        }
        dec.addEventListener('click', function () { set(+out.textContent - 1); });
        st.querySelector('[data-inc]').addEventListener('click', function () { set(+out.textContent + 1); });
        dec.disabled = +out.textContent <= min;
    });

    all('[data-next]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var box = btn.form.querySelector('[data-contact]');
            if (box.hidden) {
                show(box, true);
                btn.textContent = btn.getAttribute('data-then');
                box.querySelector('input').focus({preventScroll: true});
            }
        });
    });

    all('[data-openall]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var list = all('details', btn.closest('.anchor')), open = list.some(function (d) { return !d.open; });
            list.forEach(function (d) { fold(d, open); });
            btn.textContent = btn.getAttribute(open ? 'data-close' : 'data-open');
        });
    });

    all('[data-sort]').forEach(function (bar) {
        var box = document.querySelector(bar.getAttribute('data-sort'));
        all('button', bar).forEach(function (btn) {
            btn.addEventListener('click', function () {
                var by = btn.getAttribute('data-by'), down = by.charAt(0) === '-', key = 'data-' + by.replace('-', '');
                all('button', bar).forEach(function (b) { b.classList.toggle('on', b === btn); });
                all(':scope > *', box).sort(function (a, b) { return (down ? -1 : 1) * (a.getAttribute(key) - b.getAttribute(key)); }).forEach(function (el) { box.appendChild(el); });
            });
        });
    });

    all('[data-spy]').forEach(function (nav) {
        var links = all('a', nav), targets = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
        var now = nav.querySelector('.spy-now'), label = now && now.querySelector('b');
        function mark() {
            var at = 0, line = nav.getBoundingClientRect().bottom + 40;
            targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top < line) { at = i; } });
            links.forEach(function (a, i) { if (i === at) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); } });
            if (label) { label.textContent = links[at].textContent; }
        }
        function fold(open) {
            nav.classList.toggle('open', open);
            now.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
        if (now) {
            now.addEventListener('click', function () { fold(!nav.classList.contains('open')); });
            links.forEach(function (a) { a.addEventListener('click', function () { fold(false); }); });
            document.addEventListener('pointerdown', function (e) { if (!nav.contains(e.target)) { fold(false); } });
        }
        window.addEventListener('scroll', mark, {passive: true});
        mark();
    });

    window.UiKit = {show: show, fold: fold, slide: slide};
})();
