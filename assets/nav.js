/* Sina Language Academy: keep the site nav usable on a phone.
   On narrow screens the pill row is one line high and scrolls sideways (see site.css),
   so bring the page's own pill into view on load instead of leaving it off-screen. */
(function () {
    'use strict';

    function updateFades(nav) {
        var moreLeft = nav.scrollLeft > 4;
        var moreRight = nav.scrollLeft < nav.scrollWidth - nav.clientWidth - 4;
        nav.style.setProperty('--ph-nav-fade-l', moreLeft ? '18px' : '0px');
        nav.style.setProperty('--ph-nav-fade-r', moreRight ? '18px' : '0px');
    }

    function revealActive() {
        var nav = document.querySelector('.ph-nav');
        if (!nav) return;
        var on = nav.querySelector('a[aria-current="page"]');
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
