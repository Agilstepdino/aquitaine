(() => {
  'use strict';

  const DISCORD_INVITE = 'https://discord.gg/sTpWB4QdB4';

  function initCharHoverLinks() {
    document.querySelectorAll('[data-chr]').forEach(el => {
      if (el.dataset.chrReady) return;
      el.dataset.chrReady = '1';
      const text = el.textContent;
      el.setAttribute('aria-label', text.trim());
      el.classList.add('chr-hover');
      el.innerHTML = '';
      [...text].forEach((ch, idx) => {
        const col = document.createElement('span');
        col.className = 'chr-col';
        col.setAttribute('aria-hidden', 'true');
        col.style.setProperty('--i', idx);
        const safe = ch === ' ' ? '\u00A0' : ch;
        const top = document.createElement('span');
        top.className = 'chr-top';
        top.textContent = safe;
        const bot = document.createElement('span');
        bot.className = 'chr-bot';
        bot.textContent = safe;
        col.append(top, bot);
        el.appendChild(col);
      });
    });
  }

  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0;

    function resize() {
      const dpr = 0.35;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const blobs = [
      { bx: 0.25, by: 0.35, r: 0.56, sx: 0.21, sy: 0.17, p: 0.0, c1: 'rgba(182, 22, 34, 0.72)', c2: 'rgba(10, 10, 10, 0)' },
      { bx: 0.74, by: 0.42, r: 0.50, sx: 0.16, sy: 0.23, p: 2.1, c1: 'rgba(255, 34, 0, 0.46)', c2: 'rgba(10, 10, 10, 0)' },
      { bx: 0.50, by: 0.80, r: 0.46, sx: 0.19, sy: 0.14, p: 4.2, c1: 'rgba(110, 12, 22, 0.65)', c2: 'rgba(10, 10, 10, 0)' },
      { bx: 0.62, by: 0.22, r: 0.36, sx: 0.24, sy: 0.18, p: 1.4, c1: 'rgba(240, 196, 25, 0.11)', c2: 'rgba(10, 10, 10, 0)' },
    ];

    function render(t) {
      const sec = t * 0.001;
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, w, h);
      const base = Math.max(w, h);
      blobs.forEach(b => {
        const cx = (b.bx + Math.sin(sec * b.sx + b.p) * 0.13) * w;
        const cy = (b.by + Math.cos(sec * b.sy + b.p) * 0.11) * h;
        const rad = b.r * base;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, b.c1);
        g.addColorStop(1, b.c2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
      if (!reduced) raf = requestAnimationFrame(render);
    }

    resize();
    render(0);
    window.addEventListener('resize', () => { resize(); if (reduced) render(0); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reduced) raf = requestAnimationFrame(render);
    });
  }

  function initCharacterStage() {
    const img = document.getElementById('char-render');
    const wrap = document.getElementById('char-tilt-wrap');
    const buttons = document.querySelectorAll('.angle-btn');
    if (!img || !buttons.length) return;

    const views = {
      '34': 'assets/images/agilstepdino-full.png',
      'side': 'assets/images/agilstepdino-right.png',
      'back': 'assets/images/agilstepdino-back.png',
      'bust': 'assets/images/agilstepdino-bust.png',
    };

    Object.values(views).forEach(src => { const i = new Image(); i.src = src; });

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.angle;
        if (!views[key] || btn.classList.contains('is-active')) return;
        buttons.forEach(b => b.classList.toggle('is-active', b === btn));
        img.style.opacity = '0';
        img.style.transform = 'scale(0.95) rotateY(14deg)';
        setTimeout(() => {
          img.src = views[key];
          img.alt = `Agilstepdino Minecraft character — ${btn.textContent} view`;
          img.onload = () => {
            img.style.opacity = '1';
            img.style.transform = 'scale(1) rotateY(0deg)';
          };
          if (img.complete) {
            img.style.opacity = '1';
            img.style.transform = 'scale(1) rotateY(0deg)';
          }
        }, 160);
      });
    });

    const section = img.closest('section');
    if (!wrap || !section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const clamp = v => Math.min(1, Math.max(0, v));
    let current = 0;

    function roll() {
      let p;
      if (window.innerWidth > 1060) {
        const r = section.getBoundingClientRect();
        p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      } else {
        const r = wrap.getBoundingClientRect();
        p = clamp(1 - r.bottom / (window.innerHeight + r.height));
      }
      const step = Math.min(buttons.length - 1, Math.floor(p * buttons.length));
      const local = p * buttons.length - step;
      wrap.style.transform = `rotateY(${(local - 0.5) * 50}deg)`;
      if (step !== current) {
        current = step;
        buttons[step].click();
      }
    }

    window.addEventListener('scroll', roll, { passive: true });
    window.addEventListener('resize', roll);
    roll();
  }

  function initCitiesPreview() {
    const items = Array.from(document.querySelectorAll('.city-item'));
    const imgs = Array.from(document.querySelectorAll('.preview-media img'));
    const metaLoc = document.getElementById('prev-loc');
    const prevTitle = document.getElementById('prev-title');
    const prevDesc = document.getElementById('prev-desc');
    const prevCredit = document.getElementById('prev-credit');
    if (!items.length || !imgs.length) return;

    function activate(idx) {
      items.forEach((it, i) => it.classList.toggle('is-active', i === idx));
      imgs.forEach((im, i) => im.classList.toggle('is-active', i === idx));
      const d = items[idx].dataset;
      if (metaLoc) metaLoc.textContent = d.loc || '';
      if (prevTitle) prevTitle.textContent = d.title || '';
      if (prevDesc) prevDesc.textContent = d.desc || '';
      if (prevCredit) {
        prevCredit.textContent = d.credit || 'Wikimedia Commons';
        prevCredit.href = d.creditUrl || '#';
      }
    }

    items.forEach((it, idx) => {
      it.addEventListener('mouseenter', () => activate(idx));
      it.addEventListener('focus', () => activate(idx));
      it.addEventListener('click', () => activate(idx));
    });

    activate(0);
    return activate;
  }

  function initAccordion() {
    const items = document.querySelectorAll('.acc-item');
    if (!items.length) return;

    function setOpen(item, open) {
      const panel = item.querySelector('.acc-panel');
      const inner = item.querySelector('.acc-panel-inner');
      const btn = item.querySelector('.acc-trigger');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.style.height = open ? inner.offsetHeight + 'px' : '0px';
    }

    items.forEach((item, idx) => {
      setOpen(item, idx === 0);
      item.querySelector('.acc-trigger').addEventListener('click', () => {
        const wasOpen = item.classList.contains('is-open');
        items.forEach(other => setOpen(other, false));
        if (!wasOpen) setOpen(item, true);
        if (window.ScrollTrigger) {
          setTimeout(() => ScrollTrigger.refresh(), 520);
        }
      });
    });

    window.addEventListener('resize', () => {
      items.forEach(item => {
        if (item.classList.contains('is-open')) {
          const panel = item.querySelector('.acc-panel');
          const inner = item.querySelector('.acc-panel-inner');
          panel.style.height = inner.offsetHeight + 'px';
        }
      });
    });
  }

  function initCopyInvite() {
    const copyBtns = document.querySelectorAll('[data-copy-discord]');
    const toast = document.getElementById('copy-toast');
    copyBtns.forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(DISCORD_INVITE);
        } catch {
          const ta = document.createElement('textarea');
          ta.value = DISCORD_INVITE;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        if (toast) {
          toast.classList.add('is-shown');
          clearTimeout(toast._t);
          toast._t = setTimeout(() => toast.classList.remove('is-shown'), 2600);
        }
      });
    });
  }

  function initAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const box = target.parentElement.classList.contains('pin-spacer') ? target.parentElement : target;
        window.scrollTo({ top: box.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
      });
    });
  }

  function splitBlurWords(selector) {
    document.querySelectorAll(selector).forEach(el => {
      if (el.dataset.splitDone) return;
      el.dataset.splitDone = '1';
      const nodes = [...el.childNodes];
      el.innerHTML = '';
      nodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          const parts = node.textContent.split(/(\s+)/);
          parts.forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              el.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement('span');
              span.className = 'blur-word';
              span.textContent = part;
              el.appendChild(span);
            }
          });
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const wrapper = node.cloneNode(false);
          const parts = node.textContent.split(/(\s+)/);
          parts.forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              wrapper.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement('span');
              span.className = 'blur-word';
              span.textContent = part;
              wrapper.appendChild(span);
            }
          });
          el.appendChild(wrapper);
        }
      });
    });
  }

  function initGSAP(activateCity) {
    const preloader = document.getElementById('preloader');

    if (!window.gsap || !window.ScrollTrigger) {
      if (preloader) preloader.remove();
      document.body.classList.remove('is-loading');
      document.querySelectorAll('.hist-row').forEach(r => r.classList.add('is-active'));
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    if (window.ScrollToPlugin) gsap.registerPlugin(ScrollToPlugin);

    const mm = gsap.matchMedia();

    document.querySelectorAll('.st-seg').forEach(seg => {
      seg.addEventListener('click', () => {
        const target = document.querySelector(seg.dataset.target);
        if (!target) return;
        if (window.ScrollToPlugin) {
          gsap.to(window, { duration: 1, ease: 'power3.inOut', scrollTo: { y: target, offsetY: 0 } });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      function buildHero() {
        const heroWrap = document.getElementById('hero-wrap');
        if (heroWrap) {
          const heroTl = gsap.timeline({
            scrollTrigger: {
              trigger: heroWrap,
              start: 'top top',
              end: '+=140%',
              pin: true,
              scrub: 0.9,
              anticipatePin: 1,
              refreshPriority: 1
            }
          });

          heroTl
            .to('.hero-line, .hero-bar', { opacity: 0, y: -24, duration: 0.28, ease: 'none' }, 0)
            .fromTo('.hero-wordmark', { scale: 1, yPercent: 0, opacity: 1 }, { scale: 1.35, yPercent: -110, opacity: 0, duration: 0.55, ease: 'none', immediateRender: false }, 0.04)
            .to('#portal-wrap', { scale: 1, opacity: 1, borderRadius: '0px', duration: 0.72, ease: 'none' }, 0.08)
            .to('#portal-wrap img', { scale: 1.0, filter: 'grayscale(0.18) contrast(1.06) brightness(0.66)', duration: 0.75, ease: 'none' }, 0.12)
            .to('#portal-phrase', { opacity: 1, duration: 0.28, ease: 'none' }, 0.55)
            .to('#portal-phrase', { opacity: 0, y: -28, duration: 0.18, ease: 'none' }, 0.92);
        }
      }

      if (preloader) {
        document.body.classList.add('is-loading');
        const word = preloader.querySelector('.preloader-word');
        const from = () => word.firstElementChild.getBoundingClientRect();
        const to = () => document.querySelector('.hero-wordmark .wm-left').getBoundingClientRect();
        gsap.set('.hero-wordmark', { autoAlpha: 0 });

        const introTl = gsap.timeline({
          onComplete: () => {
            preloader.remove();
            document.body.classList.remove('is-loading');
            buildHero();
            ScrollTrigger.sort();
            ScrollTrigger.refresh();
          }
        });

        introTl
          .from('.preloader-word > span', { yPercent: 110, duration: 0.85, stagger: 0.08, ease: 'expo.out' })
          .add(() => {
            const f = from();
            const t = to();
            const w = word.getBoundingClientRect();
            const scale = t.width / f.width;
            const dx = (t.left + t.width / 2) - (w.left + w.width / 2) - (f.left + f.width / 2 - w.left - w.width / 2) * scale;
            const dy = (t.top + t.height / 2) - (w.top + w.height / 2) - (f.top + f.height / 2 - w.top - w.height / 2) * scale;
            gsap.set(word, { overflow: 'visible' });
            gsap.to(word, { x: dx, y: dy, scale: scale, duration: 1.2, ease: 'expo.inOut' });
          }, '+=0.3')
          .to('.preloader-meta', { opacity: 0, duration: 0.3 }, '<')
          .to('.preloader-word .accent-dot', { color: '#ffffff', duration: 0.6 }, '<')
          .to(preloader, { backgroundColor: 'rgba(10, 10, 10, 0)', duration: 0.9, ease: 'power2.inOut' }, '<0.3')
          .from('.hero-lion', { opacity: 0, scale: 0.9, duration: 1.1, ease: 'power3.out' }, '<0.2')
          .set('.hero-wordmark', { autoAlpha: 1 }, '<0.7')
          .to(word, { opacity: 0, duration: 0.25 }, '<')
          .from('.hero-line', { scaleX: 0, duration: 0.85, ease: 'expo.out' }, '<')
          .from('.hero-bar', { y: 18, opacity: 0, duration: 0.65, ease: 'power3.out' }, '<0.1');
      } else {
        buildHero();
      }

      const timelineEl = document.getElementById('scroll-timeline');
      const segs = gsap.utils.toArray('.st-seg');

      if (timelineEl && segs.length) {
        ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: self => {
            const show = self.progress > 0.07 && self.progress < 0.97;
            timelineEl.classList.toggle('is-visible', show);
          }
        });

        segs.forEach(seg => {
          const target = document.querySelector(seg.dataset.target);
          const fill = seg.querySelector('.st-fill');
          if (!target || !fill) return;
          ScrollTrigger.create({
            trigger: target,
            start: 'top 60%',
            end: 'bottom 40%',
            onUpdate: self => {
              gsap.set(fill, { scaleY: self.progress });
            },
            onToggle: self => seg.classList.toggle('is-active', self.isActive)
          });
        });
      }

      splitBlurWords('.js-blur-statement');
      const blurWords = gsap.utils.toArray('.js-blur-statement .blur-word');
      if (blurWords.length) {
        gsap.fromTo(blurWords,
          { opacity: 0.12, filter: 'blur(9px)', y: 14 },
          {
            opacity: 1,
            filter: 'blur(0px)',
            y: 0,
            stagger: 0.05,
            ease: 'none',
            scrollTrigger: {
              trigger: '.js-blur-statement',
              start: 'top 84%',
              end: 'bottom 48%',
              scrub: 0.6
            }
          }
        );
      }

      gsap.utils.toArray('.pillar-row').forEach(row => {
        gsap.from(row, {
          y: 36,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: { trigger: row, start: 'top 88%', once: true }
        });
      });

      gsap.utils.toArray('.stat-num[data-count]').forEach(el => {
        const targetVal = Number(el.dataset.count) || 0;
        const obj = { v: 0 };
        gsap.to(obj, {
          v: targetVal,
          duration: 1.35,
          ease: 'power2.out',
          onUpdate: () => { el.textContent = Math.round(obj.v); },
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });

      if (document.getElementById('char-render')) {
        gsap.to('#char-render', {
          y: -10,
          duration: 2.8,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1
        });
      }

      const curvePath = document.getElementById('fluid-curve-path');
      if (curvePath) {
        const len = curvePath.getTotalLength();
        gsap.set(curvePath, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(curvePath, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '#cities',
            start: 'top 75%',
            end: 'bottom 65%',
            scrub: 0.8
          }
        });
      }

      if (activateCity) {
        gsap.utils.toArray('.city-item').forEach((item, idx) => {
          ScrollTrigger.create({
            trigger: item,
            start: 'top 62%',
            end: 'bottom 42%',
            onEnter: () => activateCity(idx),
            onEnterBack: () => activateCity(idx)
          });
        });
      }
    });

    mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
      const weu = document.getElementById('weu');
      const track = document.getElementById('weu-track');
      const fill = document.getElementById('weu-progress-fill');
      if (!weu || !track) return;

      const getDist = () => Math.max(0, track.scrollWidth - window.innerWidth + 112);

      const hTween = gsap.to(track, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: weu,
          start: 'top top',
          end: () => `+=${getDist()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: self => {
            if (fill) gsap.set(fill, { scaleX: self.progress });
          }
        }
      });

      return () => {
        hTween.scrollTrigger?.kill();
        hTween.kill();
        gsap.set(track, { clearProps: 'transform' });
      };
    });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.hist-row').forEach(row => {
        ScrollTrigger.create({
          trigger: row,
          start: 'top 64%',
          end: 'bottom 36%',
          onEnter: () => row.classList.add('is-active'),
          onLeave: () => row.classList.remove('is-active'),
          onEnterBack: () => row.classList.add('is-active'),
          onLeaveBack: () => row.classList.remove('is-active')
        });
      });

      const sysArrow = document.querySelector('.system-arrow');
      if (sysArrow) {
        gsap.to(sysArrow, {
          x: 42,
          ease: 'none',
          scrollTrigger: {
            trigger: '#system',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8
          }
        });
      }

      const joinBlob = document.getElementById('join-blob');
      const joinEl = document.getElementById('join');
      const joinZone = document.getElementById('join-zone');
      if (joinBlob && joinZone) {
        gsap.fromTo(joinBlob,
          { scale: 0 },
          {
            scale: 1.5,
            ease: 'none',
            scrollTrigger: {
              trigger: joinZone,
              start: 'top 95%',
              end: 'top 25%',
              scrub: 0.7
            }
          }
        );
      }

      if (joinEl && window.matchMedia('(min-width: 769px)').matches) {
        gsap.to(joinEl, {
          borderBottomLeftRadius: '64px',
          borderBottomRightRadius: '64px',
          ease: 'none',
          scrollTrigger: {
            trigger: '#footer-spacer',
            start: 'top bottom',
            end: 'top 40%',
            scrub: 0.6
          }
        });

        const footer = document.querySelector('.site-footer');
        if (footer) {
          ScrollTrigger.create({
            trigger: '#footer-spacer',
            start: 'top bottom',
            end: 'bottom top',
            onToggle: self => footer.classList.toggle('is-interactive', self.isActive)
          });
        }
      }

      gsap.utils.toArray('.gal-card').forEach(card => {
        gsap.from(card, {
          y: 48,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 88%', once: true }
        });
      });
    });

    mm.add('(prefers-reduced-motion: reduce)', () => {
      if (preloader) preloader.remove();
      document.body.classList.remove('is-loading');
      document.querySelectorAll('.hist-row').forEach(r => r.classList.add('is-active'));
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCharHoverLinks();
    initHeroCanvas();
    initCharacterStage();
    const activateCity = initCitiesPreview();
    initAccordion();
    initCopyInvite();
    initAnchors();
    initGSAP(activateCity);
  });
})();
