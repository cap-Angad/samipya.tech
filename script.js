/* ============================================
   QMe Landing Page — GSAP animation layer
   Requires: gsap, ScrollTrigger, ScrollSmoother, ScrollToPlugin,
             SplitText, DrawSVGPlugin, MotionPathPlugin (all free, 3.13+)
   ============================================ */

(() => {
    'use strict';

    const has = (name) => typeof window[name] !== 'undefined';
    if (!has('gsap')) { document.getElementById('preloader')?.remove(); return; }

    const plugins = ['ScrollTrigger', 'ScrollSmoother', 'ScrollToPlugin', 'SplitText', 'DrawSVGPlugin', 'MotionPathPlugin']
        .filter(has).map(n => window[n]);
    gsap.registerPlugin(...plugins);

    gsap.defaults({ ease: 'power3.out', duration: 0.8 });

    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => gsap.utils.toArray(s, c);
    const mm = gsap.matchMedia();
    const isTouch = window.matchMedia('(hover: none)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.body.classList.add('is-loading');

    /* ---------------------------------------------
       1. Smooth scroll (desktop, no reduced motion)
    --------------------------------------------- */
    let smoother = null;
    if (has('ScrollSmoother') && !isTouch && !reduceMotion) {
        smoother = ScrollSmoother.create({
            wrapper: '#smooth-wrapper',
            content: '#smooth-content',
            smooth: 1.3,
            effects: true,
            normalizeScroll: false
        });
        // Parallax backgrounds via ScrollSmoother effects
        smoother.effects('.blob-1', { speed: 0.6 });
        smoother.effects('.blob-2', { speed: 1.3 });
        smoother.effects('.blob-3', { speed: 0.85 });
        smoother.effects('.footer-giant', { speed: 0.8 });
    }

    const scrollToTarget = (target) => {
        const navH = $('#navbar')?.offsetHeight || 0;
        if (smoother) {
            smoother.scrollTo(target, true, `top ${navH}px`);
        } else if (has('ScrollToPlugin')) {
            gsap.to(window, { duration: 1, scrollTo: { y: target, offsetY: navH }, ease: 'power3.inOut' });
        } else {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    };

    /* ---------------------------------------------
       2. Navigation
    --------------------------------------------- */
    const navbar = $('#navbar');
    const navMenu = $('.nav-menu');
    const hamburger = $('.hamburger');

    hamburger?.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('open');
        if (navMenu.classList.contains('open')) {
            gsap.from('.nav-menu.open .nav-link', { y: -14, autoAlpha: 0, stagger: 0.05, duration: 0.4 });
        }
    });

    $$('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const id = a.getAttribute('href');
            if (id.length < 2) return;
            const target = $(id);
            if (!target) return;
            e.preventDefault();
            hamburger?.classList.remove('active');
            navMenu?.classList.remove('open');
            scrollToTarget(target);
        });
    });

    ScrollTrigger.create({
        start: 80,
        onUpdate: (self) => navbar.classList.toggle('scrolled', self.scroll() > 80),
        onRefresh: (self) => navbar.classList.toggle('scrolled', self.scroll() > 80)
    });

    // Active link highlighting
    $$('section[id], header[id]').forEach(sec => {
        const link = $(`.nav-link[href="#${sec.id}"]`);
        if (!link) return;
        ScrollTrigger.create({
            trigger: sec, start: 'top 45%', end: 'bottom 45%',
            onToggle: (self) => self.isActive && ($$('.nav-link').forEach(l => l.classList.remove('active')), link.classList.add('active'))
        });
    });

    // Page scroll progress
    gsap.to('.scroll-progress span', {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: '#smooth-content', start: 'top top', end: 'bottom bottom', scrub: 0.3 }
    });

    /* ---------------------------------------------
       3. Magnetic buttons + cursor glow (desktop)
    --------------------------------------------- */
    if (!isTouch) {
        $$('.magnetic').forEach(btn => {
            const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' });
            const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });
            btn.addEventListener('mousemove', (e) => {
                const r = btn.getBoundingClientRect();
                xTo((e.clientX - r.left - r.width / 2) * 0.35);
                yTo((e.clientY - r.top - r.height / 2) * 0.35);
            });
            btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
        });

        const glow = $('.cursor-glow');
        if (glow) {
            const gx = gsap.quickTo(glow, 'x', { duration: 0.9, ease: 'power3' });
            const gy = gsap.quickTo(glow, 'y', { duration: 0.9, ease: 'power3' });
            window.addEventListener('mousemove', (e) => {
                gx(e.clientX); gy(e.clientY);
                if (!glow.dataset.on) { glow.dataset.on = 1; gsap.to(glow, { opacity: 1, duration: 0.6 }); }
            }, { passive: true });
        }
    }

    /* ---------------------------------------------
       4. Preloader → Hero intro
    --------------------------------------------- */
    const heroIntro = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } });

    const buildHeroIntro = () => {
        // Title: masked word reveal
        let words = $$('.hero-title .line');
        if (has('SplitText')) {
            const split = SplitText.create('.hero-title .line', { type: 'words', mask: 'words', wordsClass: 'w' });
            words = split.words;
        }
        heroIntro
            .from('.hero-eyebrow', { y: 20, autoAlpha: 0, duration: 0.6 }, 0)
            .from(words, { yPercent: 110, rotation: 4, duration: 1.1, stagger: 0.06 }, 0.1)
            .from('.hero-subtitle', { y: 30, autoAlpha: 0, duration: 0.9 }, 0.5)
            .from('.hero-buttons .btn', { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.7)
            .from('.trust-item', { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.95)
            .from('.device', { z: -500, rotationY: -40, autoAlpha: 0, duration: 1.4, stagger: 0.15, ease: 'expo.out' }, 0.3)
            .from('.orbit', { scale: 0.3, autoAlpha: 0, duration: 1.4, stagger: 0.1, ease: 'expo.out' }, 0.3)
            .from('.badge', { scale: 0, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: 'back.out(2)' }, 1.1)
            .from('.scroll-hint', { autoAlpha: 0, y: 10, duration: 0.6 }, 1.4)
            .from('.screen-chart i', { scaleY: 0, stagger: 0.05, duration: 0.6, ease: 'back.out(1.5)' }, 1.2);
    };

    const runPreloader = () => {
        const pre = $('#preloader');
        if (!pre) { heroIntro.play(); document.body.classList.remove('is-loading'); return; }

        const tl = gsap.timeline({
            onComplete: () => { pre.remove(); document.body.classList.remove('is-loading'); ScrollTrigger.refresh(); }
        });
        tl.from('.preloader-logo', { scale: 0.7, autoAlpha: 0, rotation: -6, duration: 0.9, ease: 'back.out(1.6)' })
          .from('.preloader-text', { y: 14, autoAlpha: 0, duration: 0.5 }, '-=0.5')
          .to('.preloader-fill', { scaleX: 1, duration: 1, ease: 'power2.inOut' }, '-=0.3')
          .to('.preloader-inner', { y: -40, autoAlpha: 0, duration: 0.5, ease: 'power2.in' })
          .to('.preloader-curtain.c2', { yPercent: -100, duration: 0.8, ease: 'power4.inOut' }, '-=0.1')
          .to('.preloader-curtain.c1', { yPercent: -100, duration: 0.8, ease: 'power4.inOut' }, '-=0.65')
          .add(() => heroIntro.play(), '-=0.6');
    };

    /* ---------------------------------------------
       5. Hero 3D stage: float, mouse parallax, scroll
    --------------------------------------------- */
    const stage = $('#stage');
    if (stage) {
        gsap.set(stage, { rotationY: -14, rotationX: 8, transformPerspective: 1400 });
        gsap.set('.device-server', { rotationY: 10 });
        gsap.set('.device-phone', { rotationY: 22, rotationZ: -6, z: 80 });
        gsap.set('.device-kds', { rotationY: -18, rotationZ: 4, z: 40 });

        // Idle float
        $$('.device, .badge').forEach((el, i) => {
            gsap.to(el, { y: `+=${12 + (i % 3) * 6}`, duration: 2.6 + i * 0.3, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: i * 0.2 });
        });
        gsap.to('.orbit-1', { rotationZ: 360, duration: 40, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
        gsap.to('.orbit-2', { rotationZ: -360, duration: 28, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
        gsap.to('.scan-line', { y: 60, duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.to('.ticket.new', { boxShadow: '0 0 0 6px rgba(249,115,22,.25)', duration: 1, repeat: -1, yoyo: true, ease: 'sine.inOut' });

        // Mouse parallax (desktop)
        if (!isTouch && !reduceMotion) {
            const rx = gsap.quickTo(stage, 'rotationX', { duration: 1, ease: 'power3' });
            const ry = gsap.quickTo(stage, 'rotationY', { duration: 1, ease: 'power3' });
            const layers = $$('[data-depth]', stage).map(el => ({
                x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }),
                depth: +el.dataset.depth
            }));
            $('.hero').addEventListener('mousemove', (e) => {
                const nx = (e.clientX / window.innerWidth - 0.5);
                const ny = (e.clientY / window.innerHeight - 0.5);
                ry(-14 + nx * 22);
                rx(8 - ny * 14);
                layers.forEach(l => l.x(nx * l.depth * 0.6));
            });
        }

        // Scroll: tilt stage away and drift devices
        gsap.timeline({
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
        })
        .to(stage, { rotationY: 20, rotationX: -10, y: 160, ease: 'none' }, 0)
        .to('.device-phone', { y: -120, ease: 'none' }, 0)
        .to('.device-kds', { y: 100, x: 60, ease: 'none' }, 0)
        .to('.hero-content', { y: 120, autoAlpha: 0, ease: 'none' }, 0);
    }

    /* ---------------------------------------------
       6. Marquee
    --------------------------------------------- */
    const track = $('.marquee-track');
    if (track) {
        const tween = gsap.to(track, { xPercent: -50, duration: 22, repeat: -1, ease: 'none' });
        // Speed up with scroll velocity
        ScrollTrigger.create({
            onUpdate: (self) => {
                const v = Math.abs(self.getVelocity()) / 1500;
                gsap.to(tween, { timeScale: 1 + Math.min(v, 4), duration: 0.3, overwrite: true, onComplete: () => gsap.to(tween, { timeScale: 1, duration: 1.2 }) });
            }
        });
    }

    /* ---------------------------------------------
       7. Counters
    --------------------------------------------- */
    const animateCounter = (el, delay = 0) => {
        const target = +el.dataset.count;
        const obj = { v: 0 };
        gsap.to(obj, {
            v: target, duration: 1.8, delay, ease: 'power3.out',
            onUpdate: () => { el.textContent = Math.round(obj.v).toLocaleString('en-IN'); }
        });
    };

    ScrollTrigger.batch('.stat', {
        start: 'top 85%', once: true,
        onEnter: (els) => {
            gsap.from(els, { y: 60, autoAlpha: 0, scale: 0.9, stagger: 0.12, duration: 0.9, ease: 'back.out(1.4)' });
            els.forEach((el, i) => animateCounter($('[data-count]', el), i * 0.12));
        }
    });

    /* ---------------------------------------------
       8. Section heading word reveals
    --------------------------------------------- */
    const buildWordReveals = () => $$('.reveal-words').forEach(h => {
        let targets = [h];
        if (has('SplitText')) targets = SplitText.create(h, { type: 'words', mask: 'words' }).words;
        gsap.from(targets, {
            yPercent: 100, rotationX: -40, autoAlpha: 0, stagger: 0.04, duration: 0.9, ease: 'power4.out',
            scrollTrigger: { trigger: h, start: 'top 85%', once: true }
        });
    });
    $$('.section-tag, .section-subtitle').forEach(el => {
        gsap.from(el, { y: 20, autoAlpha: 0, duration: 0.7, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    /* ---------------------------------------------
       9. Problem cards: 3D flip-in
    --------------------------------------------- */
    gsap.from('.flip-card', {
        rotationX: -75, y: 90, autoAlpha: 0, transformOrigin: 'top center', transformPerspective: 1200,
        stagger: 0.12, duration: 1.1, ease: 'power4.out',
        scrollTrigger: { trigger: '.problem-grid', start: 'top 80%', once: true }
    });
    // subtle 3D hover tilt on cards (desktop)
    if (!isTouch) {
        $$('.problem-card, .benefit, .stat').forEach(card => {
            const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
            const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
            gsap.set(card, { transformPerspective: 900 });
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                ry(((e.clientX - r.left) / r.width - 0.5) * 14);
                rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
            });
            card.addEventListener('mouseleave', () => { rx(0); ry(0); });
        });
    }

    /* ---------------------------------------------
       10. Solution: pinned system-diagram build
    --------------------------------------------- */
    mm.add({ desktop: '(min-width: 993px)', mobile: '(max-width: 992px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
        const { desktop, reduce } = ctx.conditions;

        const solTl = gsap.timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: desktop && !reduce
                ? { trigger: '.solution', start: 'top top', end: '+=140%', pin: '.solution-pin', scrub: 1, anticipatePin: 1 }
                : { trigger: '.solution', start: 'top 70%', once: true }
        });

        solTl
            .from('.solution-text > *', { x: -60, autoAlpha: 0, stagger: 0.1, duration: 1 }, 0)
            .from('.solution-list li', { x: -30, autoAlpha: 0, stagger: 0.1, duration: 0.6 }, 0.4)
            .from('.node-server', { scale: 0, autoAlpha: 0, duration: 1, ease: 'back.out(1.8)' }, 0.2)
            .from('.diagram-lines .ring', { scale: 0.4, autoAlpha: 0, transformOrigin: '50% 50%', duration: 1 }, 0.3);

        if (has('DrawSVGPlugin')) {
            solTl.from('.diagram-lines .link', { drawSVG: '0%', stagger: 0.15, duration: 1, ease: 'power2.inOut' }, 0.8);
        } else {
            solTl.from('.diagram-lines .link', { autoAlpha: 0, stagger: 0.15, duration: 1 }, 0.8);
        }

        solTl
            .from('.node-sm', { scale: 0, autoAlpha: 0, stagger: 0.15, duration: 0.8, ease: 'back.out(2)' }, 1.4)
            .fromTo('.wifi-pulse', { scale: 0.6, autoAlpha: 0.8 }, { scale: 2.6, autoAlpha: 0, duration: 1.2, ease: 'power1.out' }, 1.8)
            .to({}, { duration: 0.4 });

        // Looping data packets along the links (starts when section visible)
        if (has('MotionPathPlugin')) {
            const packets = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: 'power1.inOut' } });
            [['.p1', '.link-1'], ['.p2', '.link-2'], ['.p3', '.link-3']].forEach(([p, path], i) => {
                packets.fromTo(p, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, i * 0.5)
                       .to(p, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5], start: i % 2 ? 1 : 0, end: i % 2 ? 0 : 1 }, duration: 1.6 }, i * 0.5)
                       .to(p, { autoAlpha: 0, duration: 0.2 }, i * 0.5 + 1.4);
            });
            packets.to({}, { duration: 0.6 });
            ScrollTrigger.create({
                trigger: '.system-diagram', start: 'top 80%', end: 'bottom top',
                onToggle: (self) => self.isActive ? packets.play() : packets.pause()
            });
        }

        return () => {};
    });

    /* ---------------------------------------------
       11. Features: horizontal scroll rail
    --------------------------------------------- */
    mm.add({ desktop: '(min-width: 993px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
        const { desktop, reduce } = ctx.conditions;
        const rail = $('.features-track');
        const pinEl = $('.features-pin');
        if (!rail) return;

        if (desktop && !reduce) {
            const getDistance = () => rail.scrollWidth - window.innerWidth;
            const scrollTween = gsap.to(rail, {
                x: () => -getDistance(),
                ease: 'none',
                scrollTrigger: {
                    trigger: '.features', start: 'top top', end: () => `+=${getDistance()}`,
                    pin: pinEl, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
                    onUpdate: (self) => gsap.set('.features-progress span', { scaleX: self.progress })
                }
            });
            // Each card: slide in with slight 3D rotation as it enters from the right
            $$('.feature-card').forEach(card => {
                gsap.fromTo(card, { rotationY: 25, scale: 0.88, autoAlpha: 0.35, transformPerspective: 1000 },
                    { rotationY: 0, scale: 1, autoAlpha: 1, ease: 'none',
                      scrollTrigger: { trigger: card, containerAnimation: scrollTween, start: 'left 100%', end: 'left 60%', scrub: true } });
            });
        } else if (desktop) {
            pinEl.style.minHeight = 'auto';
            pinEl.style.overflowX = 'auto';
            rail.style.paddingBottom = '1rem';
            gsap.from('.feature-card', { y: 40, autoAlpha: 0, stagger: 0.08, duration: 0.8,
                scrollTrigger: { trigger: rail, start: 'top 85%', once: true } });
        } else {
            pinEl.style.minHeight = 'auto';
            pinEl.style.overflow = 'visible';
            gsap.from('.feature-card', { y: 40, autoAlpha: 0, stagger: 0.08, duration: 0.8,
                scrollTrigger: { trigger: rail, start: 'top 85%', once: true } });
        }
        return () => {
            pinEl.style.minHeight = '';
            pinEl.style.overflow = '';
            pinEl.style.overflowX = '';
            rail.style.paddingBottom = '';
        };
    });

    /* ---------------------------------------------
       12. How it works: pinned phone + steps
    --------------------------------------------- */
    mm.add({ desktop: '(min-width: 993px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
        const { desktop, reduce } = ctx.conditions;
        const steps = $$('.how-step');
        const screens = $$('.how-screen');
        if (!steps.length) return;

        const setActive = (i) => {
            steps.forEach((s, k) => {
                s.classList.toggle('active', k === i);
                gsap.to(s, { opacity: k === i ? 1 : 0.4, scale: k === i ? 1 : 0.97, duration: 0.5, overwrite: 'auto' });
            });
        };

        const showScreen = (i) => {
            screens.forEach((s, k) => {
                gsap.to(s, { autoAlpha: k === i ? 1 : 0, y: k === i ? 0 : (k < i ? -30 : 30), duration: 0.5, overwrite: true });
            });
            if (i === 3) gsap.fromTo('.hs-bar span', { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'power2.inOut' });
            if (i === 2) gsap.fromTo('.hs-check', { scale: 0.4 }, { scale: 1, duration: 0.7, ease: 'back.out(2)' });
        };

        gsap.set(screens, { autoAlpha: 0 });
        setActive(0); showScreen(0);

        if (desktop && !reduce) {
            let current = 0;
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: '.how-pin', start: 'top top', end: `+=${steps.length * 90}%`, pin: true, scrub: 1, anticipatePin: 1,
                    onUpdate: (self) => {
                        const i = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
                        if (i !== current) { current = i; setActive(i); showScreen(i); }
                    }
                }
            });
            // phone rotates a little each step; steps slide up
            tl.to('.how-phone', { rotationY: 18, rotationX: 4, ease: 'none' }, 0)
              .to('.how-phone', { rotationY: -16, ease: 'none' }, 1)
              .to('.how-phone', { rotationY: 12, ease: 'none' }, 2)
              .to('.how-phone', { rotationY: 0, rotationX: 0, ease: 'none' }, 3);
            gsap.from('.how-phone', { y: 120, rotationY: -30, autoAlpha: 0, duration: 1.2, ease: 'power4.out',
                scrollTrigger: { trigger: '.how-pin', start: 'top 70%', once: true } });
        } else {
            steps.forEach((s, i) => {
                ScrollTrigger.create({ trigger: s, start: 'top 60%', end: 'bottom 40%',
                    onToggle: (self) => self.isActive && (setActive(i), showScreen(i)) });
            });
        }
        // entrance on the wrapper so it never competes with per-step opacity above
        gsap.from('.how-steps', { x: 80, autoAlpha: 0, duration: 1,
            scrollTrigger: { trigger: '.how-pin', start: 'top 75%', once: true } });
        return () => {};
    });

    /* ---------------------------------------------
       13. Why QMe benefits
    --------------------------------------------- */
    ScrollTrigger.batch('.benefit', {
        start: 'top 85%', once: true,
        onEnter: (els) => gsap.from(els, { y: 80, rotationX: -30, autoAlpha: 0, transformOrigin: 'top center', transformPerspective: 1000, stagger: 0.1, duration: 1, ease: 'power4.out' })
    });
    gsap.to('.why-bg', { xPercent: 10, yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.why-qme', start: 'top bottom', end: 'bottom top', scrub: 1 } });

    ScrollTrigger.batch('.team-card', {
        start: 'top 88%', once: true,
        onEnter: (els) => gsap.from(els, { y: 40, autoAlpha: 0, stagger: 0.12, duration: 0.8, ease: 'power3.out' })
    });

    /* ---------------------------------------------
       14. Pricing: reveal, count, tilt
    --------------------------------------------- */
    const card = $('#pricingCard');
    if (card) {
        gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 80%', once: true } })
            .from(card, { y: 100, rotationX: 20, autoAlpha: 0, transformPerspective: 1500, duration: 1.2, ease: 'power4.out' })
            .from('.price-features li', { x: -30, autoAlpha: 0, stagger: 0.06, duration: 0.5 }, '-=0.6')
            .from('.pricing-ribbon', { xPercent: 100, duration: 0.6, ease: 'back.out(1.5)' }, '-=0.8')
            .add(() => animateCounter($('.price-count')), '-=0.9')
            .from('.amount-row del', { scale: 1.3, autoAlpha: 0, duration: 0.5 }, '-=0.5');

        if (!isTouch && !reduceMotion) {
            const rx = gsap.quickTo(card, 'rotationX', { duration: 0.7, ease: 'power3' });
            const ry = gsap.quickTo(card, 'rotationY', { duration: 0.7, ease: 'power3' });
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
                ry((px - 0.5) * 16); rx(-(py - 0.5) * 12);
                card.style.setProperty('--mx', `${px * 100}%`);
                card.style.setProperty('--my', `${py * 100}%`);
            });
            card.addEventListener('mouseleave', () => { rx(0); ry(0); });
        }
    }

    /* ---------------------------------------------
       15. Contact + footer
    --------------------------------------------- */
    gsap.from('.contact-card', {
        clipPath: 'inset(10% 10% 10% 10% round 60px)', scale: 0.94, autoAlpha: 0, duration: 1.3, ease: 'power4.out',
        scrollTrigger: { trigger: '.contact-card', start: 'top 80%', once: true }
    });
    gsap.from('.info-box', { x: 60, autoAlpha: 0, stagger: 0.12, duration: 0.8,
        scrollTrigger: { trigger: '.contact-info', start: 'top 85%', once: true } });
    $$('.info-box').forEach(box => {
        box.addEventListener('mouseenter', () => gsap.to(box, { x: 8, duration: 0.4 }));
        box.addEventListener('mouseleave', () => gsap.to(box, { x: 0, duration: 0.4 }));
    });
    gsap.from('.footer-section', { y: 40, autoAlpha: 0, stagger: 0.1, duration: 0.8,
        scrollTrigger: { trigger: '.footer', start: 'top 85%', once: true } });

    /* ---------------------------------------------
       16. Button ripple
    --------------------------------------------- */
    $$('.btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const r = btn.getBoundingClientRect();
            const ripple = document.createElement('span');
            const size = Math.max(r.width, r.height);
            Object.assign(ripple.style, {
                position: 'absolute', borderRadius: '50%', pointerEvents: 'none',
                width: `${size}px`, height: `${size}px`,
                left: `${e.clientX - r.left - size / 2}px`, top: `${e.clientY - r.top - size / 2}px`,
                background: 'rgba(255,255,255,.5)', transform: 'scale(0)'
            });
            btn.appendChild(ripple);
            gsap.to(ripple, { scale: 3, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: () => ripple.remove() });
        });
    });

    /* ---------------------------------------------
       17. Product preview interactions
    --------------------------------------------- */
    const qr = (seed, n) => {
        n = n || 21;
        let s = 0;
        for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;

        const random = () => {
            s ^= s << 13; s >>>= 0;
            s ^= s >>> 17;
            s ^= s << 5; s >>>= 0;
            return s / 4294967296;
        };
        const inFinder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([left, top]) =>
            x >= left && x < left + 7 && y >= top && y < top + 7
        );

        let svg = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">`;
        [[0, 0], [n - 7, 0], [0, n - 7]].forEach(([x, y]) => {
            svg += `<path fill-rule="evenodd" d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
        });

        for (let y = 0; y < n; y++) {
            for (let x = 0; x < n; x++) {
                if (inFinder(x, y) || (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)) continue;
                if (random() > 0.52) svg += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
            }
        }
        return `${svg}</svg>`;
    };

    const renderQrPreviews = () => {
        $$('[data-qr]').forEach(element => {
            element.innerHTML = qr(element.dataset.qr);
        });
    };
    renderQrPreviews();

    const orderMenu = $('#order-menu');
    const orderPreview = $('#order-preview');
    const orderHint = $('#order-hint');
    const orderRows = orderMenu ? $$('.order-row', orderMenu) : [];

    orderMenu?.addEventListener('click', (e) => {
        const button = e.target.closest('button[data-i]');
        if (!button) return;

        const row = orderRows[Number(button.dataset.i)];
        const quantity = row?.querySelector('output');
        if (!quantity) return;

        quantity.value = String(Math.max(0, Number(quantity.value) + Number(button.dataset.d)));
        orderPreview.hidden = true;
        orderHint.classList.remove('is-error');
        orderHint.textContent = 'This is a visual demo; a live, scannable order QR is created by your QMe menu.';
    });

    $('#generate-order')?.addEventListener('click', () => {
        const items = orderRows.map((row) => {
            const quantity = Number(row.querySelector('output').value);
            return {
                name: row.querySelector('strong').textContent,
                quantity,
                subtotal: quantity * Number(row.dataset.price)
            };
        }).filter(item => item.quantity > 0);

        if (!items.length) {
            orderPreview.hidden = true;
            orderHint.textContent = 'Add at least one menu item to preview an order.';
            orderHint.classList.add('is-error');
            return;
        }

        const total = items.reduce((sum, item) => sum + item.subtotal, 0);
        $('#order-summary').textContent = items.map(item => `${item.name} × ${item.quantity}`).join(' · ');
        $('#order-total').textContent = `Sample total · Rs ${total.toLocaleString('en-IN')}`;
        $('.order-preview-code').dataset.qr = items.map(item => `${item.name}-${item.quantity}`).join('|');
        renderQrPreviews();
        orderHint.textContent = 'This is a visual demo; a live, scannable order QR is created by your QMe menu.';
        orderHint.classList.remove('is-error');
        orderPreview.hidden = false;
    });

    const qrTabs = $('#qr-tabs');
    qrTabs?.addEventListener('click', (e) => {
        const button = e.target.closest('button[data-kind]');
        if (!button) return;

        $$('.qr-tabs button', qrTabs).forEach(tab => {
            const isActive = tab === button;
            tab.classList.toggle('is-active', isActive);
            tab.setAttribute('aria-pressed', String(isActive));
        });
        $('#qr-preview-title').textContent = button.dataset.kind;
        $('#qr-preview-description').textContent = 'Decorative preview only · the live app shows your saved code.';
        $('.qr-preview-mark').dataset.qr = button.dataset.kind;
        $('.qr-preview-mark').setAttribute('aria-label', `Decorative ${button.dataset.kind} QR preview, not scannable`);
        renderQrPreviews();
    });

    ScrollTrigger.batch('.order-card, .note-card, .qr-card', {
        start: 'top 88%', once: true,
        onEnter: (els) => gsap.from(els, { y: 35, autoAlpha: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out' })
    });
    $$('.showcase-copy').forEach(copy => gsap.from(copy, {
        x: 35, autoAlpha: 0, duration: 0.8,
        scrollTrigger: { trigger: copy, start: 'top 88%', once: true }
    }));

    /* ---------------------------------------------
       Boot
    --------------------------------------------- */
    const boot = () => {
        buildWordReveals();
        buildHeroIntro();
        runPreloader();
        ScrollTrigger.refresh();
    };
    if (document.fonts?.ready) document.fonts.ready.then(boot); else window.addEventListener('load', boot);
    window.addEventListener('load', () => ScrollTrigger.refresh());
})();
