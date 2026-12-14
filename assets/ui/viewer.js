/* In-house photo viewer. Every image inside a [data-viewer] element opens in it, in order:
 *   <div data-viewer data-viewer-label="View photos"> … <img src alt> … </div>
 * An image may name a larger file with data-full. One class with connect() and disconnect(): a Stimulus controller unchanged. */
(function () {
    var box, img, cap, count, set = [], at = 0, back = null;

    function build() {
        box = document.createElement('div');
        box.className = 'ui-viewer';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.setAttribute('aria-label', 'Photographs');
        box.innerHTML = '<button type="button" class="ui-viewer-x" aria-label="Close"></button><button type="button" class="ui-viewer-p" aria-label="Previous photograph"></button>' +
            '<figure><img alt=""></figure><button type="button" class="ui-viewer-n" aria-label="Next photograph"></button><div class="ui-viewer-cap"><b></b><span></span></div>';
        document.body.appendChild(box);
        img = box.querySelector('img');
        cap = box.querySelector('.ui-viewer-cap b');
        count = box.querySelector('.ui-viewer-cap span');
        box.querySelector('.ui-viewer-x').addEventListener('click', close);
        box.querySelector('.ui-viewer-p').addEventListener('click', function () { go(at - 1); });
        box.querySelector('.ui-viewer-n').addEventListener('click', function () { go(at + 1); });
        box.addEventListener('click', function (e) { if (e.target === box || e.target.tagName === 'FIGURE') { close(); } });
        img.addEventListener('load', function () { img.classList.add('ui-in'); });
        var x0 = null;
        box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, {passive: true});
        box.addEventListener('touchend', function (e) {
            var dx = e.changedTouches[0].clientX - x0;
            if (Math.abs(dx) > 50) { go(at + (dx < 0 ? 1 : -1)); }
        });
        document.addEventListener('keydown', function (e) {
            if (!box.classList.contains('ui-on')) { return; }
            if (e.key === 'Escape') { close(); } else if (e.key === 'ArrowRight') { go(at + 1); } else if (e.key === 'ArrowLeft') { go(at - 1); }
        });
    }

    function go(i) {
        at = (i + set.length) % set.length;
        var item = set[at];
        img.classList.remove('ui-in');
        setTimeout(function () {
            img.src = item.getAttribute('data-full') || item.currentSrc || item.src;
            img.alt = item.alt;
            if (img.complete) { img.classList.add('ui-in'); }
        }, box.classList.contains('ui-on') && img.src ? 160 : 0);
        cap.textContent = item.alt;
        count.textContent = (at + 1) + ' / ' + set.length;
        var many = set.length > 1;
        box.querySelector('.ui-viewer-p').hidden = !many;
        box.querySelector('.ui-viewer-n').hidden = !many;
    }

    function open(items, i, from) {
        if (!box) { build(); }
        set = items;
        back = from;
        go(i);
        box.classList.add('ui-on');
        document.documentElement.style.overflow = 'hidden';
        box.querySelector('.ui-viewer-x').focus();
    }

    function close() {
        box.classList.remove('ui-on');
        document.documentElement.style.overflow = '';
        if (back) { back.focus(); }
    }

    function Viewer(root) { this.root = root; }
    Viewer.prototype.connect = function () {
        var root = this.root, items = Array.prototype.slice.call(root.querySelectorAll('img'));
        items.forEach(function (image, i) {
            var hit = image.parentNode;
            hit.setAttribute('data-view', '');
            hit.setAttribute('role', 'button');
            hit.tabIndex = 0;
            hit.setAttribute('aria-label', 'Open photograph: ' + image.alt);
            hit.addEventListener('click', function () { open(items, i, hit); });
            hit.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(items, i, hit); } });
        });
        var label = root.getAttribute('data-viewer-label');
        if (label && items.length) {
            var all = document.createElement('button');
            all.type = 'button';
            all.className = 'ui-view-all';
            all.textContent = label + ' · ' + items.length;
            all.addEventListener('click', function (e) { e.stopPropagation(); open(items, 0, all); });
            items[0].parentNode.appendChild(all);
        }
    };

    function start(root) {
        Array.prototype.forEach.call((root || document).querySelectorAll('[data-viewer]'), function (n) { new Viewer(n).connect(); });
    }

    window.UiViewer = {Viewer: Viewer, start: start};
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', function () { start(); }); } else { start(); }
})();
