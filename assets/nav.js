/* Sina Language Academy: keep the site nav usable on a phone.
   On narrow screens the pill row is one line high and scrolls sideways (see site.css),
   so bring the page's own pill into view on load instead of leaving it off-screen. */
(function () {
    'use strict';

    /* The stage register for a page that does not declare one. The shell reads it
       for the card radius and depth, so a Primary 4 unit page is not dressed as a
       Primary 1 one. Nothing else on the page depends on it. */
    (function () {
        var b = document.body;
        if (!b || b.getAttribute('data-stage')) return;
        var p = location.pathname, m, st = 'brand';
        if (/(^|\/)kg[12]\//.test(p)) st = 'kg';
        else if ((m = p.match(/\/primary-([1-6])\//))) st = (+m[1] <= 3) ? 'primary-lower' : 'primary-upper';
        else if (/\/prep-[1-3]\//.test(p)) st = 'prep';
        else if (/\/courses\/phonics\//.test(p)) st = 'kg';
        else if (/\/courses\/oxford-discover\//.test(p)) {
            m = p.match(/\/l([1-6])[-\/]/) || p.match(/level-([1-6])\.html/);
            st = m ? ((+m[1] <= 3) ? 'primary-lower' : 'primary-upper') : 'primary-lower';
        } else if (/\/courses\/(levels|grammar|og)\//.test(p)) st = 'adult';
        b.setAttribute('data-stage', st);
    })();

    function updateFades(nav) {
        var moreLeft = nav.scrollLeft > 4;
        var moreRight = nav.scrollLeft < nav.scrollWidth - nav.clientWidth - 4;
        nav.style.setProperty('--ph-nav-fade-l', moreLeft ? '24px' : '0px');
        nav.style.setProperty('--ph-nav-fade-r', moreRight ? '24px' : '0px');
    }

    function revealActive() {
        var nav = document.querySelector('.ph-nav');
        if (!nav) return;
        var on = nav.querySelector('a[aria-current="page"]');
        if (!on) {
            /* pages that do not mark a current pill (the phonics level pages) still
               have one that points at this page: use it so the row lands in the right place */
            var here = location.pathname;
            var links = nav.querySelectorAll('a[href]');
            for (var i = 0; i < links.length; i++) {
                if (links[i].pathname === here) { on = links[i]; break; }
            }
        }
        if (!on) return;
        if (nav.scrollWidth <= nav.clientWidth + 1) return; /* the row fits: nothing to scroll */
        var target = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
        nav.scrollLeft = target > 0 ? target : 0;
        updateFades(nav);
    }

    function watchFades() {
        var nav = document.querySelector('.ph-nav');
        if (!nav) return;
        updateFades(nav);
        nav.addEventListener('scroll', function () { updateFades(nav); }, { passive: true });
    }

    function start() {
        revealActive();
        watchFades();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
