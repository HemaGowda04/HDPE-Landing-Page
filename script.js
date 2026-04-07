/**
 * script.js — Mangalam HDPE Pipes
 *
 * Handles:
 *  1. Sticky header (appear on scroll down past hero, hide on scroll up)
 *  2. Hamburger / mobile nav toggle
 *  3. Hero image carousel with thumbnail sync
 *  4. Carousel image zoom on hover (lens + preview panel)
 *  5. Applications industry carousel (arrows)
 *  6. FAQ accordion
 *  7. Manufacturing process tabs
 *  8. Testimonials auto-sliding carousel with dots
 */

(function () {
  'use strict';

  /* ================================================================
     UTILITY
  ================================================================ */
  /** Returns the first element matching selector, or null */
  function $(selector, context) {
    return (context || document).querySelector(selector);
  }
  /** Returns all elements matching selector as an Array */
  function $$(selector, context) {
    return Array.from((context || document).querySelectorAll(selector));
  }

  /* ================================================================
     1. STICKY HEADER
     — Appears when user scrolls past the main nav (first fold)
     — Disappears when user scrolls back up to the top
     FIX: threshold must be calculated after layout, not at parse time.
          Also use mainNav's offsetTop + offsetHeight (not getBoundingClientRect
          which is 0 before scroll).
  ================================================================ */
  (function initStickyHeader() {
    var stickyHeader = $('#stickyHeader');
    var mainNav      = $('#mainNav');
    if (!stickyHeader || !mainNav) return;

    var lastScrollY = window.scrollY || 0;

    /** Bottom edge of mainNav relative to document top */
    function getThreshold() {
      return mainNav.offsetTop + mainNav.offsetHeight;
    }

    function onScroll() {
      var currentY  = window.scrollY || 0;
      var threshold = getThreshold();

      if (currentY > threshold) {
        // Past the nav — show sticky header
        stickyHeader.classList.add('visible');
      } else {
        // Back above the nav — hide sticky header
        stickyHeader.classList.remove('visible');
      }

      lastScrollY = currentY;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    // Run once in case page loads already scrolled
    onScroll();
  })();

  /* ================================================================
     2. HAMBURGER / MOBILE NAV
  ================================================================ */
  (function initMobileNav() {
    var hamburger  = $('#hamburger');
    var hamburger2 = $('#hamburger2');
    var mobileNav  = $('#mobileNav');
    if (!mobileNav) return;

    function toggle() {
      mobileNav.classList.toggle('open');
    }

    if (hamburger)  hamburger.addEventListener('click', toggle);
    if (hamburger2) hamburger2.addEventListener('click', toggle);

    // Close nav when a link is clicked
    $$('a', mobileNav).forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
      });
    });
  })();

  /* ================================================================
     3. HERO IMAGE CAROUSEL
     — Controlled by prev/next arrows and thumbnail clicks
     — Auto-advances every 4s, pauses on hover
     FIX: read image src from the <img> inside each thumb at init time
          so we get the resolved URL consistently.
  ================================================================ */
  (function initHeroCarousel() {
    var mainImg        = $('#mainCarouselImg');
    var thumbs         = $$('.carousel__thumb');
    var prevBtn        = $('#carouselPrev');
    var nextBtn        = $('#carouselNext');
    var zoomPreviewImg = $('#zoomPreviewImg');
    var carouselEl     = $('#mainCarousel');

    if (!mainImg || thumbs.length === 0 || !prevBtn || !nextBtn) return;

    // Collect image src values from thumbnail <img> tags at load time
    var images = thumbs.map(function (thumb) {
      return thumb.querySelector('img').getAttribute('src');
    });

    var current   = 0;
    var autoTimer = null;

    /** Switch to slide at index, wrapping around */
    function goTo(index) {
      current = (index + images.length) % images.length;

      // Fade out → swap src → fade in
      mainImg.style.opacity = '0';
      setTimeout(function () {
        mainImg.setAttribute('src', images[current]);
        if (zoomPreviewImg) zoomPreviewImg.setAttribute('src', images[current]);
        mainImg.style.opacity = '1';
      }, 180);

      // Sync thumbnails
      thumbs.forEach(function (t, i) {
        t.classList.toggle('active', i === current);
      });
    }

    function startAuto() {
      stopAuto();
      autoTimer = setInterval(function () { goTo(current + 1); }, 4000);
    }
    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }

    prevBtn.addEventListener('click', function () { goTo(current - 1); startAuto(); });
    nextBtn.addEventListener('click', function () { goTo(current + 1); startAuto(); });

    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        goTo(parseInt(thumb.dataset.index, 10));
        startAuto();
      });
    });

    // Pause auto on hover over entire carousel area
    if (carouselEl) {
      carouselEl.addEventListener('mouseenter', stopAuto);
      carouselEl.addEventListener('mouseleave', startAuto);
    }

    // Add CSS transition for the fade
    mainImg.style.transition = 'opacity 0.18s ease';

    startAuto();
  })();

  /* ================================================================
     4. IMAGE ZOOM ON HOVER (hero carousel main image)
     — Shows a magnifier lens on the image
     — Renders a zoomed version in a panel beside the image
  ================================================================ */
  (function initImageZoom() {
    var container    = $('#zoomContainer');
    var mainImg      = $('#mainCarouselImg');
    var lens         = $('#zoomLens');
    var preview      = $('#zoomPreview');
    var previewImg   = $('#zoomPreviewImg');

    if (!container || !mainImg || !lens || !preview || !previewImg) return;

    var ZOOM_FACTOR = 3; // 3× magnification in the preview panel

    /** Position the lens and update preview transform */
    function moveLens(e) {
      var rect = container.getBoundingClientRect();

      // Get cursor position relative to the image
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;

      var lensW = lens.offsetWidth;
      var lensH = lens.offsetHeight;

      // Clamp so lens stays inside the image
      var lx = Math.max(lensW / 2, Math.min(x, rect.width  - lensW / 2)) - lensW / 2;
      var ly = Math.max(lensH / 2, Math.min(y, rect.height - lensH / 2)) - lensH / 2;

      lens.style.left = lx + 'px';
      lens.style.top  = ly + 'px';

      // Scale the preview image so the lens area fills the preview box
      var scaleX = preview.offsetWidth  / lensW;
      var scaleY = preview.offsetHeight / lensH;

      previewImg.style.transform       = 'scale(' + ZOOM_FACTOR + ')';
      previewImg.style.transformOrigin = 'top left';

      // Shift preview image so the correct region shows
      var px = -(lx / rect.width)  * previewImg.naturalWidth  * (preview.offsetWidth  / previewImg.naturalWidth)  * ZOOM_FACTOR;
      var py = -(ly / rect.height) * previewImg.naturalHeight * (preview.offsetHeight / previewImg.naturalHeight) * ZOOM_FACTOR;

      previewImg.style.marginLeft = px + 'px';
      previewImg.style.marginTop  = py + 'px';
    }

    container.addEventListener('mouseenter', function () {
      lens.style.display    = 'block';
      preview.style.display = 'block';
    });

    container.addEventListener('mouseleave', function () {
      lens.style.display    = 'none';
      preview.style.display = 'none';
    });

    container.addEventListener('mousemove', moveLens);

    // Touch: disable zoom on touch devices (preview hidden via CSS on small screens)
    container.addEventListener('touchstart', function () {
      lens.style.display    = 'none';
      preview.style.display = 'none';
    });
  })();

  /* ================================================================
     5. APPLICATIONS INDUSTRY CAROUSEL
     — Controlled by prev/next arrow buttons
     — Supports drag/swipe on touch devices
  ================================================================ */
  (function initAppCarousel() {
    var carousel    = $('#appCarousel');
    var prevBtn     = $('#appPrev');
    var nextBtn     = $('#appNext');
    if (!carousel || !prevBtn || !nextBtn) return;

    var cards       = $$('.app-card', carousel);
    var totalCards  = cards.length;
    var current     = 0;
    var visibleCount = 4; // How many cards visible at once

    function getCardWidth() {
      if (cards.length === 0) return 0;
      // card width + gap
      var gap = 20;
      return cards[0].getBoundingClientRect().width + gap;
    }

    function getMaxIndex() {
      return Math.max(0, totalCards - visibleCount);
    }

    function updateVisibleCount() {
      var w = window.innerWidth;
      if (w <= 480)       visibleCount = 1;
      else if (w <= 768)  visibleCount = 1;
      else if (w <= 1024) visibleCount = 3;
      else                visibleCount = 4;
    }

    function slide() {
      var offset = current * getCardWidth();
      carousel.style.transform = 'translateX(-' + offset + 'px)';
    }

    prevBtn.addEventListener('click', function () {
      if (current > 0) { current--; slide(); }
    });

    nextBtn.addEventListener('click', function () {
      updateVisibleCount();
      if (current < getMaxIndex()) { current++; slide(); }
    });

    // Touch / swipe support
    var touchStartX = 0;
    carousel.addEventListener('touchstart', function (e) {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    carousel.addEventListener('touchend', function (e) {
      var dx = touchStartX - e.changedTouches[0].clientX;
      updateVisibleCount();
      if (dx > 40 && current < getMaxIndex()) { current++; slide(); }
      if (dx < -40 && current > 0)            { current--; slide(); }
    }, { passive: true });

    window.addEventListener('resize', function () {
      updateVisibleCount();
      current = Math.min(current, getMaxIndex());
      slide();
    });

    updateVisibleCount();
  })();

  /* ================================================================
     6. FAQ ACCORDION
     — Click to expand / collapse answers
     — Only one item open at a time
  ================================================================ */
  (function initFaq() {
    var items = $$('.faq__item');

    items.forEach(function (item) {
      var question = item.querySelector('.faq__question');
      var answer   = item.querySelector('.faq__answer');
      if (!question || !answer) return;

      question.addEventListener('click', function () {
        var isOpen = question.getAttribute('aria-expanded') === 'true';

        // Close all
        items.forEach(function (i) {
          var q = i.querySelector('.faq__question');
          var a = i.querySelector('.faq__answer');
          if (q) q.setAttribute('aria-expanded', 'false');
          if (a) a.classList.remove('open');
        });

        // Toggle clicked
        if (!isOpen) {
          question.setAttribute('aria-expanded', 'true');
          answer.classList.add('open');
        }
      });
    });
  })();

  /* ================================================================
     7. MANUFACTURING PROCESS TABS
     — Click a tab to show corresponding content panel
  ================================================================ */
  (function initProcessTabs() {
    var tabs     = $$('.process__tab');
    var contents = $$('.process__tab-content');
    if (tabs.length === 0) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.dataset.tab;

        // Deactivate all
        tabs.forEach(function (t) { t.classList.remove('active'); });
        contents.forEach(function (c) { c.classList.remove('active'); });

        // Activate selected
        tab.classList.add('active');
        var content = document.querySelector('[data-content="' + target + '"]');
        if (content) content.classList.add('active');
      });
    });
  })();

  /* ================================================================
     8. TESTIMONIALS CAROUSEL
     — Auto-advances every 3.5s, pauses on mouse hover
     — Dot navigation + touch/swipe support
     FIX: defer init to after layout so getBoundingClientRect() works
  ================================================================ */
  (function initTestimonials() {
    var track    = $('#testimonialsTrack');
    var dotsWrap = $('#testimonialsDots');
    if (!track || !dotsWrap) return;

    var cards     = $$('.testimonial-card', track);
    var total     = cards.length;
    var current   = 0;
    var autoTimer = null;

    function getPerView() {
      var w = window.innerWidth;
      if (w <= 768)  return 1;
      if (w <= 1024) return 2;
      return 3;
    }

    /* Card width read AFTER layout — getBoundingClientRect is reliable here */
    function getCardWidth() {
      return cards[0].getBoundingClientRect().width + 24; /* 24px = CSS gap */
    }

    function maxIndex() {
      return Math.max(0, total - getPerView());
    }

    /* ---- Dots ---- */
    function buildDots() {
      dotsWrap.innerHTML = '';
      var count = maxIndex() + 1;
      for (var i = 0; i < count; i++) {
        (function (idx) {
          var dot = document.createElement('span');
          dot.className = 'dot' + (idx === current ? ' active' : '');
          dot.addEventListener('click', function () { goTo(idx); });
          dotsWrap.appendChild(dot);
        })(i);
      }
    }

    function updateDots() {
      $$('.dot', dotsWrap).forEach(function (dot, i) {
        dot.classList.toggle('active', i === current);
      });
    }

    /* ---- Navigation ---- */
    function goTo(index) {
      current = Math.max(0, Math.min(index, maxIndex()));
      track.style.transform = 'translateX(-' + (current * getCardWidth()) + 'px)';
      updateDots();
    }

    function next() {
      goTo(current >= maxIndex() ? 0 : current + 1);
    }

    /* ---- Auto-scroll ---- */
    function startAuto() {
      stopAuto();
      autoTimer = setInterval(next, 3500);
    }
    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }

    /* Pause on hover over the entire testimonials section */
    var section = track.closest('.testimonials') || track.parentElement;
    section.addEventListener('mouseenter', stopAuto);
    section.addEventListener('mouseleave', startAuto);

    /* Touch / swipe */
    var touchStartX = 0;
    track.addEventListener('touchstart', function (e) {
      touchStartX = e.touches[0].clientX;
      stopAuto();
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      var dx = touchStartX - e.changedTouches[0].clientX;
      if (dx > 40)  next();
      if (dx < -40) goTo(current - 1);
      startAuto();
    }, { passive: true });

    window.addEventListener('resize', function () {
      buildDots();
      goTo(0);
    });

    /* Defer first init so layout is complete */
    requestAnimationFrame(function () {
      buildDots();
      startAuto();
    });
  })();

})();
