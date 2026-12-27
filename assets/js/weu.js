document.addEventListener('DOMContentLoaded', () => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animate = !!window.gsap && !still;
  const refresh = () => window.ScrollTrigger && ScrollTrigger.refresh();

  /* ---------- menu ---------- */
  const menu = $('#menu');
  const btn = $('.menu-btn');
  function setMenu(open) {
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    menu.classList.toggle('is-open', open);
    if (open && animate) gsap.fromTo('#menu li a', { yPercent: 110 }, { yPercent: 0, stagger: 0.05, duration: 0.6, ease: 'expo.out' });
  }
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('pageshow', () => setMenu(false)); // Back button never returns to a locked page

  /* ---------- four keys ---------- */
  const keys = $$('.key');
  keys.forEach(key => key.querySelector('button').addEventListener('click', () => {
    keys.forEach(other => {
      other.classList.toggle('is-open', other === key);
      other.querySelector('button').setAttribute('aria-expanded', other === key);
    });
    setTimeout(refresh, 500);
  }));
  $('#dms').addEventListener('change', e => {
    $('.dms-state').textContent = e.target.checked
      ? 'You are in the WEUAG and in the DMS.'
      : 'You stay in the WEUAG. Leaving the DMS costs nothing.';
  });

  /* ---------- leaving fee calculator ---------- */
  const money = n => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  // [upper limit (excluded), rate (null = flat), minimum fee]
  const BRACKETS = [
    [5000, null, 2500],
    [10000, 0.30, 2500],
    [50000, 0.25, 3000],
    [100000, 0.20, 12500],
    [500000, 0.10, 20000],
    [Infinity, 0.05, 50000]
  ];
  const members = $('#members');
  function calculate() {
    const fraud = $('#fraud').checked;
    const inputs = [$('#gdp'), ...(fraud ? $$('.member') : [])];
    $('#total-label').textContent = fraud ? 'New GDP' : 'GDP used';
    const total = Math.round(inputs.reduce((sum, i) => sum + Math.max(0, Number(i.value) || 0), 0) * 100) / 100;
    const empty = inputs.every(i => i.value === '');
    const row = BRACKETS.findIndex(([limit]) => total < limit);
    const [, rate, minFee] = BRACKETS[row];
    const fee = rate === null ? minFee : Math.max(minFee, total * rate);
    $('#total').textContent = empty ? '—' : money(total);
    $('#rate').textContent = empty ? '—' : rate === null ? 'Flat fee' : Math.round(rate * 100) + '%';
    $('#fee').textContent = empty ? '—' : money(fee);
    $$('.rates tbody tr').forEach((tr, i) => tr.classList.toggle('active', !empty && i === row));
  }
  $('.sheet').addEventListener('input', calculate);
  $('#add').addEventListener('click', () => {
    members.insertAdjacentHTML('beforeend', '<tr><th scope="row">Member money held in the nation ($)</th><td><input class="member" type="number" min="0" inputmode="decimal" aria-label="Member money"><button type="button" class="remove" aria-label="Remove member">×</button></td></tr>');
    members.lastElementChild.querySelector('input').focus();
    refresh();
  });
  members.addEventListener('click', e => {
    if (!e.target.classList.contains('remove')) return;
    e.target.closest('tr').remove();
    calculate();
    refresh();
  });
  $('#fraud').addEventListener('change', e => {
    members.hidden = $('#add-row').hidden = !e.target.checked;
    if (e.target.checked && !members.children.length) $('#add').click();
    calculate();
    refresh();
  });
  calculate();

  /* ---------- copy Discord username ---------- */
  $('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('.handle').textContent);
      $('#copy').textContent = 'Copied!';
    } catch {
      getSelection().selectAllChildren($('.handle'));
      $('#copy').textContent = 'Selected: press Ctrl+C';
    }
  });

  /* ---------- council tabs ---------- */
  const tabs = $$('.tabs button');
  const panels = $$('.panels p');
  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    tabs.forEach((t, j) => t.setAttribute('aria-selected', i === j));
    panels.forEach((p, j) => { p.hidden = i !== j; });
    if (animate) gsap.from(panels[i], { y: 20, autoAlpha: 0, duration: 0.5 });
  }));

  if (!animate || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- welcome: Aquitaine, fade to WEU, letters move to the side ---------- */
  const root = document.documentElement;
  const mark = $('#weu-mark');
  const narrow = window.matchMedia('(max-width: 760px)').matches;
  root.classList.add('has-intro', 'intro-running');
  const events = ['click', 'keydown', 'wheel', 'touchstart'];
  const skip = () => intro.progress(1);
  const intro = gsap.timeline({
    onComplete: () => {
      events.forEach(ev => window.removeEventListener(ev, skip));
      $('#intro').remove();
      root.classList.remove('intro-running');
      gsap.set(mark, { clearProps: 'all' }); // hand position back to the stylesheet
    }
  });
  // left, rotation and opacity match the #weu-mark rules in weu.css
  const centre = { left: '50%', xPercent: -50, yPercent: -50, rotation: 0, opacity: 1, scale: narrow ? 3 : 1 };
  const side = narrow
    ? { left: () => window.innerWidth - 11, rotation: -90, opacity: 0.6, scale: 1 }
    : { left: '4.5vw', rotation: -90, opacity: 0.22, scale: 1 };
  gsap.set(mark, centre);
  intro
    .set(mark, { autoAlpha: 0 })
    .from('.intro-aq p', { y: 40, autoAlpha: 0, duration: 0.8, ease: 'expo.out' })
    .from('.intro-weu', { autoAlpha: 0, duration: 1, ease: 'power2.inOut' }, '+=0.5')
    .from('.intro-weu .ring', { scale: 0.6, duration: 1, ease: 'expo.out' }, '-=0.5')
    .to('.intro-weu .ring', { rotation: 360, duration: 8, ease: 'none', repeat: -1 }, '<')
    .to(mark, { autoAlpha: 1, duration: 0.6 }, '<0.2')
    .to('#intro', { autoAlpha: 0, duration: 0.9 }, '+=0.5')
    .to(mark, { ...side, duration: 1.1, ease: 'expo.inOut' }, '<');
  events.forEach(ev => window.addEventListener(ev, skip, { passive: true }));
  setTimeout(skip, 7000); // never leave the welcome screen stuck

  /* ---------- buildings: pinned switcher on larger screens ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 761px) and (min-height: 600px)', () => {
    const section = $('#places');
    const places = gsap.utils.toArray('.place');
    const buttons = $$('.place-nav button');
    const current = i => buttons.forEach((b, j) => b.setAttribute('aria-current', i === j));
    section.classList.add('pinned');
    gsap.set(places.slice(1), { clipPath: 'inset(0% 0% 0% 100%)' });
    current(0);
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section, start: 'top top', end: '+=220%', pin: true, scrub: 0.6,
        onUpdate: self => current(Math.round(self.progress * (places.length - 1)))
      }
    });
    places.slice(1).forEach((place, i) => {
      tl.to(place, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: 1 }, i)
        .fromTo(place.querySelector('img'), { scale: 1.2 }, { scale: 1, ease: 'none', duration: 1 }, i);
    });
    const jump = buttons.map((b, i) => () => {
      const st = tl.scrollTrigger;
      window.scrollTo({ top: st.start + (st.end - st.start) * (i / (places.length - 1)), behavior: 'smooth' });
    });
    buttons.forEach((b, i) => b.addEventListener('click', jump[i]));
    return () => {
      section.classList.remove('pinned');
      buttons.forEach((b, i) => b.removeEventListener('click', jump[i]));
    };
  });

  /* ---------- scroll reveals ---------- */
  gsap.from('.leader img', { x: -80, autoAlpha: 0, duration: 1, scrollTrigger: { trigger: '.leader', start: 'top 70%' } });
  gsap.from('.trust article', { y: 40, autoAlpha: 0, stagger: 0.1, duration: 0.7, scrollTrigger: { trigger: '.trust', start: 'top 80%' } });
  gsap.from('.key', { x: 60, autoAlpha: 0, stagger: 0.1, duration: 0.7, scrollTrigger: { trigger: '.keys', start: 'top 80%' } });
  gsap.from('.reasons article', { y: 40, autoAlpha: 0, stagger: 0.12, duration: 0.7, scrollTrigger: { trigger: '.reasons', start: 'top 80%' } });

  if (window.SplitText) {
    gsap.registerPlugin(SplitText);
    document.fonts.ready.then(() => {
      const split = SplitText.create('.words', { type: 'words' });
      gsap.from(split.words, {
        opacity: 0.12, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: '.words', start: 'top 85%', end: 'bottom 45%', scrub: true }
      });
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
  }
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
});