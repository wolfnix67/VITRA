/* ==========================================================================
   VITRA CORE CONTROLLER
   Handles Animations, Interactive Canvas, Language Switching, Modal Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Loader Screen Handling
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.style.opacity = '0';
        loader.style.visibility = 'hidden';
    }, 1200);

    // 2. Custom Cursor (Desktop Only)
    const cursorDot = document.getElementById('cursor-dot');
    const cursorOutline = document.getElementById('cursor-outline');

    if (window.innerWidth >= 1024 && cursorDot && cursorOutline) {
        window.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;

            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;

            cursorOutline.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 500, fill: "forwards" });
        });
    }

    // 3. Hero Canvas Background Matrix Particle Animation
    const canvas = document.getElementById('hero-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.speedX = (Math.random() - 0.5) * 0.8;
                this.speedY = (Math.random() - 0.5) * 0.8;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
                if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
            }
            draw() {
                ctx.fillStyle = '#1F6FEB';
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function initParticles() {
            particles = [];
            const count = Math.floor(window.innerWidth / 20);
            for (let i = 0; i < count; i++) {
                particles.push(new Particle());
            }
        }
        initParticles();

        function animateCanvas() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animateCanvas);
        }
        animateCanvas();
    }

    // 4. Hamburger Menu Logic
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');

    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });

    // 5. Language Switching Engine (RTL / LTR)
    const langSwitcher = document.getElementById('lang-switcher');
    
    function applyLanguage(lang) {
        const currentTranslations = translations[lang] || translations.en;
        
        // Update document direction
        if (lang === 'ar') {
            document.documentElement.dir = 'rtl';
            document.documentElement.lang = 'ar';
        } else {
            document.documentElement.dir = 'ltr';
            document.documentElement.lang = lang;
        }

        // Replace data-i18n elements
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (currentTranslations[key]) {
                element.textContent = currentTranslations[key];
            }
        });

        localStorage.setItem('vitra_lang', lang);
    }

    langSwitcher.addEventListener('change', (e) => {
        applyLanguage(e.target.value);
    });

    // Detect saved language preference
    const savedLang = localStorage.getItem('vitra_lang') || 'en';
    langSwitcher.value = savedLang;
    applyLanguage(savedLang);

    // 6. Interactive Modal Logic
    const serviceModal = document.getElementById('service-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalDismissBtn = document.getElementById('modal-dismiss-btn');
    const modalServiceName = document.getElementById('modal-service-name');

    function openModal(serviceTitle) {
        if (serviceTitle) {
            modalServiceName.textContent = serviceTitle;
        }
        serviceModal.classList.add('active');
        serviceModal.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
        serviceModal.classList.remove('active');
        serviceModal.setAttribute('aria-hidden', 'true');
    }

    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('click', () => {
            const title = card.querySelector('.card-title').textContent;
            openModal(title);
        });
    });

    modalCloseBtn.addEventListener('click', closeModal);
    modalDismissBtn.addEventListener('click', closeModal);
    serviceModal.addEventListener('click', (e) => {
        if (e.target === serviceModal) closeModal();
    });

    // 7. Scroll Counter Animation
    let counted = false;
    const statsSection = document.querySelector('.stats-ribbon');

    window.addEventListener('scroll', () => {
        if (!statsSection) return;
        const rect = statsSection.getBoundingClientRect();
        if (rect.top <= window.innerHeight && !counted) {
            counted = true;
            document.querySelectorAll('.stat-number').forEach(stat => {
                const target = parseFloat(stat.getAttribute('data-target'));
                let current = 0;
                const increment = target / 50;
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        stat.textContent = target + (target === 100 || target === 99.99 ? '%' : target === 0 ? '' : '+');
                        clearInterval(timer);
                    } else {
                        stat.textContent = current.toFixed(target % 1 !== 0 ? 2 : 0);
                    }
                }, 30);
            });
        }
    });
});