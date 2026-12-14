/* DESIGNER BAR: designer furniture, not the product.
 *
 * A 28px bar injected at the top of every Home direction: back to the compare page, quick jumps between
 * the ten directions, the Screens viewer, and the review palette and type pair (assets/palettes.js). Nothing of it is written into a page's markup, so there is
 * nothing to strip when porting. Inside the Screens viewer the frame is the product only.
 */
(function () {
    if (window.self !== window.top) { return; }
    var SRC = (document.currentScript && document.currentScript.src) || '';
    var HOME = [
        ['a-jua.html', 'A · Jua'],
        ['b-crew.html', 'B · Crew'],
        ['c-safari-on-safari.html', 'C · Safari on Safari'],
        ['d-kadi.html', 'D · Kadi'],
        ['e-moshi.html', 'E · Moshi'],
        ['f-picha.html', 'F · Picha'],
        ['g-milango.html', 'G · Milango'],
        ['h-wageni.html', 'H · Wageni'],
        ['i-bei.html', 'I · Bei'],
        ['j-msimu.html', 'J · Msimu'],
        ['k-combined-sun.html', 'K · Combined 1'],
        ['l-combined-photos.html', 'L · Combined 2']
    ];
    var SITE = [
        ['guide.html', 'Guide'],
        ['index.html', 'Home'],
        ['safaris.html', 'Safaris'],
        ['kilimanjaro.html', 'Kilimanjaro'],
        ['zanzibar.html', 'Zanzibar'],
        ['day-trips.html', 'Day trips'],
        ['trip-safari.html', 'A safari'],
        ['trip-kilimanjaro.html', 'A climb'],
        ['about.html', 'About'],
        ['contact.html', 'Contact'],
        ['plan-my-trip.html', 'Plan my trip'],
        ['place.html', 'A place'],
        ['trip-day.html', 'A day trip'],
        ['sent.html', 'Sent'],
        ['reviews.html', 'Reviews'],
        ['terms.html', 'Terms'],
        ['404.html', '404']
    ];
    var css = '.gt-dbar{position:relative;z-index:1000;height:28px;display:flex;align-items:center;gap:14px;padding:0 14px;' +
        'background:#0f0f0e;color:#9b978d;font:10.5px/1 ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:.08em;' +
        'text-transform:uppercase;overflow-x:auto;scrollbar-width:none;white-space:nowrap}' +
        '.gt-dbar::-webkit-scrollbar{display:none}' +
        '.gt-dbar a{color:#9b978d;text-decoration:none}.gt-dbar a:hover{color:#f3efe6}' +
        '.gt-dbar .gt-b{color:#f3efe6;font-weight:600}.gt-dbar .gt-d{color:#f08a3c;border:1px dashed #f08a3c88;padding:3px 6px;border-radius:4px}' +
        '.gt-dbar .gt-on{color:#f3efe6;border-bottom:1px solid #f08a3c;padding-bottom:2px}.gt-dbar .gt-sp{flex:1}' +
        '.gt-sel{display:inline-flex;align-items:center;gap:6px}.gt-sel select{font:inherit;letter-spacing:.02em;text-transform:none;color:#f3efe6;' +
        'background:#1c1b19;border:1px solid #3a3833;border-radius:4px;padding:2px 4px;max-width:230px}' +
        '.gt-sel i{width:30px;height:10px;border-radius:2px;box-shadow:0 0 0 1px #3a3833}';

    function select(kind, label, list) {
        var cur = document.documentElement.getAttribute('data-' + kind) || 'default';
        return '<label class="gt-sel"><span>' + label + '</span><select data-kind="' + kind + '"><option value="default">Direction default</option>' +
            list.map(function (p) {
                return '<option value="' + p.key + '"' + (cur === p.key ? ' selected' : '') + '>' + p.name + ' · ' + p.source + '</option>';
            }).join('') + '</select>' + (kind === 'palette' ? '<i></i>' : '') + '</label>';
    }

    function swatch(bar) {
        var cur = document.documentElement.getAttribute('data-palette'), i = bar.querySelector('.gt-sel i');
        var p = (window.GT_PALETTES || []).filter(function (x) { return x.key === cur; })[0];
        i.style.display = p ? 'inline-block' : 'none';
        if (p) { i.style.background = 'linear-gradient(90deg,' + p.swatch[0] + ' 0 34%,' + p.swatch[1] + ' 34% 67%,' + p.swatch[2] + ' 67%)'; }
    }

    document.addEventListener('DOMContentLoaded', function () {
        var style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
        var root = SRC.replace(/assets\/designer\.js.*$/, '');
        var here = location.pathname.split('/').pop();
        var bar = document.createElement('div');
        bar.className = 'gt-dbar';
        if (/\/site\//.test(location.pathname)) {
            bar.innerHTML = '<a class="gt-b" href="' + root + 'index.html">← All designs</a><span class="gt-d">Chosen design</span>' +
                SITE.map(function (h) {
                    return '<a href="' + h[0] + '"' + (here === h[0] ? ' class="gt-on"' : '') + '>' + h[1] + '</a>';
                }).join('') + '<span class="gt-sp"></span><a href="' + root + 'screens.html?p=site/' + here + '">Screens</a>';
            document.body.insertBefore(bar, document.body.firstChild);
            return;
        }
        bar.innerHTML = '<a class="gt-b" href="' + root + 'index.html">← All ten designs</a><span class="gt-d">Review</span>' +
            HOME.map(function (h) {
                return '<a href="' + root + 'variants/home/' + h[0] + '"' + (here === h[0] ? ' class="gt-on"' : '') + ' title="' + h[1] + '">' + (here === h[0] ? h[1] : h[1].charAt(0)) + '</a>';
            }).join('') + '<a href="' + root + 'screens.html?p=variants/home/' + here + '">Screens</a><span class="gt-sp"></span>' +
            select('palette', 'Palette', window.GT_PALETTES || []) + select('font', 'Type', window.GT_FONTS || []);
        document.body.insertBefore(bar, document.body.firstChild);
        swatch(bar);
        Array.prototype.forEach.call(bar.querySelectorAll('select'), function (sel) {
            sel.addEventListener('change', function () {
                window.GT_set(sel.getAttribute('data-kind'), sel.value, true);
                swatch(bar);
            });
        });
    });
})();
