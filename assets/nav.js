/* Sina Language Academy: keep the site nav usable on a phone.
   On narrow screens the pill row is one line high and scrolls sideways (see site.css),
   so bring the page's own pill into view on load instead of leaving it off-screen. */
(function () {
    'use strict';

    function revealActive() {
        var nav = document.querySelector('.ph-nav');
        if (!nav) return;
        var on = nav.querySelector('a[aria-current="page"]');
        if (!on) return;
        if (nav.scrollWidth <= nav.clientWidth + 1) return; /* the row fits: nothing to scroll */
        var target = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
        nav.scrollLeft = target > 0 ? target : 0;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', revealActive);
    } else {
        revealActive();
    }
})();
