/* Sina Language Academy: keep the site nav usable on a phone.
   On narrow screens the pill row is one line high and scrolls sideways (see site.css),
   so bring the page's own pill into view on load instead of leaving it off-screen. */
(function () {
    'use strict';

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
