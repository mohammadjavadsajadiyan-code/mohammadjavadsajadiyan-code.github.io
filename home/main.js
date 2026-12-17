
(function () {
  'use strict'; 
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var supportsObserver = 'IntersectionObserver' in window;

  var toPersianDigits = function (value) {
    return String(value).replace(/[0-9]/g, function (digit) {
      return '۰۱۲۳۴۵۶۷۸۹'[Number(digit)];
    });
  };

  var header = document.getElementById('header');
  var nav = document.getElementById('nav');
  var menuToggle = document.querySelector('.menu-toggle');

  if (nav && menuToggle) {
    var setMenu = function (open) {
      nav.classList.toggle('is-open', open); 
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false'); 
      menuToggle.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو'); 
      document.body.classList.toggle('no-scroll', open); 
    };
    menuToggle.addEventListener('click', function () {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    var brand = document.querySelector('.brand');
    if (brand) {
      brand.addEventListener('click', function () {
        if (nav.classList.contains('is-open')) setMenu(false);
      });
    }
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false);
    });

    var desktopQuery = window.matchMedia('(min-width: 981px)');
    var closeOnDesktop = function (event) {
      if (event.matches) setMenu(false);
    };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', closeOnDesktop); 
    else desktopQuery.addListener(closeOnDesktop); 
  }
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (prefersReducedMotion || !supportsObserver) {
    revealItems.forEach(function (item) {
      item.classList.add('in');
    });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target); 
      });
    }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  var runCounter = function (element) {
    var target = parseInt(element.getAttribute('data-count'), 10) || 0;
    var suffix = element.getAttribute('data-suffix') || '';
    var finish = function () {
      element.textContent = toPersianDigits(target) + suffix;
    };
    if (prefersReducedMotion || target === 0) {
      finish();
      return;
    }

    var duration = 1500; 
    var startTime = null;
    var step = function (timestamp) {
      if (startTime === null) startTime = timestamp; 
      var progress = Math.min((timestamp - startTime) / duration, 1); 
      var eased = 1 - Math.pow(1 - progress, 3); 
      element.textContent = toPersianDigits(Math.round(target * eased)) + suffix;
      if (progress < 1) window.requestAnimationFrame(step); 
    };
    window.requestAnimationFrame(step);
  };

  if (prefersReducedMotion || !supportsObserver) {
    counters.forEach(runCounter);
  } else {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach(function (counter) {
      counterObserver.observe(counter);
    });
  }
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));

  var navTargets = navLinks.map(function (link) {
    var href = link.getAttribute('href') || '';
    return {
      link: link,
      section: href.charAt(0) === '#' ? document.querySelector(href) : null 
    };
  }).filter(function (item) {
    return item.section !== null;
  });

  if (navTargets.length) {
    var spyQueued = false;
    var updateSpy = function () {
      spyQueued = false;
      var offset = (header ? header.offsetHeight : 0) + 90;
      var current = navTargets[0]; 
      navTargets.forEach(function (item) {
        if (item.section.getBoundingClientRect().top - offset <= 0) current = item;
      });
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = navTargets[navTargets.length - 1];
      navLinks.forEach(function (link) {
        link.classList.toggle('active', link === current.link);
      });
    };
    var queueSpy = function () {
      if (spyQueued) return;
      spyQueued = true;
      window.requestAnimationFrame(updateSpy);
    };

    window.addEventListener('scroll', queueSpy, { passive: true }); 
    window.addEventListener('resize', queueSpy); 
    updateSpy(); 
  }
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
  var lightbox = document.getElementById('lightbox');
  var lightboxImage = document.getElementById('lb-img');
  var lightboxCaption = document.getElementById('lb-caption');

  if (galleryItems.length && lightbox && lightboxImage && lightboxCaption && typeof lightbox.showModal === 'function') {
    var activeIndex = 0; 
    var prevButton = lightbox.querySelector('.lb-prev');
    var nextButton = lightbox.querySelector('.lb-next');
    var closeButton = lightbox.querySelector('.lb-close');

    var showSlide = function (index) {
      var total = galleryItems.length;
      activeIndex = (index + total) % total; 

      var item = galleryItems[activeIndex];
      var full = item.getAttribute('data-full'); 
      var caption = item.getAttribute('data-caption') || ''; 
      var thumbnail = item.querySelector('img');

      lightboxImage.src = full; 
      lightboxImage.alt = thumbnail ? thumbnail.alt : caption;
      lightboxCaption.textContent = caption; 
    };

    var openLightbox = function (index) {
      showSlide(index);
      if (!lightbox.open) {
        lightbox.showModal();
        document.body.classList.add('no-scroll'); 
      }
    };

    galleryItems.forEach(function (item, index) {
      item.addEventListener('click', function () {
        openLightbox(index);
      });
    });
    if (closeButton) {
      closeButton.addEventListener('click', function () {
        lightbox.close();
      });
    }
    if (prevButton) {
      prevButton.addEventListener('click', function () {
        showSlide(activeIndex - 1);
      });
    }
    if (nextButton) {
      nextButton.addEventListener('click', function () {
        showSlide(activeIndex + 1);
      });
    }
    lightbox.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showSlide(activeIndex + 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showSlide(activeIndex - 1);
      }
    });
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener('close', function () {
      if (!nav || !nav.classList.contains('is-open')) {
        document.body.classList.remove('no-scroll');
      }
    });
  }
})();
