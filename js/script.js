/* ==========================================================================
   VITRA CORE CONTROLLER
   Loader, custom cursor, hero canvas, navigation, language engine, service
   modal, animated counters, scroll reveals, active nav state.
   Every block is optional and guarded: a missing element never throws.
   ========================================================================== */

(function () {
    'use strict';

    var root = document.documentElement;
    var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    var desktopQuery = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    var prefersReducedMotion = function () { return motionQuery.matches; };

    function $(selector, context) {
        return (context || document).querySelector(selector);
    }

    function $$(selector, context) {
        return Array.prototype.slice.call((context || document).querySelectorAll(selector));
    }

    function store(key, value) {
        try {
            if (value === undefined) return window.localStorage.getItem(key);
            window.localStorage.setItem(key, value);
        } catch (error) {
            /* Private mode or a blocked storage context: preferences stay in memory. */
        }
        return null;
    }

    document.addEventListener('DOMContentLoaded', function () {
        root.classList.add('js');
        initLoader();
        initCursor();
        initHeroCanvas();
        initNavigation();
        initLanguage();
        initModal();
        initCounters();
        initReveals();
        initActiveNav();
        initYear();
    });

    /* ----------------------------------------------------------------------
       1. Loader
       ---------------------------------------------------------------------- */
    function initLoader() {
        var loader = $('#loader');
        if (!loader) return;

        var hide = function () {
            loader.classList.add('is-hidden');
            loader.setAttribute('aria-hidden', 'true');
            window.setTimeout(function () {
                loader.style.display = 'none';
            }, 600);
        };

        if (prefersReducedMotion()) {
            hide();
            return;
        }

        window.setTimeout(hide, 900);
        window.addEventListener('load', function () {
            window.setTimeout(hide, 300);
        });
    }

    /* ----------------------------------------------------------------------
       2. Custom cursor (desktop, fine pointer only)
       ---------------------------------------------------------------------- */
    function initCursor() {
        var dot = $('#cursor-dot');
        var outline = $('#cursor-outline');
        if (!dot || !outline || prefersReducedMotion()) return;
        if (!desktopQuery.matches) return;

        document.body.classList.add('has-custom-cursor');

        var targetX = window.innerWidth / 2;
        var targetY = window.innerHeight / 2;
        var outlineX = targetX;
        var outlineY = targetY;
        var frame = null;

        var render = function () {
            outlineX += (targetX - outlineX) * 0.18;
            outlineY += (targetY - outlineY) * 0.18;
            outline.style.transform = 'translate(' + outlineX + 'px, ' + outlineY + 'px) translate(-50%, -50%)';
            frame = null;
        };

        window.addEventListener('mousemove', function (event) {
            targetX = event.clientX;
            targetY = event.clientY;
            dot.style.transform = 'translate(' + targetX + 'px, ' + targetY + 'px) translate(-50%, -50%)';
            if (frame === null) frame = window.requestAnimationFrame(render);
        }, { passive: true });

        var grow = function () { outline.classList.add('is-hover'); };
        var shrink = function () { outline.classList.remove('is-hover'); };
        $$('a, button, select, .service-card').forEach(function (el) {
            el.addEventListener('mouseenter', grow);
            el.addEventListener('mouseleave', shrink);
        });
    }

    /* ----------------------------------------------------------------------
       3. Hero canvas
       ---------------------------------------------------------------------- */
    function initHeroCanvas() {
        var canvas = $('#hero-canvas');
        if (!canvas) return;

        var ctx = canvas.getContext('2d');
        if (!ctx) return;

        var particles = [];
        var width = 0;
        var height = 0;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var frame = null;
        var visible = true;

        function measure() {
            width = canvas.clientWidth || window.innerWidth;
            height = canvas.clientHeight || window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function build() {
            var density = Math.round((width * height) / 22000);
            var count = Math.max(18, Math.min(density, 70));
            particles = [];
            for (var i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.35,
                    vy: (Math.random() - 0.5) * 0.35,
                    r: Math.random() * 1.6 + 0.7
                });
            }
        }

        function draw() {
            ctx.clearRect(0, 0, width, height);

            for (var i = 0; i < particles.length; i++) {
                var p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < -20) p.x = width + 20;
                if (p.x > width + 20) p.x = -20;
                if (p.y < -20) p.y = height + 20;
                if (p.y > height + 20) p.y = -20;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(88, 166, 255, 0.55)';
                ctx.fill();
            }

            for (var a = 0; a < particles.length; a++) {
                for (var b = a + 1; b < particles.length; b++) {
                    var dx = particles[a].x - particles[b].x;
                    var dy = particles[a].y - particles[b].y;
                    var dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 130) {
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.strokeStyle = 'rgba(31, 111, 235, ' + (0.18 * (1 - dist / 130)).toFixed(3) + ')';
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }
        }

        function loop() {
            if (visible && !document.hidden) draw();
            frame = window.requestAnimationFrame(loop);
        }

        function start() {
            if (frame !== null || prefersReducedMotion()) return;
            frame = window.requestAnimationFrame(loop);
        }

        function stop() {
            if (frame === null) return;
            window.cancelAnimationFrame(frame);
            frame = null;
        }

        measure();
        build();
        draw();

        if (!prefersReducedMotion()) start();

        var resizeTimer = null;
        window.addEventListener('resize', function () {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(function () {
                measure();
                build();
                draw();
            }, 150);
        });

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) stop();
            else start();
        });

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                visible = entries[0].isIntersecting;
                if (visible) start();
                else stop();
            }, { threshold: 0 }).observe(canvas);
        }
    }

    /* ----------------------------------------------------------------------
       4. Navigation
       ---------------------------------------------------------------------- */
    function initNavigation() {
        var hamburger = $('#hamburger');
        var navMenu = $('#nav-menu');

        if (hamburger && navMenu) {
            var setOpen = function (open) {
                navMenu.classList.toggle('active', open);
                hamburger.classList.toggle('is-open', open);
                hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
            };

            setOpen(false);
            hamburger.addEventListener('click', function () {
                setOpen(!navMenu.classList.contains('active'));
            });

            $$('.nav-link', navMenu).forEach(function (link) {
                link.addEventListener('click', function () { setOpen(false); });
            });

            document.addEventListener('keydown', function (event) {
                if (event.key === 'Escape' && navMenu.classList.contains('active')) {
                    setOpen(false);
                    hamburger.focus();
                }
            });

            document.addEventListener('click', function (event) {
                if (!navMenu.classList.contains('active')) return;
                if (navMenu.contains(event.target) || hamburger.contains(event.target)) return;
                setOpen(false);
            });

            window.addEventListener('resize', function () {
                if (window.innerWidth >= 1024) setOpen(false);
            });
        }

        /* Sticky header shadow once the page has moved. */
        var header = $('.navbar-header');
        if (header) {
            var onScroll = function () {
                header.classList.toggle('is-scrolled', window.scrollY > 12);
            };
            onScroll();
            window.addEventListener('scroll', onScroll, { passive: true });
        }
    }

    /* ----------------------------------------------------------------------
       5. Language engine
       ---------------------------------------------------------------------- */
    function initLanguage() {
        /* translations.js declares its dictionary with const, which is a global
           lexical binding rather than a window property, so reach it directly. */
        var dict = (typeof translations !== 'undefined' && translations) ? translations : (window.translations || {});
        var wrapper = $('#lang-selector');
        var trigger = $('#lang-trigger');
        var menu = $('#lang-menu');
        var label = $('#lang-label');
        var stored = store('vitra_lang');
        var browserLang = (navigator.language || 'en').slice(0, 2).toLowerCase();
        var initial = stored || (dict[browserLang] ? browserLang : 'en');
        var names = { en: 'English', es: 'Espa\u00f1ol', ar: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629' };

        function syncTrigger(lang) {
            if (wrapper) wrapper.setAttribute('data-active', lang);
            if (label) label.textContent = names[lang] || names.en;
            if (menu) {
                $$('[role="option"]', menu).forEach(function (item) {
                    var isActive = item.getAttribute('data-lang') === lang;
                    item.setAttribute('aria-selected', isActive ? 'true' : 'false');
                });
            }
        }

        function closeMenu() {
            if (!menu || !trigger) return;
            menu.classList.remove('is-open');
            trigger.setAttribute('aria-expanded', 'false');
        }

        function openMenu() {
            if (!menu || !trigger) return;
            menu.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
        }

        function applyLanguage(lang) {
            var pack = dict[lang] || dict.en || {};

            root.setAttribute('lang', lang);
            root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

            $$('[data-i18n]').forEach(function (element) {
                var key = element.getAttribute('data-i18n');
                var value = pack[key];
                if (typeof value === 'string') element.textContent = value;
            });

            $$('[data-i18n-label]').forEach(function (element) {
                var key = element.getAttribute('data-i18n-label');
                var value = pack[key];
                if (typeof value === 'string') element.setAttribute('aria-label', value);
            });

            if (pack.page_title) document.title = pack.page_title;
            syncTrigger(lang);
            store('vitra_lang', lang);
        }

        if (trigger && menu) {
            trigger.addEventListener('click', function (event) {
                event.stopPropagation();
                if (menu.classList.contains('is-open')) closeMenu();
                else openMenu();
            });

            trigger.addEventListener('keydown', function (event) {
                if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openMenu();
                    var first = $('[role="option"]', menu);
                    if (first) first.focus();
                }
            });

            $$('[role="option"]', menu).forEach(function (item) {
                item.addEventListener('click', function () {
                    applyLanguage(item.getAttribute('data-lang'));
                    closeMenu();
                    trigger.focus();
                });
                item.addEventListener('keydown', function (event) {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        item.click();
                    }
                });
            });

            document.addEventListener('click', function (event) {
                if (!wrapper.contains(event.target)) closeMenu();
            });

            document.addEventListener('keydown', function (event) {
                if (event.key !== 'Escape') return;
                if (!menu.classList.contains('is-open')) return;
                closeMenu();
                trigger.focus();
            });
        }

        applyLanguage(dict[initial] ? initial : 'en');
        window.vitraApplyLanguage = applyLanguage;
    }

    /* ----------------------------------------------------------------------
       6. Service modal
       ---------------------------------------------------------------------- */
    function initModal() {
        var modal = $('#service-modal');
        if (!modal) return;

        var modalName = $('#modal-service-name');
        var closeBtn = $('#modal-close-btn');
        var dismissBtn = $('#modal-dismiss-btn');
        var lastFocused = null;

        function focusables() {
            return $$('a[href], button:not([disabled]), input, select, textarea', modal)
                .filter(function (el) { return el.offsetParent !== null; });
        }

        function open(title) {
            lastFocused = document.activeElement;
            if (modalName && title) modalName.textContent = title;
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');
            window.setTimeout(function () {
                if (closeBtn) closeBtn.focus();
            }, 60);
        }

        function close() {
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('modal-open');
            if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
        }

        $$('.service-card').forEach(function (card) {
            card.addEventListener('click', function (event) {
                if (event.target.closest('a[href^="tel:"], a[href^="mailto:"]')) return;
                var titleEl = card.querySelector('.card-title');
                open(titleEl ? titleEl.textContent.trim() : '');
            });
        });

        if (closeBtn) closeBtn.addEventListener('click', close);
        if (dismissBtn) dismissBtn.addEventListener('click', close);

        modal.addEventListener('click', function (event) {
            if (event.target === modal) close();
        });

        document.addEventListener('keydown', function (event) {
            if (!modal.classList.contains('active')) return;

            if (event.key === 'Escape') {
                event.preventDefault();
                close();
                return;
            }

            if (event.key === 'Tab') {
                var items = focusables();
                if (!items.length) return;
                var first = items[0];
                var last = items[items.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        });
    }

    /* ----------------------------------------------------------------------
       7. Animated counters
       ---------------------------------------------------------------------- */
    function initCounters() {
        var numbers = $$('.stat-number');
        if (!numbers.length) return;

        function suffixFor(stat, target) {
            var explicit = stat.getAttribute('data-suffix');
            if (explicit !== null) return explicit;
            if (target === 0) return '';
            if (target === 100 || target === 99.99) return '%';
            return '+';
        }

        function decimalsFor(stat, target) {
            var explicit = stat.getAttribute('data-decimals');
            if (explicit !== null) return parseInt(explicit, 10) || 0;
            return target % 1 !== 0 ? 2 : 0;
        }

        function run(stat) {
            var target = parseFloat(stat.getAttribute('data-target'));
            if (isNaN(target)) return;

            var suffix = suffixFor(stat, target);
            var decimals = decimalsFor(stat, target);

            if (prefersReducedMotion()) {
                stat.textContent = target.toFixed(decimals) + suffix;
                return;
            }

            var duration = 1400;
            var start = null;

            function step(timestamp) {
                if (start === null) start = timestamp;
                var progress = Math.min((timestamp - start) / duration, 1);
                var eased = 1 - Math.pow(1 - progress, 3);
                stat.textContent = (target * eased).toFixed(decimals) + suffix;
                if (progress < 1) window.requestAnimationFrame(step);
                else stat.textContent = target.toFixed(decimals) + suffix;
            }

            window.requestAnimationFrame(step);
        }

        if (!('IntersectionObserver' in window)) {
            numbers.forEach(run);
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                run(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.4 });

        numbers.forEach(function (stat) { observer.observe(stat); });
    }

    /* ----------------------------------------------------------------------
       8. Scroll reveals
       ---------------------------------------------------------------------- */
    function initReveals() {
        var items = $$('.reveal');
        if (!items.length) return;

        if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
            items.forEach(function (el) { el.classList.add('is-visible'); });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        items.forEach(function (el, index) {
            el.style.setProperty('--reveal-delay', (index % 5) * 70 + 'ms');
            observer.observe(el);
        });
    }

    /* ----------------------------------------------------------------------
       9. Active navigation link
       ---------------------------------------------------------------------- */
    function initActiveNav() {
        var links = $$('.nav-link');
        if (!links.length || !('IntersectionObserver' in window)) return;

        var map = {};
        links.forEach(function (link) {
            var id = (link.getAttribute('href') || '').replace('#', '');
            if (id) map[id] = link;
        });

        var sections = Object.keys(map)
            .map(function (id) { return document.getElementById(id); })
            .filter(Boolean);
        if (!sections.length) return;

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                links.forEach(function (link) { link.classList.remove('active'); });
                var active = map[entry.target.id];
                if (active) active.classList.add('active');
            });
        }, { threshold: 0.35, rootMargin: '-80px 0px -40% 0px' });

        sections.forEach(function (section) { observer.observe(section); });
    }

    /* ----------------------------------------------------------------------
       10. Footer year
       ---------------------------------------------------------------------- */
    function initYear() {
        var year = $('#copyright-year');
        if (year) year.textContent = String(new Date().getFullYear());
    }
})();
