// ==================================================
// CRESTLINE ARCHITECTURE — script.js
// ==================================================

(function () {
    "use strict";

    // ================================================
    // UTILITY HELPERS
    // ================================================

    function qs(selector, context) {
        return (context || document).querySelector(selector);
    }

    function qsAll(selector, context) {
        return [...(context || document).querySelectorAll(selector)];
    }

    function onReady(fn) {
        if (document.readyState !== "loading") {
            fn();
        } else {
            document.addEventListener("DOMContentLoaded", fn);
        }
    }

    // ================================================
    // SMOOTH SCROLL (anchor links)
    // ================================================

    function initSmoothScroll() {
        qsAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener("click", function (e) {
                const target = qs(this.getAttribute("href"));
                if (!target) return;
                e.preventDefault();

                const navH = qs(".site-nav")?.offsetHeight || 64;
                const top = target.getBoundingClientRect().top + window.scrollY - navH;

                window.scrollTo({ top, behavior: "smooth" });

                // Close mobile nav if open
                const navLinks = qs("#navLinks");
                const navToggle = qs("#navToggle");
                if (navLinks?.classList.contains("open")) {
                    navLinks.classList.remove("open");
                    navToggle?.classList.remove("open");
                    navToggle?.setAttribute("aria-expanded", "false");
                }
            });
        });
    }

    // ================================================
    // STICKY NAV — scroll state
    // ================================================

    function initStickyNav() {
        const nav = qs("#siteNav");
        if (!nav) return;

        const handler = () => {
            nav.classList.toggle("scrolled", window.scrollY > 60);
        };

        window.addEventListener("scroll", handler, { passive: true });
        handler();
    }

    // ================================================
    // MOBILE NAV TOGGLE
    // ================================================

    function initMobileNav() {
        const toggle = qs("#navToggle");
        const links  = qs("#navLinks");
        if (!toggle || !links) return;

        toggle.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = links.classList.toggle("open");
            toggle.classList.toggle("open", isOpen);
            toggle.setAttribute("aria-expanded", String(isOpen));
        });

        document.addEventListener("click", e => {
            if (!toggle.contains(e.target) && !links.contains(e.target)) {
                links.classList.remove("open");
                toggle.classList.remove("open");
                toggle.setAttribute("aria-expanded", "false");
            }
        });
    }

    // ================================================
    // SCROLL-TRIGGERED REVEAL (IntersectionObserver)
    // ================================================

    function initReveal() {
        const items = qsAll(".reveal-item");
        if (!items.length) return;

        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: "0px 0px -20px 0px" });

        items.forEach(el => io.observe(el));
    }

    // ================================================
    // STAT RING ANIMATION (services section)
    // ================================================

    function initStatRings() {
        const circles = qsAll(".stat-ring-fill");
        if (!circles.length) return;

        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const pct = parseFloat(el.style.getPropertyValue("--pct")) || 0;
                    const circumference = 2 * Math.PI * 42;
                    const offset = circumference * (1 - pct / 100);

                    // Trigger animation
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            el.style.strokeDashoffset = offset;
                        });
                    });

                    io.unobserve(el);
                }
            });
        }, { threshold: 0.4 });

        circles.forEach(c => {
            // Make sure starting state is "empty"
            const circumference = 2 * Math.PI * 42;
            c.style.strokeDashoffset = circumference;
            io.observe(c);
        });
    }

    // ================================================
    // CONTACT FORM VALIDATION
    // ================================================

    function initContactForm() {
        const form = qs("#contactForm");
        if (!form) return;

        const fields = {
            name:    { el: qs("#name"),    err: qs("#nameError"),    validate: v => v.trim().length > 0 },
            email:   { el: qs("#email"),   err: qs("#emailError"),   validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
            phone:   { el: qs("#phone"),   err: qs("#phoneError"),   validate: v => v.trim().length > 0 },
            service: { el: qs("#service"), err: qs("#serviceError"), validate: v => v !== "" },
            message: { el: qs("#message"), err: qs("#messageError"), validate: v => v.trim().length > 10 }
        };

        Object.values(fields).forEach(({ el, validate }) => {
            if (!el) return;
            el.addEventListener("blur", () => {
                const group = el.closest(".form-group");
                if (!validate(el.value)) {
                    group?.classList.add("has-error");
                } else {
                    group?.classList.remove("has-error");
                }
            });
            el.addEventListener("input", () => {
                if (el.closest(".form-group")?.classList.contains("has-error") && validate(el.value)) {
                    el.closest(".form-group").classList.remove("has-error");
                }
            });
        });

        form.addEventListener("submit", e => {
            e.preventDefault();

            let valid = true;

            Object.values(fields).forEach(({ el, validate }) => {
                if (!el) return;
                const group = el.closest(".form-group");
                if (!validate(el.value)) {
                    group?.classList.add("has-error");
                    valid = false;
                } else {
                    group?.classList.remove("has-error");
                }
            });

            if (!valid) {
                const firstError = form.querySelector(".has-error input, .has-error select, .has-error textarea");
                firstError?.focus();
                return;
            }

            const btn = qs(".submit-button");
            const success = qs("#formSuccess");

            if (btn) {
                btn.disabled = true;
                btn.style.opacity = "0.6";
                btn.style.cursor = "not-allowed";
            }

            if (success) {
                success.classList.add("show");
                success.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }

            form.reset();

            setTimeout(() => {
                if (btn) {
                    btn.disabled = false;
                    btn.style.opacity = "";
                    btn.style.cursor = "";
                }
                if (success) success.classList.remove("show");
            }, 5000);
        });
    }

    // ================================================
    // ACTIVE NAV LINK (highlight current section)
    // ================================================

    function initActiveNavLinks() {
        const sections = qsAll("section[id]");
        const navLinks = qsAll(".nav-link");
        if (!sections.length || !navLinks.length) return;

        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute("id");
                    navLinks.forEach(link => {
                        const isActive = link.getAttribute("href") === `#${id}`;
                        link.classList.toggle("active", isActive);
                    });
                }
            });
        }, { threshold: 0.3 });

        sections.forEach(s => io.observe(s));
    }

    // ================================================
    // TOUCH FEEDBACK (mobile)
    // ================================================

    function initTouchFeedback() {
        if (!window.matchMedia("(hover: none)").matches) return;

        const targets = qsAll(
            ".toc-item, .mobile-toc-item, .service-card, .mission-item, .expertise-card, .highlight-item, .service-entry, .timeline-step"
        );

        targets.forEach(el => {
            el.addEventListener("touchstart", () => {
                el.style.opacity = "0.75";
            }, { passive: true });

            el.addEventListener("touchend", () => {
                el.style.opacity = "";
            }, { passive: true });

            el.addEventListener("touchcancel", () => {
                el.style.opacity = "";
            }, { passive: true });
        });
    }

    // ================================================
    // PREVENT SCROLL BEHIND OPEN NAV (mobile)
    // ================================================

    function initNavScrollLock() {
        const toggle = qs("#navToggle");
        const links  = qs("#navLinks");
        if (!toggle || !links) return;

        const observer = new MutationObserver(() => {
            // We don't lock scroll — just ensure overlay doesn't cause issues
        });
        observer.observe(links, { attributes: true, attributeFilter: ["class"] });
    }

    // ================================================
    // BOOT
    // ================================================

    onReady(function () {
        initSmoothScroll();
        initStickyNav();
        initMobileNav();
        initReveal();
        initContactForm();
        initStatRings();
        initTouchFeedback();
        initActiveNavLinks();
        initNavScrollLock();
    });

})();