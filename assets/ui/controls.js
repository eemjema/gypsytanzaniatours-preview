/* In-house form controls. Each one enhances a native field and keeps it as the value the form submits:
 *   <select data-ui>            a dropdown (a listbox with keyboard and type-ahead)
 *   <input type="date" data-ui> a date picker (data-min="today" or a date, data-week-start="1", data-placeholder)
 * Written as two small classes with connect() and disconnect(), so each becomes a Stimulus controller unchanged. */
(function () {
    var open = null;

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) { n.className = cls; }
        if (text != null) { n.textContent = text; }
        return n;
    }

    function shell(native, button) {
        var field = el('div', 'ui-field'), pop = el('div', 'ui-pop');
        native.parentNode.insertBefore(field, native);
        field.appendChild(native);
        field.appendChild(button);
        field.appendChild(pop);
        native.classList.add('ui-native');
        native.tabIndex = -1;
        native.addEventListener('focus', function () { button.focus(); });
        return {field: field, pop: pop};
    }

    function show(ctl) {
        if (open && open !== ctl) { hide(open); }
        open = ctl;
        var room = window.innerHeight - ctl.field.getBoundingClientRect().bottom;
        ctl.field.classList.toggle('ui-up', room < ctl.pop.offsetHeight + 16 && ctl.field.getBoundingClientRect().top > ctl.pop.offsetHeight + 16);
        ctl.field.classList.add('ui-open');
        ctl.button.setAttribute('aria-expanded', 'true');
    }

    function hide(ctl) {
        ctl.field.classList.remove('ui-open');
        ctl.button.setAttribute('aria-expanded', 'false');
        if (open === ctl) { open = null; }
    }

    document.addEventListener('pointerdown', function (e) { if (open && !open.field.contains(e.target)) { hide(open); } });

    function Dropdown(native) { this.native = native; }
    Dropdown.prototype.connect = function () {
        var self = this, native = this.native;
        this.button = el('button', 'ui-btn');
        this.button.type = 'button';
        this.button.setAttribute('aria-haspopup', 'listbox');
        this.button.setAttribute('aria-expanded', 'false');
        this.value = el('span', 'ui-val');
        this.button.appendChild(this.value);
        this.button.appendChild(el('i', 'ui-caret'));
        var parts = shell(native, this.button);
        this.field = parts.field;
        this.pop = parts.pop;
        this.list = el('div', 'ui-list');
        this.list.setAttribute('role', 'listbox');
        this.pop.appendChild(this.list);
        this.options = Array.prototype.map.call(native.options, function (o, i) {
            var item = el('div', 'ui-opt', o.textContent);
            item.setAttribute('role', 'option');
            item.addEventListener('pointerenter', function () { self.mark(i); });
            item.addEventListener('click', function (e) { e.preventDefault(); self.choose(i); });
            self.list.appendChild(item);
            return item;
        });
        this.active = native.selectedIndex;
        this.typed = '';
        this.button.addEventListener('click', function (e) { e.preventDefault(); self.field.classList.contains('ui-open') ? hide(self) : self.open(); });
        this.button.addEventListener('keydown', function (e) { self.key(e); });
        native.addEventListener('change', function () { self.draw(); });
        this.draw();
    };
    Dropdown.prototype.disconnect = function () {
        this.field.parentNode.insertBefore(this.native, this.field);
        this.field.remove();
        this.native.classList.remove('ui-native');
    };
    Dropdown.prototype.draw = function () {
        var at = this.native.selectedIndex;
        this.value.textContent = this.native.options[at] ? this.native.options[at].textContent : '';
        this.options.forEach(function (o, i) { o.setAttribute('aria-selected', i === at ? 'true' : 'false'); });
    };
    Dropdown.prototype.mark = function (i) {
        this.active = Math.max(0, Math.min(this.options.length - 1, i));
        var at = this.active;
        this.options.forEach(function (o, n) { o.classList.toggle('ui-active', n === at); });
        this.options[at].scrollIntoView({block: 'nearest'});
    };
    Dropdown.prototype.open = function () { show(this); this.mark(this.native.selectedIndex); };
    Dropdown.prototype.choose = function (i) {
        this.native.selectedIndex = i;
        this.native.dispatchEvent(new Event('change', {bubbles: true}));
        hide(this);
        this.button.focus();
    };
    Dropdown.prototype.key = function (e) {
        var isOpen = this.field.classList.contains('ui-open'), self = this;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!isOpen) { this.open(); } else { this.mark(this.active + (e.key === 'ArrowDown' ? 1 : -1)); }
        } else if (e.key === 'Home' || e.key === 'End') {
            e.preventDefault();
            this.mark(e.key === 'Home' ? 0 : this.options.length - 1);
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (isOpen) { this.choose(this.active); } else { this.open(); }
        } else if (e.key === 'Escape' || e.key === 'Tab') {
            if (isOpen) { hide(this); }
        } else if (e.key.length === 1) {
            this.typed += e.key.toLowerCase();
            clearTimeout(this.timer);
            this.timer = setTimeout(function () { self.typed = ''; }, 600);
            var hit = this.options.findIndex(function (o) { return o.textContent.toLowerCase().indexOf(self.typed) === 0; });
            if (hit > -1) { if (isOpen) { this.mark(hit); } else { this.native.selectedIndex = hit; this.native.dispatchEvent(new Event('change', {bubbles: true})); } }
        }
    };

    function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function day(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

    function DatePicker(native) { this.native = native; }
    DatePicker.prototype.connect = function () {
        var self = this, native = this.native, lang = native.getAttribute('data-locale') || document.documentElement.lang || 'en';
        if (lang === 'en') { lang = 'en-GB'; }
        this.lang = lang;
        this.start = +(native.getAttribute('data-week-start') || 1);
        var min = native.getAttribute('data-min') || native.min || 'today';
        this.min = min === 'none' ? null : day(min === 'today' ? new Date() : new Date(min + 'T00:00'));
        this.picked = native.value ? new Date(native.value + 'T00:00') : null;
        this.view = day(this.picked || this.min || new Date());
        this.view.setDate(1);
        this.button = el('button', 'ui-btn');
        this.button.type = 'button';
        this.button.setAttribute('aria-haspopup', 'dialog');
        this.button.setAttribute('aria-expanded', 'false');
        this.value = el('span', 'ui-val');
        this.button.appendChild(this.value);
        this.button.insertAdjacentHTML('beforeend', '<svg class="ui-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
            '<rect x="1.7" y="2.7" width="12.6" height="11.6" rx="2.2"/><path d="M1.7 6.4h12.6M5 1v3M11 1v3"/></svg>');
        native.type = 'hidden';
        var parts = shell(native, this.button);
        this.field = parts.field;
        this.pop = parts.pop;
        this.pop.classList.add('ui-cal');
        this.pop.setAttribute('role', 'dialog');
        var head = el('div', 'ui-cal-h');
        this.prev = el('button', 'ui-nav ui-prev');
        this.next = el('button', 'ui-nav ui-next');
        this.title = el('b');
        [this.prev, this.next].forEach(function (b, i) {
            b.type = 'button';
            b.setAttribute('aria-label', i ? 'Next month' : 'Previous month');
            b.addEventListener('click', function (e) { e.preventDefault(); self.move(i ? 1 : -1); });
        });
        head.appendChild(this.prev); head.appendChild(this.title); head.appendChild(this.next);
        var dow = el('div', 'ui-dow');
        for (var i = 0; i < 7; i++) { dow.appendChild(el('span', '', new Date(2024, 0, this.start + i).toLocaleDateString(lang, {weekday: 'short'}).slice(0, 2))); }
        this.days = el('div', 'ui-days');
        this.pop.appendChild(head); this.pop.appendChild(dow); this.pop.appendChild(this.days);
        this.button.addEventListener('click', function (e) { e.preventDefault(); self.field.classList.contains('ui-open') ? hide(self) : (self.draw(), show(self)); });
        this.field.addEventListener('keydown', function (e) { self.key(e); });
        this.label();
        this.draw();
    };
    DatePicker.prototype.label = function () {
        var empty = !this.picked;
        this.value.classList.toggle('ui-empty', empty);
        this.value.textContent = empty ? (this.native.getAttribute('data-placeholder') || 'Choose a date')
            : this.picked.toLocaleDateString(this.lang, {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'});
    };
    DatePicker.prototype.move = function (by) {
        this.view.setMonth(this.view.getMonth() + by);
        this.draw();
        this.days.classList.remove('ui-swap');
        void this.days.offsetWidth;
        this.days.classList.add('ui-swap');
    };
    DatePicker.prototype.draw = function () {
        var self = this, y = this.view.getFullYear(), m = this.view.getMonth(), today = day(new Date()), lead = (new Date(y, m, 1).getDay() - this.start + 7) % 7;
        this.title.textContent = this.view.toLocaleDateString(this.lang, {month: 'long', year: 'numeric'});
        this.prev.disabled = !!this.min && new Date(y, m, 0) < this.min;
        this.days.textContent = '';
        for (var i = 0; i < lead; i++) { this.days.appendChild(el('span')); }
        for (var n = 1, last = new Date(y, m + 1, 0).getDate(); n <= last; n++) {
            (function (date) {
                var b = el('button', 'ui-day', date.getDate());
                b.type = 'button';
                b.disabled = !!self.min && date < self.min;
                if (+date === +today) { b.classList.add('ui-today'); }
                if (self.picked && +date === +self.picked) { b.setAttribute('aria-selected', 'true'); }
                b.setAttribute('aria-label', date.toLocaleDateString(self.lang, {day: 'numeric', month: 'long', year: 'numeric'}));
                b.addEventListener('click', function (e) { e.preventDefault(); self.choose(date); });
                self.days.appendChild(b);
            })(new Date(y, m, n));
        }
    };
    DatePicker.prototype.choose = function (date) {
        this.picked = date;
        this.native.value = iso(date);
        this.native.dispatchEvent(new Event('change', {bubbles: true}));
        this.label();
        this.draw();
        hide(this);
        this.button.focus();
    };
    DatePicker.prototype.key = function (e) {
        if (e.key === 'Escape') { hide(this); this.button.focus(); return; }
        var steps = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7}, at = document.activeElement;
        if (!(e.key in steps) || !at.classList.contains('ui-day')) { return; }
        e.preventDefault();
        var list = Array.prototype.slice.call(this.days.querySelectorAll('.ui-day')), to = list[list.indexOf(at) + steps[e.key]];
        if (to && !to.disabled) { to.focus(); }
    };
    DatePicker.prototype.disconnect = function () {
        this.native.type = 'date';
        this.field.parentNode.insertBefore(this.native, this.field);
        this.field.remove();
        this.native.classList.remove('ui-native');
    };

    function start(root) {
        Array.prototype.forEach.call((root || document).querySelectorAll('select[data-ui]:not(.ui-native)'), function (n) { new Dropdown(n).connect(); });
        Array.prototype.forEach.call((root || document).querySelectorAll('input[type=date][data-ui]'), function (n) { new DatePicker(n).connect(); });
    }

    window.UiControls = {Dropdown: Dropdown, DatePicker: DatePicker, start: start};
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', function () { start(); }); } else { start(); }
})();
